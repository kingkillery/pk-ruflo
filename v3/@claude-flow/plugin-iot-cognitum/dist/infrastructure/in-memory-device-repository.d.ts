import type { DeviceAgent } from '../domain/entities/index.js';
import type { DeviceRepository } from '../domain/repositories/index.js';
export declare class InMemoryDeviceRepository implements DeviceRepository {
    private readonly devices;
    save(device: DeviceAgent): Promise<void>;
    findById(deviceId: string): Promise<DeviceAgent | null>;
    findByFleet(fleetId: string): Promise<DeviceAgent[]>;
    findByZone(zoneId: string): Promise<DeviceAgent[]>;
    findAll(): Promise<DeviceAgent[]>;
    delete(deviceId: string): Promise<boolean>;
    count(): Promise<number>;
}
//# sourceMappingURL=in-memory-device-repository.d.ts.map