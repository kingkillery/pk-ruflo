import type { AnomalyDetection, TelemetryReading } from '../entities/telemetry.js';
import type { TelemetryBaseline } from './anomaly-detection-service.js';
export interface SONAClient {
    storePattern(key: string, pattern: Record<string, unknown>): Promise<void>;
    searchPatterns(query: string, limit?: number): Promise<Array<{
        key: string;
        pattern: Record<string, unknown>;
        score: number;
    }>>;
    trainTrajectory(trajectoryId: string, steps: Array<{
        action: string;
        reward: number;
        state: Record<string, unknown>;
    }>): Promise<void>;
    predict(input: Record<string, unknown>): Promise<{
        prediction: string;
        confidence: number;
    }>;
}
export interface SONAIntegrationConfig {
    enabled: boolean;
    trajectoryNamespace: string;
    patternNamespace: string;
    minConfidence: number;
}
export declare class SONAIntegrationService {
    private readonly config;
    private readonly client;
    constructor(client: SONAClient | null, config?: Partial<SONAIntegrationConfig>);
    get isEnabled(): boolean;
    learnAnomalyPattern(anomaly: AnomalyDetection, baseline: TelemetryBaseline | undefined): Promise<void>;
    learnBaselineShift(deviceId: string, oldBaseline: TelemetryBaseline | undefined, newBaseline: TelemetryBaseline): Promise<void>;
    recordTelemetryTrajectory(deviceId: string, readings: TelemetryReading[], anomalies: AnomalyDetection[]): Promise<void>;
    predictAnomalyRisk(reading: TelemetryReading): Promise<{
        risk: string;
        confidence: number;
    } | null>;
    findSimilarAnomalyPatterns(anomaly: AnomalyDetection, limit?: number): Promise<Array<{
        key: string;
        pattern: Record<string, unknown>;
        score: number;
    }>>;
}
//# sourceMappingURL=sona-integration-service.d.ts.map