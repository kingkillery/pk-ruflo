// ---------------------------------------------------------------------------
// Dependency contract
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------
export class MeshService {
    deps;
    constructor(deps) {
        this.deps = deps;
    }
    /**
     * Aggregate all mesh endpoints into a single topology snapshot.
     */
    async getTopology(deviceId) {
        const [mesh, peers, swarm, cluster] = await Promise.all([
            this.deps.getMeshStatus(deviceId),
            this.deps.getPeers(deviceId),
            this.deps.getSwarmStatus(deviceId),
            this.deps.getClusterHealth(deviceId),
        ]);
        const mergedPeers = this.mergePeers(mesh.peers ?? [], peers.peers ?? []);
        return {
            deviceId,
            apActive: mesh.ap_active ?? false,
            autoMesh: mesh.auto_mesh ?? false,
            clusterEnabled: cluster.cluster_enabled ?? false,
            autoSyncIntervalSecs: cluster.auto_sync_interval_secs ?? 0,
            peerCount: mergedPeers.length,
            peers: mergedPeers,
            swarmEpoch: swarm.epoch,
            swarmTotalVectors: swarm.total_vectors,
            swarmUptimeSecs: swarm.uptime_secs,
        };
    }
    /**
     * Discover and return the device IDs of all known mesh peers.
     */
    async discoverPeers(deviceId) {
        const [mesh, peers] = await Promise.all([
            this.deps.getMeshStatus(deviceId),
            this.deps.getPeers(deviceId),
        ]);
        const merged = this.mergePeers(mesh.peers ?? [], peers.peers ?? []);
        return merged.map((p) => p.deviceId);
    }
    // ---------------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------------
    /**
     * De-duplicate peers from multiple sources, preferring entries that carry
     * both a device_id and an address.
     */
    mergePeers(...sources) {
        const seen = new Map();
        for (const list of sources) {
            for (const raw of list) {
                const id = raw.device_id;
                if (!id)
                    continue;
                const existing = seen.get(id);
                if (!existing || (!existing.address && raw.address)) {
                    seen.set(id, { deviceId: id, address: raw.address });
                }
            }
        }
        return [...seen.values()];
    }
}
//# sourceMappingURL=mesh-service.js.map