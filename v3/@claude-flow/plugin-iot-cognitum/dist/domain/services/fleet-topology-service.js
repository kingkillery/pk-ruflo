const DEFAULT_FIRMWARE_POLICY = {
    channel: 'stable',
    autoUpdate: false,
    approvalRequired: true,
    canaryPercentage: 10,
    canaryDurationMinutes: 30,
    rollbackOnAnomalyThreshold: 0.8,
};
const DEFAULT_TELEMETRY_POLICY = {
    ingestionIntervalSeconds: 60,
    retentionDays: 30,
    anomalyDetectionEnabled: true,
    anomalyThreshold: 0.7,
    vectorDimension: 128,
};
const DEFAULT_HEALTH_THRESHOLDS = {
    maxOfflineMinutes: 10,
    minUptimeRatio: 0.95,
    maxConsecutiveAnomalies: 3,
    minFirmwareCurrency: 0.8,
};
export class FleetTopologyService {
    repo;
    constructor(repo) {
        this.repo = repo;
    }
    async createFleet(options) {
        const existing = await this.repo.findById(options.fleetId);
        if (existing)
            throw new Error(`Fleet ${options.fleetId} already exists`);
        const fleet = {
            fleetId: options.fleetId,
            name: options.name,
            description: options.description ?? '',
            zoneId: options.zoneId,
            deviceIds: [],
            topology: options.topology ?? 'star',
            firmwarePolicy: { ...DEFAULT_FIRMWARE_POLICY, ...options.firmwarePolicy },
            telemetryPolicy: { ...DEFAULT_TELEMETRY_POLICY, ...options.telemetryPolicy },
            healthThresholds: { ...DEFAULT_HEALTH_THRESHOLDS, ...options.healthThresholds },
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        await this.repo.save(fleet);
        return fleet;
    }
    async getFleet(fleetId) {
        const fleet = await this.repo.findById(fleetId);
        if (!fleet)
            throw new Error(`Fleet ${fleetId} not found`);
        return fleet;
    }
    async listFleets() {
        const fleets = await this.repo.findAll();
        return fleets.map((f) => ({
            fleetId: f.fleetId,
            name: f.name,
            zoneId: f.zoneId,
            deviceCount: f.deviceIds.length,
            topology: f.topology,
            createdAt: f.createdAt,
        }));
    }
    async addDeviceToFleet(fleetId, deviceId) {
        const fleet = await this.getFleet(fleetId);
        if (fleet.deviceIds.includes(deviceId)) {
            return fleet;
        }
        fleet.deviceIds.push(deviceId);
        await this.repo.save(fleet);
        return fleet;
    }
    async removeDeviceFromFleet(fleetId, deviceId) {
        const fleet = await this.getFleet(fleetId);
        fleet.deviceIds = fleet.deviceIds.filter((id) => id !== deviceId);
        await this.repo.save(fleet);
        return fleet;
    }
    async updateTopology(fleetId, topology) {
        const fleet = await this.getFleet(fleetId);
        fleet.topology = topology;
        await this.repo.save(fleet);
        return fleet;
    }
    async updateFirmwarePolicy(fleetId, policy) {
        const fleet = await this.getFleet(fleetId);
        fleet.firmwarePolicy = { ...fleet.firmwarePolicy, ...policy };
        await this.repo.save(fleet);
        return fleet;
    }
    async deleteFleet(fleetId) {
        const deleted = await this.repo.delete(fleetId);
        if (!deleted)
            throw new Error(`Fleet ${fleetId} not found`);
    }
    async getFleetDeviceCount(fleetId) {
        const fleet = await this.getFleet(fleetId);
        return fleet.deviceIds.length;
    }
}
//# sourceMappingURL=fleet-topology-service.js.map