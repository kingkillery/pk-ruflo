export class TelemetryIngestionService {
    deps;
    anomalyDetector;
    constructor(deps, anomalyDetector) {
        this.deps = deps;
        this.anomalyDetector = anomalyDetector;
    }
    /**
     * Process a batch of telemetry readings: run anomaly detection on each,
     * and return the results.
     */
    processBatch(deviceId, readings) {
        const anomalies = [];
        for (const reading of readings) {
            const detection = this.anomalyDetector.detect(reading);
            if (this.anomalyDetector.isAnomalous(detection)) {
                anomalies.push(detection);
            }
        }
        return {
            deviceId,
            readingsProcessed: readings.length,
            anomaliesDetected: anomalies.length,
            anomalies,
            baseline: this.anomalyDetector.getBaseline(deviceId),
        };
    }
    /**
     * Compute or refresh the baseline for a device from its recent readings.
     */
    refreshBaseline(deviceId, readings) {
        return this.anomalyDetector.computeBaseline(deviceId, readings);
    }
    /** Get the current baseline for a device. */
    getBaseline(deviceId) {
        return this.anomalyDetector.getBaseline(deviceId);
    }
}
//# sourceMappingURL=telemetry-ingestion-service.js.map