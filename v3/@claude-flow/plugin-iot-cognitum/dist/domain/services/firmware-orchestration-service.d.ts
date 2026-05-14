import type { DeploymentStrategy, FirmwarePolicy } from '../entities/index.js';
export type RolloutStage = 'pending' | 'canary' | 'rolling' | 'complete' | 'rolled-back' | 'failed';
export interface FirmwareRollout {
    rolloutId: string;
    fleetId: string;
    firmwareVersion: string;
    strategy: DeploymentStrategy;
    stage: RolloutStage;
    targetDeviceIds: string[];
    canaryDeviceIds: string[];
    completedDeviceIds: string[];
    failedDeviceIds: string[];
    anomalyThreshold: number;
    startedAt: Date;
    updatedAt: Date;
    completedAt?: Date;
}
export interface FirmwareOrchestrationDeps {
    getDeviceFirmwareVersion: (deviceId: string) => Promise<string>;
    deployFirmware: (deviceId: string, version: string) => Promise<{
        success: boolean;
        error?: string;
    }>;
    getDeviceAnomalyScore: (deviceId: string) => Promise<number>;
}
/**
 * State-machine-based firmware rollout engine.
 *
 * Lifecycle: pending -> canary -> rolling -> complete
 *                         |                     |
 *                    rolled-back              failed
 */
export declare class FirmwareOrchestrationService {
    private readonly deps;
    private readonly rollouts;
    private rolloutCounter;
    constructor(deps: FirmwareOrchestrationDeps);
    /**
     * Create a new rollout.  Canary devices are selected as the first N%
     * of `targetDeviceIds` based on `policy.canaryPercentage`.
     */
    createRollout(fleetId: string, firmwareVersion: string, targetDeviceIds: string[], policy: FirmwarePolicy): FirmwareRollout;
    /**
     * Advance the rollout through its state machine:
     *   pending   -> canary   (deploy to canary devices)
     *   canary    -> rolling  (anomaly check passes)
     *   canary    -> rolled-back (anomaly check fails)
     *   rolling   -> complete (deploy to remaining devices)
     */
    advanceRollout(rolloutId: string): Promise<FirmwareRollout>;
    /**
     * Force-rollback a rollout regardless of current stage.
     */
    rollbackRollout(rolloutId: string): FirmwareRollout;
    /**
     * Retrieve a rollout by ID.  Throws if not found.
     */
    getRollout(rolloutId: string): FirmwareRollout;
    /**
     * List rollouts, optionally filtered by fleet ID.
     */
    listRollouts(fleetId?: string): FirmwareRollout[];
    private transitionPendingToCanary;
    private transitionCanaryToNextStage;
    private transitionRollingToComplete;
    private deployToDevices;
    private getExistingRollout;
}
//# sourceMappingURL=firmware-orchestration-service.d.ts.map