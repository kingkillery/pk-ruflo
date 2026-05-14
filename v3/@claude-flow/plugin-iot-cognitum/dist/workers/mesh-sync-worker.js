export class MeshSyncWorker {
    timer = null;
    coordinator;
    config;
    lastPeerCounts = new Map();
    constructor(coordinator, config = {}) {
        this.coordinator = coordinator;
        this.config = {
            intervalMs: config.intervalMs ?? 120_000,
            onMeshPartition: config.onMeshPartition,
            onSyncComplete: config.onSyncComplete,
            onSyncError: config.onSyncError,
        };
    }
    start() {
        if (this.timer)
            return;
        this.timer = setInterval(() => void this.sync(), this.config.intervalMs);
    }
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    async sync() {
        const devices = this.coordinator.listDevices();
        for (const device of devices) {
            try {
                const topology = await this.coordinator.getDeviceMeshTopology(device.deviceId);
                const prevCount = this.lastPeerCounts.get(device.deviceId) ?? topology.peerCount;
                if (topology.peerCount === 0 && prevCount > 0) {
                    this.config.onMeshPartition?.(device.deviceId, topology.peerCount);
                }
                this.lastPeerCounts.set(device.deviceId, topology.peerCount);
                this.config.onSyncComplete?.(device.deviceId, topology.peerCount);
            }
            catch (err) {
                this.config.onSyncError?.(device.deviceId, err);
            }
        }
    }
    isRunning() {
        return this.timer !== null;
    }
}
//# sourceMappingURL=mesh-sync-worker.js.map