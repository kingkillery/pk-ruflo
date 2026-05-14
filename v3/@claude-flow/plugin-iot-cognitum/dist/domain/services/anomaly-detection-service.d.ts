import type { TelemetryReading, AnomalyDetection } from '../entities/index.js';
export interface AnomalyDetectionConfig {
    /** Score threshold above which a reading is anomalous. Default 0.7. */
    anomalyThreshold: number;
    /** Score threshold for quarantine action. Default 0.9. */
    quarantineThreshold: number;
    /** Window size for baseline computation. */
    baselineWindowSize: number;
}
export interface TelemetryBaseline {
    deviceId: string;
    /** Mean vector across the baseline window. */
    meanVector: number[];
    /** Standard deviation per dimension. */
    stdVector: number[];
    /** Number of readings in the baseline. */
    sampleCount: number;
    /** When the baseline was last computed. */
    computedAt: Date;
}
export declare class AnomalyDetectionService {
    private readonly config;
    private readonly baselines;
    constructor(config?: Partial<AnomalyDetectionConfig>);
    /**
     * Compute a baseline from a window of readings for a device.
     * Calculates mean and standard deviation per vector dimension.
     */
    computeBaseline(deviceId: string, readings: TelemetryReading[]): TelemetryBaseline;
    /** Get the current baseline for a device, if one has been computed. */
    getBaseline(deviceId: string): TelemetryBaseline | undefined;
    /**
     * Detect anomalies in a reading by comparing against the device's baseline.
     * Uses z-score based detection: how many standard deviations each dimension
     * deviates from the baseline mean.
     */
    detect(reading: TelemetryReading): AnomalyDetection;
    /** Classify an anomaly type based on the z-score pattern. */
    private classifyAnomaly;
    private suggestAction;
    /** Check whether a detection result exceeds the anomaly threshold. */
    isAnomalous(detection: AnomalyDetection): boolean;
}
//# sourceMappingURL=anomaly-detection-service.d.ts.map