export class AnomalyScanWorker {
    timer = null;
    coordinator;
    config;
    constructor(coordinator, config = {}) {
        this.coordinator = coordinator;
        this.config = {
            intervalMs: config.intervalMs ?? 300_000,
            onAnomalyDetected: config.onAnomalyDetected,
            onScanError: config.onScanError,
        };
    }
    start() {
        if (this.timer)
            return;
        this.timer = setInterval(() => void this.scan(), this.config.intervalMs);
    }
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    async scan() {
        const devices = this.coordinator.listDevices();
        for (const device of devices) {
            try {
                const refreshed = await this.coordinator.getDeviceStatus(device.deviceId);
                if (refreshed.trustScore.overall < 0.5) {
                    this.config.onAnomalyDetected?.(device.deviceId, refreshed.trustScore.overall);
                }
            }
            catch (err) {
                this.config.onScanError?.(device.deviceId, err);
            }
        }
    }
    isRunning() {
        return this.timer !== null;
    }
}
//# sourceMappingURL=anomaly-scan-worker.js.map