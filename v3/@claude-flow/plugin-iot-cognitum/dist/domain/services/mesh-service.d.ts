export interface MeshServiceDeps {
    getMeshStatus: (deviceId: string) => Promise<{
        ap_active?: boolean;
        auto_mesh?: boolean;
        peer_count?: number;
        peers?: Array<{
            device_id?: string;
            address?: string;
        }>;
    }>;
    getPeers: (deviceId: string) => Promise<{
        count?: number;
        peers?: Array<{
            device_id?: string;
            address?: string;
        }>;
    }>;
    getSwarmStatus: (deviceId: string) => Promise<{
        device_id?: string;
        epoch?: number;
        peer_count?: number;
        total_vectors?: number;
        uptime_secs?: number;
    }>;
    getClusterHealth: (deviceId: string) => Promise<{
        cluster_enabled?: boolean;
        peer_count?: number;
        auto_sync_interval_secs?: number;
    }>;
}
export interface MeshPeer {
    deviceId: string;
    address?: string;
}
export interface MeshTopology {
    deviceId: string;
    apActive: boolean;
    autoMesh: boolean;
    clusterEnabled: boolean;
    autoSyncIntervalSecs: number;
    peerCount: number;
    peers: MeshPeer[];
    swarmEpoch?: number;
    swarmTotalVectors?: number;
    swarmUptimeSecs?: number;
}
export declare class MeshService {
    private readonly deps;
    constructor(deps: MeshServiceDeps);
    /**
     * Aggregate all mesh endpoints into a single topology snapshot.
     */
    getTopology(deviceId: string): Promise<MeshTopology>;
    /**
     * Discover and return the device IDs of all known mesh peers.
     */
    discoverPeers(deviceId: string): Promise<string[]>;
    /**
     * De-duplicate peers from multiple sources, preferring entries that carry
     * both a device_id and an address.
     */
    private mergePeers;
}
//# sourceMappingURL=mesh-service.d.ts.map