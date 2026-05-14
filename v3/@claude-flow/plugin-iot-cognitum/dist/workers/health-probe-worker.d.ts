import type { IoTCoordinator } from '../application/iot-coordinator.js';
export interface HealthProbeConfig {
    intervalMs: number;
    onDeviceOffline?: (deviceId: string) => void;
    onDeviceOnline?: (deviceId: string) => void;
    onProbeError?: (deviceId: string, error: Error) => void;
}
export declare class HealthProbeWorker {
    private timer;
    private readonly coordinator;
    private readonly config;
    private readonly lastKnownStatus;
    constructor(coordinator: IoTCoordinator, config?: Partial<HealthProbeConfig>);
    start(): void;
    stop(): void;
    probe(): Promise<void>;
    isRunning(): boolean;
}
//# sourceMappingURL=health-probe-worker.d.ts.map