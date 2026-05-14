import { FederationNode } from '../entities/federation-node.js';
import { TrustLevel } from '../entities/trust-level.js';
const DEFAULT_DISCOVERY_CONFIG = {
    staticPeers: [],
    enableDnsSd: false,
    enableIpfsRegistry: false,
    discoveryIntervalMs: 60_000,
    staleThresholdMs: 300_000,
};
export class DiscoveryService {
    deps;
    config;
    knownPeers;
    localManifest;
    discoveryTimer;
    constructor(deps, config) {
        this.deps = deps;
        this.config = { ...DEFAULT_DISCOVERY_CONFIG, ...config };
        this.knownPeers = new Map();
        this.localManifest = null;
        this.discoveryTimer = null;
    }
    async publishManifest(manifest) {
        const signature = await this.deps.signManifest(manifest);
        this.localManifest = { ...manifest, signature };
        return this.localManifest;
    }
    getLocalManifest() {
        return this.localManifest;
    }
    async discoverPeers() {
        const discovered = [];
        for (const endpoint of this.config.staticPeers) {
            const existing = this.findByEndpoint(endpoint);
            if (!existing) {
                const node = FederationNode.create({
                    nodeId: `static-${this.hashEndpoint(endpoint)}`,
                    publicKey: '',
                    endpoint,
                    capabilities: {
                        agentTypes: [],
                        maxConcurrentSessions: 1,
                        supportedProtocols: ['websocket', 'http'],
                        complianceModes: [],
                    },
                    metadata: { discoveryMechanism: 'static' },
                });
                this.knownPeers.set(node.nodeId, node);
                discovered.push(node);
                this.deps.onPeerDiscovered?.(node);
            }
        }
        return discovered;
    }
    async addStaticPeer(endpoint, manifest) {
        if (manifest) {
            const valid = await this.deps.verifyManifest(manifest);
            if (!valid) {
                throw new Error(`Invalid manifest signature for endpoint: ${endpoint}`);
            }
        }
        const nodeId = manifest?.nodeId ?? `static-${this.hashEndpoint(endpoint)}`;
        const existing = this.knownPeers.get(nodeId);
        if (existing) {
            existing.markSeen();
            return existing;
        }
        const node = FederationNode.create({
            nodeId,
            publicKey: manifest?.publicKey ?? '',
            endpoint,
            capabilities: manifest?.capabilities ?? {
                agentTypes: [],
                maxConcurrentSessions: 1,
                supportedProtocols: ['websocket', 'http'],
                complianceModes: [],
            },
            trustLevel: manifest ? TrustLevel.VERIFIED : TrustLevel.UNTRUSTED,
            metadata: {
                discoveryMechanism: 'static',
                version: manifest?.version,
            },
        });
        this.knownPeers.set(nodeId, node);
        this.deps.onPeerDiscovered?.(node);
        return node;
    }
    removePeer(nodeId) {
        return this.knownPeers.delete(nodeId);
    }
    getPeer(nodeId) {
        return this.knownPeers.get(nodeId);
    }
    listPeers() {
        return Array.from(this.knownPeers.values());
    }
    listActivePeers() {
        return this.listPeers().filter(p => !p.isStale(this.config.staleThresholdMs));
    }
    pruneStale() {
        const pruned = [];
        for (const [nodeId, node] of this.knownPeers) {
            if (node.isStale(this.config.staleThresholdMs)) {
                this.knownPeers.delete(nodeId);
                pruned.push(nodeId);
            }
        }
        return pruned;
    }
    startPeriodicDiscovery() {
        if (this.discoveryTimer)
            return;
        this.discoveryTimer = setInterval(() => {
            this.discoverPeers().catch(() => { });
        }, this.config.discoveryIntervalMs);
    }
    stopPeriodicDiscovery() {
        if (this.discoveryTimer) {
            clearInterval(this.discoveryTimer);
            this.discoveryTimer = null;
        }
    }
    findByEndpoint(endpoint) {
        for (const node of this.knownPeers.values()) {
            if (node.endpoint === endpoint)
                return node;
        }
        return undefined;
    }
    hashEndpoint(endpoint) {
        let hash = 0;
        for (let i = 0; i < endpoint.length; i++) {
            const char = endpoint.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash |= 0;
        }
        return Math.abs(hash).toString(36);
    }
}
//# sourceMappingURL=discovery-service.js.map