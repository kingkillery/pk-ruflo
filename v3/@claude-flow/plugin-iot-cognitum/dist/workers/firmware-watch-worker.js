export class FirmwareWatchWorker {
    timer = null;
    coordinator;
    config;
    knownVersions = new Map();
    constructor(coordinator, config = {}) {
        this.coordinator = coordinator;
        this.config = {
            intervalMs: config.intervalMs ?? 300_000,
            onVersionMismatch: config.onVersionMismatch,
            onWatchError: config.onWatchError,
        };
    }
    start() {
        if (this.timer)
            return;
        this.timer = setInterval(() => void this.watch(), this.config.intervalMs);
    }
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    async watch() {
        const devices = this.coordinator.listDevices();
        for (const device of devices) {
            try {
                const refreshed = await this.coordinator.getDeviceStatus(device.deviceId);
                const knownVersion = this.knownVersions.get(device.deviceId);
                if (knownVersion && knownVersion !== refreshed.firmwareVersion) {
                    this.config.onVersionMismatch?.(device.deviceId, knownVersion, refreshed.firmwareVersion);
                }
                this.knownVersions.set(device.deviceId, refreshed.firmwareVersion);
            }
            catch (err) {
                this.config.onWatchError?.(device.deviceId, err);
            }
        }
    }
    isRunning() {
        return this.timer !== null;
    }
}
//# sourceMappingURL=firmware-watch-worker.js.map