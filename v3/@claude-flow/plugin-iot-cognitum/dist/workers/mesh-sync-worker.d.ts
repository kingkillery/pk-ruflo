import type { IoTCoordinator } from '../application/iot-coordinator.js';
export interface MeshSyncConfig {
    intervalMs: number;
    onMeshPartition?: (deviceId: string, peerCount: number) => void;
    onSyncComplete?: (deviceId: string, peerCount: number) => void;
    onSyncError?: (deviceId: string, error: Error) => void;
}
export declare class MeshSyncWorker {
    private timer;
    private readonly coordinator;
    private readonly config;
    private readonly lastPeerCounts;
    constructor(coordinator: IoTCoordinator, config?: Partial<MeshSyncConfig>);
    start(): void;
    stop(): void;
    sync(): Promise<void>;
    isRunning(): boolean;
}
//# sourceMappingURL=mesh-sync-worker.d.ts.map