export class WitnessAuditWorker {
    timer = null;
    coordinator;
    config;
    constructor(coordinator, config = {}) {
        this.coordinator = coordinator;
        this.config = {
            intervalMs: config.intervalMs ?? 600_000,
            onGapDetected: config.onGapDetected,
            onAuditComplete: config.onAuditComplete,
            onAuditError: config.onAuditError,
        };
    }
    start() {
        if (this.timer)
            return;
        this.timer = setInterval(() => void this.audit(), this.config.intervalMs);
    }
    stop() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }
    async audit() {
        const devices = this.coordinator.listDevices();
        for (const device of devices) {
            try {
                const chain = await this.coordinator.getDeviceWitnessChain(device.deviceId);
                const entries = chain.entries ?? [];
                const sorted = [...entries].sort((a, b) => a.epoch - b.epoch);
                for (let i = 1; i < sorted.length; i++) {
                    const expected = sorted[i - 1].epoch + 1;
                    const actual = sorted[i].epoch;
                    if (actual > expected) {
                        this.config.onGapDetected?.(device.deviceId, sorted[i - 1].epoch, actual);
                    }
                }
                const chainLength = chain.length ?? entries.length ?? 0;
                this.config.onAuditComplete?.(device.deviceId, chainLength);
            }
            catch (err) {
                this.config.onAuditError?.(device.deviceId, err);
            }
        }
    }
    isRunning() {
        return this.timer !== null;
    }
}
//# sourceMappingURL=witness-audit-worker.js.map