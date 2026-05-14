export class TelemetryIngestWorker {
    timer = null;
    coordinator;
    config;
    constructor(coordinator, config = {}) {
        this.coordinator = coordinator;
        this.config = {
            intervalMs: config.intervalMs ?? 60_000,
            onIngestionComplete: config.onIngestionComplete,
            onIngestionError: config.onIngestionError,
        };
    }
    start() {
        if (this.timer)
            return;
        this.timer = setInterval(() => void this.ingest(), this.config.intervalMs);
    }
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    async ingest() {
        const devices = this.coordinator.listDevices();
        for (const device of devices) {
            try {
                const storeStatus = await this.coordinator.getDeviceStoreStatus(device.deviceId);
                this.config.onIngestionComplete?.(device.deviceId, storeStatus.totalVectors);
            }
            catch (err) {
                this.config.onIngestionError?.(device.deviceId, err);
            }
        }
    }
    isRunning() {
        return this.timer !== null;
    }
}
//# sourceMappingURL=telemetry-ingest-worker.js.map