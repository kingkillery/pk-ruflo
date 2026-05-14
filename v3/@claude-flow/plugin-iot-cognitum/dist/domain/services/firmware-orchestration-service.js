// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------
/**
 * State-machine-based firmware rollout engine.
 *
 * Lifecycle: pending -> canary -> rolling -> complete
 *                         |                     |
 *                    rolled-back              failed
 */
export class FirmwareOrchestrationService {
    deps;
    rollouts = new Map();
    rolloutCounter = 0;
    constructor(deps) {
        this.deps = deps;
    }
    /**
     * Create a new rollout.  Canary devices are selected as the first N%
     * of `targetDeviceIds` based on `policy.canaryPercentage`.
     */
    createRollout(fleetId, firmwareVersion, targetDeviceIds, policy) {
        const rolloutId = `rollout-${fleetId}-${Date.now()}-${this.rolloutCounter++}`;
        const canaryCount = Math.max(1, Math.ceil(targetDeviceIds.length * (policy.canaryPercentage / 100)));
        const canaryDeviceIds = targetDeviceIds.slice(0, canaryCount);
        const rollout = {
            rolloutId,
            fleetId,
            firmwareVersion,
            strategy: 'canary',
            stage: 'pending',
            targetDeviceIds,
            canaryDeviceIds,
            completedDeviceIds: [],
            failedDeviceIds: [],
            anomalyThreshold: policy.rollbackOnAnomalyThreshold,
            startedAt: new Date(),
            updatedAt: new Date(),
        };
        this.rollouts.set(rolloutId, rollout);
        return rollout;
    }
    /**
     * Advance the rollout through its state machine:
     *   pending   -> canary   (deploy to canary devices)
     *   canary    -> rolling  (anomaly check passes)
     *   canary    -> rolled-back (anomaly check fails)
     *   rolling   -> complete (deploy to remaining devices)
     */
    async advanceRollout(rolloutId) {
        const rollout = this.getExistingRollout(rolloutId);
        switch (rollout.stage) {
            case 'pending':
                return this.transitionPendingToCanary(rollout);
            case 'canary':
                return this.transitionCanaryToNextStage(rollout);
            case 'rolling':
                return this.transitionRollingToComplete(rollout);
            default:
                return rollout;
        }
    }
    /**
     * Force-rollback a rollout regardless of current stage.
     */
    rollbackRollout(rolloutId) {
        const rollout = this.getExistingRollout(rolloutId);
        rollout.stage = 'rolled-back';
        rollout.updatedAt = new Date();
        return rollout;
    }
    /**
     * Retrieve a rollout by ID.  Throws if not found.
     */
    getRollout(rolloutId) {
        return this.getExistingRollout(rolloutId);
    }
    /**
     * List rollouts, optionally filtered by fleet ID.
     */
    listRollouts(fleetId) {
        const all = Array.from(this.rollouts.values());
        if (fleetId === undefined)
            return all;
        return all.filter((r) => r.fleetId === fleetId);
    }
    // ---------------------------------------------------------------------------
    // State-machine transitions
    // ---------------------------------------------------------------------------
    async transitionPendingToCanary(rollout) {
        await this.deployToDevices(rollout, rollout.canaryDeviceIds, rollout.firmwareVersion);
        rollout.stage = 'canary';
        rollout.updatedAt = new Date();
        return rollout;
    }
    async transitionCanaryToNextStage(rollout) {
        for (const deviceId of rollout.canaryDeviceIds) {
            const score = await this.deps.getDeviceAnomalyScore(deviceId);
            if (score > rollout.anomalyThreshold) {
                rollout.stage = 'rolled-back';
                rollout.updatedAt = new Date();
                return rollout;
            }
        }
        rollout.stage = 'rolling';
        rollout.updatedAt = new Date();
        return rollout;
    }
    async transitionRollingToComplete(rollout) {
        const remainingDeviceIds = rollout.targetDeviceIds.filter((id) => !rollout.canaryDeviceIds.includes(id));
        await this.deployToDevices(rollout, remainingDeviceIds, rollout.firmwareVersion);
        rollout.stage = 'complete';
        rollout.updatedAt = new Date();
        rollout.completedAt = new Date();
        return rollout;
    }
    // ---------------------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------------------
    async deployToDevices(rollout, deviceIds, version) {
        for (const deviceId of deviceIds) {
            const result = await this.deps.deployFirmware(deviceId, version);
            if (result.success) {
                rollout.completedDeviceIds.push(deviceId);
            }
            else {
                rollout.failedDeviceIds.push(deviceId);
            }
        }
    }
    getExistingRollout(rolloutId) {
        const rollout = this.rollouts.get(rolloutId);
        if (!rollout) {
            throw new Error(`Rollout ${rolloutId} not found`);
        }
        return rollout;
    }
}
//# sourceMappingURL=firmware-orchestration-service.js.map