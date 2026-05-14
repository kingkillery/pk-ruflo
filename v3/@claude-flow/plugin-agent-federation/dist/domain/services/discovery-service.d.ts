import { FederationNode } from '../entities/federation-node.js';
import type { WgManifestSection } from '../value-objects/wg-config.js';
export type DiscoveryMechanism = 'static' | 'dns-sd' | 'ipfs-registry';
export interface FederationManifest {
    readonly nodeId: string;
    readonly publicKey: string;
    readonly endpoint: string;
    readonly capabilities: {
        readonly agentTypes: readonly string[];
        readonly maxConcurrentSessions: number;
        readonly supportedProtocols: readonly string[];
        readonly complianceModes: readonly string[];
    };
    readonly version: string;
    readonly signature: string;
    readonly timestamp: string;
    /**
     * ADR-111 — optional WG mesh identity. Present only when the publishing
     * node has opted into the in-tree WG layer (`config.wgMesh: true`).
     * The Ed25519 manifest signature covers this block too — peers verifying
     * the manifest also verify the WG-key binding.
     */
    readonly wg?: WgManifestSection;
}
export interface DiscoveryServiceDeps {
    signManifest: (manifest: Omit<FederationManifest, 'signature'>) => Promise<string>;
    verifyManifest: (manifest: FederationManifest) => Promise<boolean>;
    onPeerDiscovered?: (node: FederationNode) => void;
}
export interface DiscoveryConfig {
    readonly staticPeers: readonly string[];
    readonly enableDnsSd: boolean;
    readonly enableIpfsRegistry: boolean;
    readonly ipfsRegistryCid?: string;
    readonly discoveryIntervalMs: number;
    readonly staleThresholdMs: number;
}
export declare class DiscoveryService {
    private readonly deps;
    private readonly config;
    private readonly knownPeers;
    private localManifest;
    private discoveryTimer;
    constructor(deps: DiscoveryServiceDeps, config?: Partial<DiscoveryConfig>);
    publishManifest(manifest: Omit<FederationManifest, 'signature'>): Promise<FederationManifest>;
    getLocalManifest(): FederationManifest | null;
    discoverPeers(): Promise<FederationNode[]>;
    addStaticPeer(endpoint: string, manifest?: FederationManifest): Promise<FederationNode>;
    removePeer(nodeId: string): boolean;
    getPeer(nodeId: string): FederationNode | undefined;
    listPeers(): FederationNode[];
    listActivePeers(): FederationNode[];
    pruneStale(): string[];
    startPeriodicDiscovery(): void;
    stopPeriodicDiscovery(): void;
    private findByEndpoint;
    private hashEndpoint;
}
//# sourceMappingURL=discovery-service.d.ts.map