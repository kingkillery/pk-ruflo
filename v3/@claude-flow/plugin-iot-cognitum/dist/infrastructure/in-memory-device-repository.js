export class InMemoryDeviceRepository {
    devices = new Map();
    async save(device) {
        this.devices.set(device.deviceId, device);
    }
    async findById(deviceId) {
        return this.devices.get(deviceId) ?? null;
    }
    async findByFleet(fleetId) {
        return [...this.devices.values()].filter((d) => d.fleetId === fleetId);
    }
    async findByZone(zoneId) {
        return [...this.devices.values()].filter((d) => d.zoneId === zoneId);
    }
    async findAll() {
        return [...this.devices.values()];
    }
    async delete(deviceId) {
        return this.devices.delete(deviceId);
    }
    async count() {
        return this.devices.size;
    }
}
//# sourceMappingURL=in-memory-device-repository.js.map