import type { IoTCoordinator } from '../application/iot-coordinator.js';
export interface TelemetryIngestConfig {
    intervalMs: number;
    onIngestionComplete?: (deviceId: string, vectorCount: number) => void;
    onIngestionError?: (deviceId: string, error: Error) => void;
}
export declare class TelemetryIngestWorker {
    private timer;
    private readonly coordinator;
    private readonly config;
    constructor(coordinator: IoTCoordinator, config?: Partial<TelemetryIngestConfig>);
    start(): void;
    stop(): void;
    ingest(): Promise<void>;
    isRunning(): boolean;
}
//# sourceMappingURL=telemetry-ingest-worker.d.ts.map