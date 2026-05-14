import { TrustLevel } from '../domain/entities/trust-level.js';
import { FederationNodeState, } from '../domain/value-objects/federation-node-state.js';
import { enforceBudget, validateBudget, } from '../domain/value-objects/federation-budget.js';
export class FederationCoordinator {
    config;
    discovery;
    handshake;
    routing;
    audit;
    piiPipeline;
    trustEvaluator;
    policyEngine;
    sessions;
    initialized;
    spendReporter;
    breakerService;
    wgMesh;
    wgCommandSink;
    constructor(config, discovery, handshake, routing, audit, piiPipeline, trustEvaluator, policyEngine, integrations = {}) {
        this.config = config;
        this.discovery = discovery;
        this.handshake = handshake;
        this.routing = routing;
        this.audit = audit;
        this.piiPipeline = piiPipeline;
        this.trustEvaluator = trustEvaluator;
        this.policyEngine = policyEngine;
        this.sessions = new Map();
        this.initialized = false;
        this.spendReporter = integrations.spendReporter;
        this.breakerService = integrations.breakerService;
        this.wgMesh = integrations.wgMesh;
        this.wgCommandSink = integrations.wgCommandSink;
    }
    /**
     * ADR-111 Phase 3 — emit a WG command for an audited peer transition.
     * No-op if no wgMesh is configured or the peer lacks a `wg` manifest
     * block. Commands flow to `wgCommandSink` (if any) and always to the
     * audit log so reactivation is fully traceable.
     */
    async emitWgCommand(peer, builder) {
        if (!this.wgMesh)
            return;
        const wgPubkey = peer.metadata.wgPublicKey;
        const wgMeshIP = peer.metadata.wgMeshIP;
        if (!wgPubkey || !wgMeshIP)
            return;
        const cmd = builder(wgPubkey, wgMeshIP);
        if (!cmd)
            return;
        await this.audit.log('peer_manifest_published', {
            targetNodeId: peer.nodeId,
            metadata: {
                wgCommand: cmd.cmd,
                wgVerb: cmd.verb,
                wgRationale: cmd.rationale,
            },
        });
        if (this.wgCommandSink) {
            await this.wgCommandSink(cmd);
        }
    }
    async initialize(manifest) {
        await this.discovery.publishManifest(manifest);
        this.discovery.startPeriodicDiscovery();
        this.initialized = true;
        await this.audit.log('peer_manifest_published', {
            metadata: { endpoint: this.config.endpoint },
        });
    }
    async shutdown() {
        this.discovery.stopPeriodicDiscovery();
        for (const [sessionId, session] of this.sessions) {
            session.terminate();
            await this.audit.log('session_terminated', {
                sessionId,
                targetNodeId: session.remoteNodeId,
            });
        }
        this.sessions.clear();
        await this.audit.flush();
        this.initialized = false;
    }
    async joinPeer(endpoint) {
        this.ensureInitialized();
        const node = await this.discovery.addStaticPeer(endpoint);
        await this.audit.log('peer_discovered', {
            targetNodeId: node.nodeId,
            metadata: { endpoint },
        });
        return this.establishSession(node);
    }
    async leavePeer(nodeId) {
        this.ensureInitialized();
        const session = this.findSessionByNodeId(nodeId);
        if (session) {
            session.terminate();
            this.sessions.delete(session.sessionId);
            await this.audit.log('session_terminated', {
                sessionId: session.sessionId,
                targetNodeId: nodeId,
            });
        }
        this.discovery.removePeer(nodeId);
    }
    async sendMessage(targetNodeId, messageType, payload, options = {}) {
        this.ensureInitialized();
        // ADR-097 Phase 2.b: outbound short-circuit on tripped breaker. If the
        // peer is SUSPENDED or EVICTED we refuse the send before doing any work,
        // and emit a constant-string error (no remaining-budget echo per the
        // anti-oracle posture inherited from Phase 1). The check fires *before*
        // session lookup so an evicted peer cannot consume cycles even on a
        // dangling session reference.
        const peer = this.discovery.getPeer(targetNodeId);
        if (peer && !peer.isActive) {
            const reason = peer.isEvicted ? 'PEER_EVICTED' : 'PEER_SUSPENDED';
            await this.audit.log('message_rejected', {
                targetNodeId,
                metadata: { reason },
            });
            return {
                success: false,
                mode: 'direct',
                envelopeId: '',
                targetNodeIds: [targetNodeId],
                error: reason,
            };
        }
        const session = this.findSessionByNodeId(targetNodeId);
        if (!session) {
            return {
                success: false,
                mode: 'direct',
                envelopeId: '',
                targetNodeIds: [targetNodeId],
                error: `No active session with node ${targetNodeId}`,
            };
        }
        const policyResult = this.policyEngine.evaluateMessage(messageType, session.trustLevel, JSON.stringify(payload).length, this.config.nodeId);
        if (!policyResult.allowed) {
            await this.audit.log('message_rejected', {
                targetNodeId,
                sessionId: session.sessionId,
                metadata: { reason: policyResult.reason },
            });
            return {
                success: false,
                mode: 'direct',
                envelopeId: '',
                targetNodeIds: [targetNodeId],
                error: policyResult.reason,
            };
        }
        // ADR-097 Phase 1: validate caller-supplied budget + enforce hop limit
        // and cumulative spend BEFORE outbound dispatch. Synchronous & atomic —
        // no awaits between validate and enforce, so concurrent sends cannot
        // both pass a single-hop budget. Errors are constant strings so a
        // malicious caller cannot use the response as a budget oracle.
        const budgetResult = validateBudget(options.budget, options.maxHops);
        if (!budgetResult.ok) {
            await this.audit.log('message_rejected', {
                targetNodeId,
                sessionId: session.sessionId,
                metadata: { reason: 'INVALID_BUDGET', detail: budgetResult.error },
            });
            return {
                success: false,
                mode: 'direct',
                envelopeId: '',
                targetNodeIds: [targetNodeId],
                error: 'INVALID_BUDGET',
            };
        }
        const enforcement = enforceBudget(budgetResult.budget, options.hopCount ?? 0, {
            tokens: options.spent?.tokens ?? 0,
            usd: options.spent?.usd ?? 0,
        });
        if (!enforcement.ok) {
            await this.audit.log('message_rejected', {
                targetNodeId,
                sessionId: session.sessionId,
                metadata: { reason: enforcement.reason },
            });
            return {
                success: false,
                mode: 'direct',
                envelopeId: '',
                targetNodeIds: [targetNodeId],
                error: enforcement.reason, // constant string — no oracle leak
            };
        }
        const result = await this.routing.send(session, messageType, payload);
        await this.audit.log(result.success ? 'message_sent' : 'message_rejected', {
            targetNodeId,
            sessionId: session.sessionId,
            latencyMs: result.latencyMs,
            metadata: {
                messageType,
                mode: result.mode,
                hopCount: enforcement.nextHopCount,
            },
        });
        return result;
    }
    /**
     * Re-export the budget primitives so external callers (e.g. follow-up
     * iterations adding receive-side decrement) can reuse them without
     * dipping into domain/value-objects directly.
     */
    static budget = { validate: validateBudget, enforce: enforceBudget };
    async broadcastMessage(messageType, payload) {
        this.ensureInitialized();
        return this.routing.broadcast(messageType, payload);
    }
    handleThreatDetection(nodeId) {
        const exceedsThreshold = this.trustEvaluator.recordThreatDetection(nodeId);
        const node = this.discovery.getPeer(nodeId);
        if (node && exceedsThreshold) {
            this.trustEvaluator.downgrade(node, 'repeated-threat-detection');
            const session = this.findSessionByNodeId(nodeId);
            if (session) {
                session.terminate();
                this.sessions.delete(session.sessionId);
            }
            this.audit.log('threat_blocked', {
                sourceNodeId: nodeId,
                trustLevel: TrustLevel.UNTRUSTED,
                threatDetected: true,
                metadata: { reason: 'repeated-threat-detection' },
            });
        }
    }
    handleHmacFailure(nodeId) {
        const node = this.discovery.getPeer(nodeId);
        if (node) {
            this.trustEvaluator.downgrade(node, 'hmac-verification-failure');
            const session = this.findSessionByNodeId(nodeId);
            if (session) {
                session.terminate();
                this.sessions.delete(session.sessionId);
            }
            this.audit.log('threat_blocked', {
                sourceNodeId: nodeId,
                trustLevel: TrustLevel.UNTRUSTED,
                metadata: { reason: 'hmac-verification-failure' },
            });
        }
    }
    getStatus() {
        const peers = this.discovery.listPeers();
        const trustLevels = {};
        for (const peer of peers) {
            trustLevels[peer.nodeId] = peer.trustLevel;
        }
        return {
            nodeId: this.config.nodeId,
            activeSessions: Array.from(this.sessions.values()).filter(s => s.active).length,
            knownPeers: peers.length,
            trustLevels,
            healthy: this.initialized,
        };
    }
    /**
     * ADR-097 Phase 4: per-peer breaker state snapshot for the doctor
     * surface and `federation_breaker_status` MCP tool.
     *
     * Returns one entry per known peer with the entity's stateRecord —
     * what state, when it changed, why, and which caller's correlation
     * key triggered it. Pure read; does not mutate.
     */
    getPeerStates() {
        return this.discovery.listPeers().map((peer) => ({
            nodeId: peer.nodeId,
            ...peer.stateRecord,
        }));
    }
    /**
     * ADR-111 Phase 6: public read of the discovery peer list. Used by
     * federation_wg_status MCP tool + WG firewall projection. Returns the
     * full known-peer set (active + suspended + evicted) — filter via
     * .isActive / state if you only want the live mesh members.
     */
    listPeers() {
        return this.discovery.listPeers();
    }
    /**
     * Aggregated counts for the doctor surface — `{ active: N, suspended: M,
     * evicted: K }`. Cheap O(peers) sweep; safe to call from a status line.
     */
    getPeerStateCounts() {
        let active = 0;
        let suspended = 0;
        let evicted = 0;
        for (const peer of this.discovery.listPeers()) {
            switch (peer.state) {
                case FederationNodeState.ACTIVE:
                    active++;
                    break;
                case FederationNodeState.SUSPENDED:
                    suspended++;
                    break;
                case FederationNodeState.EVICTED:
                    evicted++;
                    break;
            }
        }
        return { active, suspended, evicted };
    }
    /**
     * Operator-initiated evict. Returns true on transition, false if the
     * peer was already EVICTED or unknown. Logs to audit either way.
     *
     * Does NOT remove the peer from the discovery registry — `leavePeer`
     * is the registry-removal API. Eviction is the breaker layer; the peer
     * remains queryable so the operator can later reactivate.
     */
    async evictPeer(nodeId, reason = 'MANUAL_EVICT', correlationId) {
        this.ensureInitialized();
        const peer = this.discovery.getPeer(nodeId);
        if (!peer)
            return false;
        const ok = peer.evict({ reason, correlationId });
        await this.audit.log('threat_blocked', {
            targetNodeId: nodeId,
            metadata: {
                reason,
                correlationId: correlationId ?? null,
                state: peer.state,
                applied: ok,
            },
        });
        if (ok) {
            const session = this.findSessionByNodeId(nodeId);
            if (session) {
                session.terminate();
                this.sessions.delete(session.sessionId);
            }
            // ADR-111 Phase 3 — propagate eviction to the WG mesh. No-op if the
            // peer never published a wg block; otherwise drops the peer from the
            // mesh runtime (config rebuild will also exclude it).
            await this.emitWgCommand(peer, (pubkey) => this.wgMesh.removePeer(peer, pubkey, reason));
        }
        return ok;
    }
    /**
     * ADR-097 Phase 3 upstream: report the actual cost of a federated
     * call. Federation doesn't own model pricing, so the integrator calls
     * this after the downstream agent completes.
     *
     * Fans out to:
     *   - spendReporter (if injected) — persists to integrator's backend
     *   - breakerService.recordOutcome (if injected) — feeds the breaker's
     *     in-memory rolling buffer for cost/failure-ratio thresholds
     *
     * Both are no-ops if the corresponding integration isn't wired, so
     * callers don't need to branch on configuration. Negative tokens/usd
     * are clamped to 0 at the breaker layer (anti-credit-inflation); the
     * spend reporter receives the raw values so backends can audit them.
     *
     * Auto-fills `ts` if the caller omits it.
     */
    async reportSpend(input) {
        const event = {
            peerId: input.peerId,
            taskId: input.taskId,
            tokensUsed: input.tokensUsed,
            usdSpent: input.usdSpent,
            success: input.success,
            ts: input.ts ?? new Date().toISOString(),
        };
        // Fan out in parallel — neither side blocks the other. Reporter
        // failures bubble up (integrator's responsibility); breaker is
        // sync-internally so its branch is fire-and-forget safe.
        const tasks = [];
        if (this.spendReporter) {
            tasks.push(this.spendReporter.reportSpend(event));
        }
        if (this.breakerService) {
            this.breakerService.recordOutcome({
                nodeId: event.peerId,
                success: event.success,
                tokensUsed: event.tokensUsed,
                usdSpent: event.usdSpent,
                at: new Date(event.ts),
            });
        }
        if (tasks.length > 0)
            await Promise.all(tasks);
    }
    /**
     * Operator-initiated reactivate. Used after an integrator-supplied
     * health probe confirms a SUSPENDED peer is healthy, OR as an
     * operator-override escape from EVICTED. Returns true on transition.
     */
    async reactivatePeer(nodeId, correlationId) {
        this.ensureInitialized();
        const peer = this.discovery.getPeer(nodeId);
        if (!peer)
            return false;
        const ok = peer.reactivate(correlationId);
        await this.audit.log('trust_level_changed', {
            targetNodeId: nodeId,
            metadata: {
                action: 'reactivate',
                correlationId: correlationId ?? null,
                state: peer.state,
                applied: ok,
            },
        });
        if (ok) {
            // ADR-111 Phase 3 — restore the WG AllowedIPs slice the peer had
            // before suspension. removePeer-then-reactivate stays evicted at the
            // mesh layer because removePeer marks the peer terminally evicted;
            // the operator must reconfigure manually for an evicted peer to rejoin.
            await this.emitWgCommand(peer, (pubkey, meshIP) => this.wgMesh.restoreAllowedIPs(peer, meshIP, pubkey));
        }
        return ok;
    }
    getSession(sessionId) {
        return this.sessions.get(sessionId);
    }
    getActiveSessions() {
        return Array.from(this.sessions.values()).filter(s => s.active && !s.isExpired());
    }
    async establishSession(node) {
        await this.audit.log('handshake_initiated', { targetNodeId: node.nodeId });
        const challenge = await this.handshake.initiateHandshake(node);
        const response = await this.handshake.respondToHandshake(challenge);
        const result = await this.handshake.verifyChallenge(response, node);
        if (!result.success || !result.session) {
            await this.audit.log('handshake_failed', {
                targetNodeId: node.nodeId,
                metadata: { error: result.error },
            });
            throw new Error(`Handshake failed: ${result.error}`);
        }
        this.sessions.set(result.session.sessionId, result.session);
        await this.audit.log('handshake_completed', {
            targetNodeId: node.nodeId,
            sessionId: result.session.sessionId,
            trustLevel: result.session.trustLevel,
        });
        await this.audit.log('session_created', {
            sessionId: result.session.sessionId,
            targetNodeId: node.nodeId,
            trustLevel: result.session.trustLevel,
        });
        return result.session;
    }
    findSessionByNodeId(nodeId) {
        for (const session of this.sessions.values()) {
            if (session.remoteNodeId === nodeId && session.active) {
                return session;
            }
        }
        return undefined;
    }
    ensureInitialized() {
        if (!this.initialized) {
            throw new Error('FederationCoordinator is not initialized. Call initialize() first.');
        }
    }
}
//# sourceMappingURL=federation-coordinator.js.map