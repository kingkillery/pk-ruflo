export class SONAIntegrationService {
    config;
    client;
    constructor(client, config) {
        this.client = client;
        this.config = {
            enabled: config?.enabled ?? (client !== null),
            trajectoryNamespace: config?.trajectoryNamespace ?? 'iot-trajectories',
            patternNamespace: config?.patternNamespace ?? 'iot-patterns',
            minConfidence: config?.minConfidence ?? 0.6,
        };
    }
    get isEnabled() {
        return this.config.enabled && this.client !== null;
    }
    async learnAnomalyPattern(anomaly, baseline) {
        if (!this.isEnabled || !this.client)
            return;
        await this.client.storePattern(`anomaly:${anomaly.type}:${anomaly.deviceId}`, {
            type: anomaly.type,
            score: anomaly.score,
            action: anomaly.suggestedAction,
            deviceId: anomaly.deviceId,
            baselineSamples: baseline?.sampleCount ?? 0,
            timestamp: new Date().toISOString(),
        });
    }
    async learnBaselineShift(deviceId, oldBaseline, newBaseline) {
        if (!this.isEnabled || !this.client)
            return;
        const drift = oldBaseline
            ? newBaseline.meanVector.map((v, i) => Math.abs(v - oldBaseline.meanVector[i]))
            : newBaseline.meanVector.map(() => 0);
        await this.client.storePattern(`baseline-shift:${deviceId}`, {
            deviceId,
            driftVector: drift,
            maxDrift: Math.max(...drift),
            oldSamples: oldBaseline?.sampleCount ?? 0,
            newSamples: newBaseline.sampleCount,
            timestamp: new Date().toISOString(),
        });
    }
    async recordTelemetryTrajectory(deviceId, readings, anomalies) {
        if (!this.isEnabled || !this.client)
            return;
        const steps = readings.map((r) => {
            const anomaly = anomalies.find((a) => a.readingId === r.readingId);
            return {
                action: anomaly ? `anomaly:${anomaly.type}` : 'normal',
                reward: anomaly ? -anomaly.score : 1.0,
                state: {
                    vector: r.vector,
                    anomalyScore: r.anomalyScore,
                    deviceId: r.deviceId,
                },
            };
        });
        const trajectoryId = `${this.config.trajectoryNamespace}:${deviceId}:${Date.now()}`;
        await this.client.trainTrajectory(trajectoryId, steps);
    }
    async predictAnomalyRisk(reading) {
        if (!this.isEnabled || !this.client)
            return null;
        const result = await this.client.predict({
            vector: reading.vector,
            deviceId: reading.deviceId,
            anomalyScore: reading.anomalyScore,
        });
        if (result.confidence < this.config.minConfidence)
            return null;
        return { risk: result.prediction, confidence: result.confidence };
    }
    async findSimilarAnomalyPatterns(anomaly, limit = 5) {
        if (!this.isEnabled || !this.client)
            return [];
        return this.client.searchPatterns(`anomaly:${anomaly.type} score:${anomaly.score.toFixed(2)}`, limit);
    }
}
//# sourceMappingURL=sona-integration-service.js.map