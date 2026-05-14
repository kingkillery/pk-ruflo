import { SeedClientFactory } from '../infrastructure/seed-client-factory.js';
import { DeviceLifecycleService } from '../domain/services/device-lifecycle-service.js';
import { TelemetryService } from '../domain/services/telemetry-service.js';
import { MeshService } from '../domain/services/mesh-service.js';
import { AnomalyDetectionService } from '../domain/services/anomaly-detection-service.js';
import { TelemetryIngestionService } from '../domain/services/telemetry-ingestion-service.js';
import { FleetTopologyService } from '../domain/services/fleet-topology-service.js';
import { InMemoryFleetRepository } from '../infrastructure/in-memory-fleet-repository.js';
import { FirmwareOrchestrationService } from '../domain/services/firmware-orchestration-service.js';
import { WitnessVerificationService } from '../domain/services/witness-verification-service.js';
import { SONAIntegrationService } from '../domain/services/sona-integration-service.js';
// ---------------------------------------------------------------------------
// Coordinator
// ---------------------------------------------------------------------------
/**
 * Application-layer coordinator that wires domain services to the
 * Cognitum Seed SDK transport. Every public method resolves a
 * {@link SeedClient} from the internal registry and delegates to the
 * appropriate domain service.
 */
export class IoTCoordinator {
    factory;
    devices = new Map();
    lifecycle;
    telemetry;
    mesh;
    anomalyDetection;
    ingestion;
    fleet;
    firmware;
    witnessVerification;
    sona;
    telemetryRepo;
    config;
    deviceRepo;
    trustRepo;
    constructor(config, callbacks) {
        this.config = config;
        this.deviceRepo = config.deviceRepository;
        this.trustRepo = config.trustHistoryRepository;
        this.factory = new SeedClientFactory({
            defaultTls: config.defaultTls,
            healthInterval: config.healthInterval,
        });
        // -----------------------------------------------------------------------
        // Wire domain-service deps to real SDK calls via this.devices
        // -----------------------------------------------------------------------
        this.lifecycle = new DeviceLifecycleService({
            getStatus: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.status();
            },
            getIdentity: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.identity();
            },
            getPairStatus: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.pair.status();
            },
            getWitnessChain: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                const chain = await client.witness.chain();
                return {
                    depth: chain.length ?? chain.entries?.length ?? 0,
                    epoch: chain.entries?.[0]?.epoch ?? 0,
                    head_hash: chain.head ?? '',
                };
            },
            getCustodyEpoch: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.custody.epoch();
            },
            pairDevice: async (deviceId, clientName) => {
                const client = this.resolveClient(deviceId);
                const resp = await client.pair.create({ clientName });
                return { paired: true, token: resp.token.reveal() };
            },
            unpairDevice: async (deviceId, clientName) => {
                const client = this.resolveClient(deviceId);
                await client.pair.delete(clientName ?? 'claude-flow');
            },
            onDeviceRegistered: callbacks?.onDeviceRegistered,
            onTrustChange: callbacks?.onTrustChange,
        });
        this.telemetry = new TelemetryService({
            queryVectors: async (deviceId, vector, k) => {
                const client = this.resolveClient(deviceId);
                return client.store.query({ vector, k });
            },
            ingestVectors: async (deviceId, vectors) => {
                const client = this.resolveClient(deviceId);
                return client.store.ingest({ vectors });
            },
            getStoreStatus: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.store.status();
            },
        });
        this.mesh = new MeshService({
            getMeshStatus: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.mesh.status();
            },
            getPeers: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.mesh.peers();
            },
            getSwarmStatus: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.mesh.swarmStatus();
            },
            getClusterHealth: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.mesh.clusterHealth();
            },
        });
        this.anomalyDetection = new AnomalyDetectionService(config.anomalyDetection);
        this.ingestion = new TelemetryIngestionService({
            queryDeviceStore: async (deviceId, vector, k) => {
                const client = this.resolveClient(deviceId);
                const result = await client.store.query({ vector, k });
                return result.results;
            },
            getStoreStatus: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.store.status();
            },
        }, this.anomalyDetection);
        this.fleet = new FleetTopologyService(config.fleetRepository ?? new InMemoryFleetRepository());
        this.firmware = new FirmwareOrchestrationService({
            getDeviceFirmwareVersion: async (deviceId) => {
                const entry = this.requireEntry(deviceId);
                return entry.agent.firmwareVersion;
            },
            deployFirmware: async (_deviceId, _version) => {
                // OTA deployment requires Cognitum Cloud API (not available via local Seed SDK).
                // Stub returns success; real implementation will use cloud control plane.
                return { success: true };
            },
            getDeviceAnomalyScore: async (deviceId) => {
                const entry = this.requireEntry(deviceId);
                return 1 - entry.agent.trustScore.overall;
            },
        });
        this.witnessVerification = new WitnessVerificationService({
            getWitnessChain: async (deviceId) => {
                const client = this.resolveClient(deviceId);
                return client.witness.chain();
            },
        });
        this.sona = new SONAIntegrationService(config.sonaClient ?? null);
        this.telemetryRepo = config.telemetryRepository;
    }
    // -------------------------------------------------------------------------
    // Device lifecycle
    // -------------------------------------------------------------------------
    /**
     * Register a Seed device by its HTTP endpoint. Creates a
     * {@link SeedClient}, fetches status and identity from the real
     * hardware, and returns a fully populated {@link DeviceAgent}.
     */
    async registerDevice(endpoint, pairingToken) {
        const client = await this.factory.createClient(endpoint, pairingToken);
        // The lifecycle service makes two SDK calls during registration:
        // getStatus(endpoint) -> returns the real device_id, then
        // getIdentity(device_id) -> looked up by the device_id key.
        // We need the client reachable under BOTH keys before lifecycle runs,
        // so pre-fetch the device_id and register the client under both.
        const initialStatus = await client.status();
        const initialDeviceId = initialStatus.device_id;
        this.devices.set(endpoint, { agent: {}, client });
        this.devices.set(initialDeviceId, { agent: {}, client });
        let agent;
        try {
            agent = await this.lifecycle.registerDevice(endpoint, this.config.defaultFleetId, this.config.defaultZoneId);
        }
        catch (err) {
            this.devices.delete(endpoint);
            this.devices.delete(initialDeviceId);
            throw err;
        }
        // Promote: drop the temporary endpoint key and keep the device_id key
        // (with the real agent attached).
        this.devices.delete(endpoint);
        this.devices.set(agent.deviceId, { agent, client });
        await this.deviceRepo?.save(agent);
        return agent;
    }
    /**
     * Refresh a device's state from the real hardware and recalculate
     * its trust score.
     */
    async getDeviceStatus(deviceId) {
        const entry = this.requireEntry(deviceId);
        const oldLevel = entry.agent.trustLevel;
        const refreshed = await this.lifecycle.refreshDeviceState(entry.agent);
        entry.agent = refreshed;
        await this.deviceRepo?.save(refreshed);
        if (oldLevel !== refreshed.trustLevel) {
            await this.trustRepo?.append({
                deviceId, timestamp: new Date(),
                oldLevel, newLevel: refreshed.trustLevel,
                score: refreshed.trustScore, trigger: 'refresh',
            });
        }
        return refreshed;
    }
    /** Pair a registered device, promoting its trust level. */
    async pairDevice(deviceId, clientName) {
        const entry = this.requireEntry(deviceId);
        const oldLevel = entry.agent.trustLevel;
        const updated = await this.lifecycle.pairDevice(entry.agent, clientName);
        entry.agent = updated;
        await this.deviceRepo?.save(updated);
        if (oldLevel !== updated.trustLevel) {
            await this.trustRepo?.append({
                deviceId, timestamp: new Date(),
                oldLevel, newLevel: updated.trustLevel,
                score: updated.trustScore, trigger: 'pair',
            });
        }
        return updated;
    }
    /** Unpair a registered device, demoting its trust level. */
    async unpairDevice(deviceId) {
        const entry = this.requireEntry(deviceId);
        const oldLevel = entry.agent.trustLevel;
        const updated = await this.lifecycle.unpairDevice(entry.agent);
        entry.agent = updated;
        await this.deviceRepo?.save(updated);
        if (oldLevel !== updated.trustLevel) {
            await this.trustRepo?.append({
                deviceId, timestamp: new Date(),
                oldLevel, newLevel: updated.trustLevel,
                score: updated.trustScore, trigger: 'unpair',
            });
        }
        return updated;
    }
    // -------------------------------------------------------------------------
    // Telemetry / vector store
    // -------------------------------------------------------------------------
    /** Run a k-NN query against a device's on-board vector store. */
    async queryDeviceVectors(deviceId, vector, k) {
        return this.telemetry.queryDevice(deviceId, vector, k);
    }
    /** Ingest raw vectors into a device's vector store. */
    async ingestDeviceTelemetry(deviceId, vectors) {
        const client = this.resolveClient(deviceId);
        const result = await client.store.ingest({ vectors });
        return {
            deviceId,
            ingested: result.ingested,
            epoch: result.epoch,
        };
    }
    /** Retrieve vector store health metrics for a device. */
    async getDeviceStoreStatus(deviceId) {
        return this.telemetry.getStoreHealth(deviceId);
    }
    // -------------------------------------------------------------------------
    // Mesh
    // -------------------------------------------------------------------------
    /** Get the aggregated mesh topology snapshot for a device. */
    async getDeviceMeshTopology(deviceId) {
        return this.mesh.getTopology(deviceId);
    }
    // -------------------------------------------------------------------------
    // Witness / custody — direct SDK pass-through
    // -------------------------------------------------------------------------
    /** Retrieve the full witness chain from a device. */
    async getDeviceWitnessChain(deviceId) {
        const client = this.resolveClient(deviceId);
        return client.witness.chain();
    }
    /** Retrieve the current custody epoch from a device. */
    async getDeviceCustodyEpoch(deviceId) {
        const client = this.resolveClient(deviceId);
        return client.custody.epoch();
    }
    /** Verify witness chain integrity for a device. */
    async verifyWitnessChain(deviceId) {
        this.requireEntry(deviceId);
        return this.witnessVerification.verifyChain(deviceId);
    }
    // -------------------------------------------------------------------------
    // Anomaly detection
    // -------------------------------------------------------------------------
    /** Detect anomalies in a batch of telemetry readings for a device. */
    detectAnomalies(deviceId, readings) {
        const result = this.ingestion.processBatch(deviceId, readings);
        if (result.anomalies.length > 0) {
            const baseline = this.ingestion.getBaseline(deviceId);
            for (const anomaly of result.anomalies) {
                void this.sona.learnAnomalyPattern(anomaly, baseline);
            }
            void this.sona.recordTelemetryTrajectory(deviceId, readings, result.anomalies);
        }
        if (this.telemetryRepo) {
            void this.telemetryRepo.storeBatch(readings);
            for (const anomaly of result.anomalies) {
                void this.telemetryRepo.storeAnomaly(anomaly);
            }
        }
        return {
            anomalies: result.anomalies,
            total: result.readingsProcessed,
            anomalous: result.anomaliesDetected,
        };
    }
    /** Compute a telemetry baseline for a device from readings. */
    computeBaseline(deviceId, readings) {
        const oldBaseline = this.ingestion.getBaseline(deviceId);
        const newBaseline = this.ingestion.refreshBaseline(deviceId, readings);
        void this.sona.learnBaselineShift(deviceId, oldBaseline, newBaseline);
        return newBaseline;
    }
    /** Get the current baseline for a device, if computed. */
    getBaseline(deviceId) {
        return this.ingestion.getBaseline(deviceId);
    }
    // -------------------------------------------------------------------------
    // Firmware orchestration
    // -------------------------------------------------------------------------
    async createFirmwareRollout(fleetId, firmwareVersion) {
        const fleet = await this.fleet.getFleet(fleetId);
        return this.firmware.createRollout(fleetId, firmwareVersion, fleet.deviceIds, fleet.firmwarePolicy);
    }
    async advanceFirmwareRollout(rolloutId) {
        return this.firmware.advanceRollout(rolloutId);
    }
    rollbackFirmwareRollout(rolloutId) {
        return this.firmware.rollbackRollout(rolloutId);
    }
    getFirmwareRollout(rolloutId) {
        return this.firmware.getRollout(rolloutId);
    }
    listFirmwareRollouts(fleetId) {
        return this.firmware.listRollouts(fleetId);
    }
    // -------------------------------------------------------------------------
    // Fleet management
    // -------------------------------------------------------------------------
    async createFleet(options) {
        return this.fleet.createFleet(options);
    }
    async getFleet(fleetId) {
        return this.fleet.getFleet(fleetId);
    }
    async listFleets() {
        return this.fleet.listFleets();
    }
    async addDeviceToFleet(fleetId, deviceId) {
        this.requireEntry(deviceId);
        return this.fleet.addDeviceToFleet(fleetId, deviceId);
    }
    async removeDeviceFromFleet(fleetId, deviceId) {
        return this.fleet.removeDeviceFromFleet(fleetId, deviceId);
    }
    async updateFleetTopology(fleetId, topology) {
        return this.fleet.updateTopology(fleetId, topology);
    }
    async updateFleetFirmwarePolicy(fleetId, policy) {
        return this.fleet.updateFirmwarePolicy(fleetId, policy);
    }
    async deleteFleet(fleetId) {
        return this.fleet.deleteFleet(fleetId);
    }
    // -------------------------------------------------------------------------
    // Inventory
    // -------------------------------------------------------------------------
    /** List all registered device agents. */
    listDevices() {
        return Array.from(this.devices.values()).map((e) => e.agent);
    }
    /** Remove a device from the coordinator and close its SDK client. */
    async removeDevice(deviceId) {
        const entry = this.devices.get(deviceId);
        if (!entry)
            return;
        await entry.client.close();
        this.devices.delete(deviceId);
        await this.deviceRepo?.delete(deviceId);
        await this.trustRepo?.deleteByDevice(deviceId);
    }
    /** Shut down all SDK clients and clear internal state. */
    async shutdown() {
        await this.factory.closeAll();
        this.devices.clear();
    }
    /** Health snapshot of the coordinator. */
    getStatus() {
        return {
            healthy: this.devices.size >= 0,
            deviceCount: this.devices.size,
            devices: this.listDevices(),
        };
    }
    // -------------------------------------------------------------------------
    // Internals
    // -------------------------------------------------------------------------
    /**
     * Resolve a SeedClient by device ID (or temporary endpoint key).
     * Throws when the device has not been registered.
     */
    resolveClient(deviceId) {
        return this.requireEntry(deviceId).client;
    }
    requireEntry(deviceId) {
        const entry = this.devices.get(deviceId);
        if (!entry) {
            throw new Error(`Device ${deviceId} not registered with coordinator`);
        }
        return entry;
    }
}
//# sourceMappingURL=iot-coordinator.js.map