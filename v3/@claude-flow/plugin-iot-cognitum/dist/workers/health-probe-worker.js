export class HealthProbeWorker {
    timer = null;
    coordinator;
    config;
    lastKnownStatus = new Map();
    constructor(coordinator, config = {}) {
        this.coordinator = coordinator;
        this.config = {
            intervalMs: config.intervalMs ?? 30_000,
            onDeviceOffline: config.onDeviceOffline,
            onDeviceOnline: config.onDeviceOnline,
            onProbeError: config.onProbeError,
        };
    }
    start() {
        if (this.timer)
            return;
        this.timer = setInterval(() => void this.probe(), this.config.intervalMs);
    }
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    async probe() {
        const devices = this.coordinator.listDevices();
        for (const device of devices) {
            const prevStatus = this.lastKnownStatus.get(device.deviceId);
            try {
                await this.coordinator.getDeviceStatus(device.deviceId);
                this.lastKnownStatus.set(device.deviceId, 'online');
                if (prevStatus === 'offline') {
                    this.config.onDeviceOnline?.(device.deviceId);
                }
            }
            catch (err) {
                this.lastKnownStatus.set(device.deviceId, 'offline');
                if (prevStatus !== 'offline') {
                    this.config.onDeviceOffline?.(device.deviceId);
                }
                this.config.onProbeError?.(device.deviceId, err);
            }
        }
    }
    isRunning() {
        return this.timer !== null;
    }
}
//# sourceMappingURL=health-probe-worker.js.map