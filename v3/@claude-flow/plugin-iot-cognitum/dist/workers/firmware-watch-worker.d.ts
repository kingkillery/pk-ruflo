import type { IoTCoordinator } from '../application/iot-coordinator.js';
export interface FirmwareWatchConfig {
    intervalMs: number;
    onVersionMismatch?: (deviceId: string, expected: string, actual: string) => void;
    onWatchError?: (deviceId: string, error: Error) => void;
}
export declare class FirmwareWatchWorker {
    private timer;
    private readonly coordinator;
    private readonly config;
    private readonly knownVersions;
    constructor(coordinator: IoTCoordinator, config?: Partial<FirmwareWatchConfig>);
    start(): void;
    stop(): void;
    watch(): Promise<void>;
    isRunning(): boolean;
}
//# sourceMappingURL=firmware-watch-worker.d.ts.map