import type { IoTCoordinator } from '../application/iot-coordinator.js';
export interface WitnessAuditConfig {
    intervalMs: number;
    onGapDetected?: (deviceId: string, fromEpoch: number, toEpoch: number) => void;
    onAuditComplete?: (deviceId: string, chainLength: number) => void;
    onAuditError?: (deviceId: string, error: Error) => void;
}
export declare class WitnessAuditWorker {
    private timer;
    private readonly coordinator;
    private readonly config;
    constructor(coordinator: IoTCoordinator, config?: Partial<WitnessAuditConfig>);
    start(): void;
    stop(): void;
    audit(): Promise<void>;
    isRunning(): boolean;
}
//# sourceMappingURL=witness-audit-worker.d.ts.map