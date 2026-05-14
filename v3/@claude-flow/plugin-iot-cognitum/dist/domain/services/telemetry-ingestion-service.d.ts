import type { TelemetryReading, AnomalyDetection } from '../entities/index.js';
import type { AnomalyDetectionService, TelemetryBaseline } from './anomaly-detection-service.js';
export interface TelemetryIngestionDeps {
    queryDeviceStore: (deviceId: string, vector: number[], k: number) => Promise<Array<{
        id: number | string;
        distance: number;
        metadata?: Record<string, unknown>;
    }>>;
    getStoreStatus: (deviceId: string) => Promise<{
        total_vectors: number;
        dimension: number;
    }>;
}
export interface IngestionResult {
    deviceId: string;
    readingsProcessed: number;
    anomaliesDetected: number;
    anomalies: AnomalyDetection[];
    baseline?: TelemetryBaseline;
}
export declare class TelemetryIngestionService {
    private readonly deps;
    private readonly anomalyDetector;
    constructor(deps: TelemetryIngestionDeps, anomalyDetector: AnomalyDetectionService);
    /**
     * Process a batch of telemetry readings: run anomaly detection on each,
     * and return the results.
     */
    processBatch(deviceId: string, readings: TelemetryReading[]): IngestionResult;
    /**
     * Compute or refresh the baseline for a device from its recent readings.
     */
    refreshBaseline(deviceId: string, readings: TelemetryReading[]): TelemetryBaseline;
    /** Get the current baseline for a device. */
    getBaseline(deviceId: string): TelemetryBaseline | undefined;
}
//# sourceMappingURL=telemetry-ingestion-service.d.ts.map