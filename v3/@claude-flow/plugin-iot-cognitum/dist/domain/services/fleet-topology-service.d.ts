import type { DeviceFleet, FleetTopology, FirmwarePolicy, TelemetryPolicy, HealthThresholds } from '../entities/index.js';
import type { FleetRepository } from '../repositories/index.js';
export interface CreateFleetOptions {
    fleetId: string;
    name: string;
    description?: string;
    zoneId: string;
    topology?: FleetTopology;
    firmwarePolicy?: Partial<FirmwarePolicy>;
    telemetryPolicy?: Partial<TelemetryPolicy>;
    healthThresholds?: Partial<HealthThresholds>;
}
export interface FleetSummary {
    fleetId: string;
    name: string;
    zoneId: string;
    deviceCount: number;
    topology: FleetTopology;
    createdAt: Date;
}
export declare class FleetTopologyService {
    private readonly repo;
    constructor(repo: FleetRepository);
    createFleet(options: CreateFleetOptions): Promise<DeviceFleet>;
    getFleet(fleetId: string): Promise<DeviceFleet>;
    listFleets(): Promise<FleetSummary[]>;
    addDeviceToFleet(fleetId: string, deviceId: string): Promise<DeviceFleet>;
    removeDeviceFromFleet(fleetId: string, deviceId: string): Promise<DeviceFleet>;
    updateTopology(fleetId: string, topology: FleetTopology): Promise<DeviceFleet>;
    updateFirmwarePolicy(fleetId: string, policy: Partial<FirmwarePolicy>): Promise<DeviceFleet>;
    deleteFleet(fleetId: string): Promise<void>;
    getFleetDeviceCount(fleetId: string): Promise<number>;
}
//# sourceMappingURL=fleet-topology-service.d.ts.map