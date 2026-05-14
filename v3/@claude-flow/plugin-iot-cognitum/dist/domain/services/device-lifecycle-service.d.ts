import type { DeviceAgent, DeviceTrustScore } from '../entities/index.js';
import { DeviceTrustLevel } from '../entities/index.js';
export interface DeviceLifecycleDeps {
    getStatus: (deviceId: string) => Promise<{
        device_id: string;
        uptime_secs: number;
        epoch: number;
        total_vectors: number;
        dimension: number;
        paired: boolean;
        roles: string[];
        witness_chain_length?: number;
    }>;
    getIdentity: (deviceId: string) => Promise<{
        device_id: string;
        public_key?: string;
        firmware_version?: string;
        epoch?: number;
    }>;
    getPairStatus: (deviceId: string) => Promise<{
        paired: boolean;
        client_count?: number;
    }>;
    getWitnessChain: (deviceId: string) => Promise<{
        depth: number;
        epoch: number;
        head_hash: string;
    }>;
    getCustodyEpoch: (deviceId: string) => Promise<{
        epoch: number;
    }>;
    pairDevice: (deviceId: string, clientName: string) => Promise<{
        paired: boolean;
        token?: string;
    }>;
    unpairDevice: (deviceId: string, clientName?: string) => Promise<void>;
    onDeviceRegistered?: (device: DeviceAgent) => void;
    onTrustChange?: (deviceId: string, oldLevel: DeviceTrustLevel, newLevel: DeviceTrustLevel) => void;
}
export declare class DeviceLifecycleService {
    private readonly deps;
    constructor(deps: DeviceLifecycleDeps);
    /**
     * Register a new device by fetching its status and identity, then
     * constructing a DeviceAgent entity with initial trust REGISTERED.
     */
    registerDevice(endpoint: string, fleetId: string, zoneId: string): Promise<DeviceAgent>;
    /**
     * Pair a device using the SDK's pair.create() and promote its trust level.
     */
    pairDevice(device: DeviceAgent, clientName: string): Promise<DeviceAgent>;
    /**
     * Unpair a device and demote its trust level.
     */
    unpairDevice(device: DeviceAgent): Promise<DeviceAgent>;
    /**
     * Re-fetch all device state and recalculate trust.
     */
    refreshDeviceState(device: DeviceAgent): Promise<DeviceAgent>;
    /**
     * Compute a composite trust score from device telemetry signals.
     */
    computeTrustScore(device: DeviceAgent, witnessDepth: number, uptimeSecs: number, paired?: boolean): DeviceTrustScore;
    /**
     * Map a composite trust score to a discrete DeviceTrustLevel.
     */
    evaluateTrustLevel(score: DeviceTrustScore): DeviceTrustLevel;
    private deriveCapabilities;
}
//# sourceMappingURL=device-lifecycle-service.d.ts.map