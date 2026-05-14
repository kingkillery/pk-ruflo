import type { DeviceFleet } from '../domain/entities/index.js';
import type { FleetRepository } from '../domain/repositories/index.js';
export declare class InMemoryFleetRepository implements FleetRepository {
    private readonly fleets;
    save(fleet: DeviceFleet): Promise<void>;
    findById(fleetId: string): Promise<DeviceFleet | undefined>;
    findAll(): Promise<DeviceFleet[]>;
    delete(fleetId: string): Promise<boolean>;
    count(): Promise<number>;
}
//# sourceMappingURL=in-memory-fleet-repository.d.ts.map