import { FederationSession } from '../entities/federation-session.js';
import { TrustLevel } from '../entities/trust-level.js';
const DEFAULT_HANDSHAKE_CONFIG = {
    sessionTtlMs: 3_600_000,
    maxSessionTtlMs: 86_400_000,
    heartbeatIntervalMs: 30_000,
    challengeTimeoutMs: 10_000,
};
export class HandshakeService {
    deps;
    config;
    pendingChallenges;
    constructor(deps, config) {
        this.deps = deps;
        this.config = { ...DEFAULT_HANDSHAKE_CONFIG, ...config };
        this.pendingChallenges = new Map();
    }
    async initiateHandshake(remoteNode) {
        const nonce = this.deps.generateNonce();
        const challenge = {
            challengeId: this.deps.generateSessionId(),
            nonce,
            timestamp: new Date().toISOString(),
            sourceNodeId: this.deps.getLocalNodeId(),
            targetNodeId: remoteNode.nodeId,
        };
        this.pendingChallenges.set(challenge.challengeId, {
            challenge,
            expiresAt: Date.now() + this.config.challengeTimeoutMs,
        });
        this.cleanExpiredChallenges();
        return challenge;
    }
    async respondToHandshake(challenge) {
        const signedNonce = await this.deps.signChallenge(challenge.nonce);
        return {
            challengeId: challenge.challengeId,
            signedNonce,
            publicKey: this.deps.getLocalPublicKey(),
            capabilities: this.deps.getLocalCapabilities(),
        };
    }
    async verifyChallenge(response, remoteNode) {
        const pending = this.pendingChallenges.get(response.challengeId);
        if (!pending) {
            return { success: false, error: 'Unknown or expired challenge' };
        }
        if (Date.now() > pending.expiresAt) {
            this.pendingChallenges.delete(response.challengeId);
            return { success: false, error: 'Challenge expired' };
        }
        const isValid = await this.deps.verifySignature(pending.challenge.nonce, response.signedNonce, response.publicKey);
        this.pendingChallenges.delete(response.challengeId);
        if (!isValid) {
            return { success: false, error: 'Invalid challenge signature' };
        }
        const localCapabilities = this.deps.getLocalCapabilities();
        const negotiatedCapabilities = localCapabilities.filter(cap => response.capabilities.includes(cap));
        const now = new Date();
        const session = new FederationSession({
            sessionId: this.deps.generateSessionId(),
            localNodeId: this.deps.getLocalNodeId(),
            remoteNodeId: remoteNode.nodeId,
            trustLevel: TrustLevel.ATTESTED,
            negotiatedCapabilities,
            createdAt: now,
            expiresAt: new Date(now.getTime() + this.config.sessionTtlMs),
            heartbeatInterval: this.config.heartbeatIntervalMs,
            sessionToken: this.deps.generateSessionToken(),
            metrics: FederationSession.createMetrics(),
        });
        remoteNode.updateTrustLevel(TrustLevel.ATTESTED);
        remoteNode.markSeen();
        return { success: true, session };
    }
    renewSession(session) {
        const remainingTtl = this.config.maxSessionTtlMs - (Date.now() - session.createdAt.getTime());
        const renewalTtl = Math.min(this.config.sessionTtlMs, remainingTtl);
        if (renewalTtl <= 0) {
            throw new Error('Session has exceeded maximum TTL and cannot be renewed');
        }
        session.renew(new Date(Date.now() + renewalTtl));
        return session;
    }
    cleanExpiredChallenges() {
        const now = Date.now();
        for (const [id, pending] of this.pendingChallenges) {
            if (now > pending.expiresAt) {
                this.pendingChallenges.delete(id);
            }
        }
    }
}
//# sourceMappingURL=handshake-service.js.map