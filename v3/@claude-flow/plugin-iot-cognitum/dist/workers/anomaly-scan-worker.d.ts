import type { IoTCoordinator } from '../application/iot-coordinator.js';
export interface AnomalyScanConfig {
    intervalMs: number;
    onAnomalyDetected?: (deviceId: string, score: number) => void;
    onScanError?: (deviceId: string, error: Error) => void;
}
export declare class AnomalyScanWorker {
    private timer;
    private readonly coordinator;
    private readonly config;
    constructor(coordinator: IoTCoordinator, config?: Partial<AnomalyScanConfig>);
    start(): void;
    stop(): void;
    scan(): Promise<void>;
    isRunning(): boolean;
}
//# sourceMappingURL=anomaly-scan-worker.d.ts.map