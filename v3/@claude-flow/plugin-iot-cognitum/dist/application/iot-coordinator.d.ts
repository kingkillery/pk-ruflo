import type { WitnessChain, CustodyEpoch } from '@cognitum-one/sdk/seed';
import type { StoreQueryResult, IngestResult, StoreHealthStatus } from '../domain/services/telemetry-service.js';
import type { MeshTopology } from '../domain/services/mesh-service.js';
import type { TelemetryBaseline, AnomalyDetectionConfig } from '../domain/services/anomaly-detection-service.js';
import type { CreateFleetOptions, FleetSummary } from '../domain/services/fleet-topology-service.js';
import type { FirmwareRollout } from '../domain/services/firmware-orchestration-service.js';
import type { WitnessVerificationResult } from '../domain/services/witness-verification-service.js';
import type { SONAClient } from '../domain/services/sona-integration-service.js';
import type { TelemetryRepository } from '../domain/repositories/telemetry-repository.js';
import type { DeviceAgent, DeviceTrustLevel, TelemetryReading, AnomalyDetection, DeviceFleet, FleetTopology, FirmwarePolicy } from '../domain/entities/index.js';
import type { DeviceRepository, TrustHistoryRepository, FleetRepository } from '../domain/repositories/index.js';
export interface IoTCoordinatorConfig {
    /** Fleet ID assigned to newly registered devices. */
    defaultFleetId: string;
    /** IEC 62443 security zone assigned to newly registered devices. */
    defaultZoneId: string;
    /** TLS defaults forwarded to the underlying SeedClientFactory. */
    defaultTls?: {
        insecure?: boolean;
        ca?: string;
    };
    /** Active health-probe interval (ms) for each SeedClient. */
    healthInterval?: number;
    /** Optional device persistence repository. */
    deviceRepository?: DeviceRepository;
    /** Optional trust history repository. */
    trustHistoryRepository?: TrustHistoryRepository;
    /** Anomaly detection configuration. */
    anomalyDetection?: Partial<AnomalyDetectionConfig>;
    /** Optional fleet persistence repository. */
    fleetRepository?: FleetRepository;
    /** Optional SONA neural learning client. */
    sonaClient?: SONAClient;
    /** Optional HNSW-indexed telemetry repository. */
    telemetryRepository?: TelemetryRepository;
}
export interface IoTCoordinatorCallbacks {
    onDeviceRegistered?: (device: DeviceAgent) => void;
    onTrustChange?: (deviceId: string, oldLevel: DeviceTrustLevel, newLevel: DeviceTrustLevel) => void;
}
/**
 * Application-layer coordinator that wires domain services to the
 * Cognitum Seed SDK transport. Every public method resolves a
 * {@link SeedClient} from the internal registry and delegates to the
 * appropriate domain service.
 */
export declare class IoTCoordinator {
    private readonly factory;
    private readonly devices;
    private readonly lifecycle;
    private readonly telemetry;
    private readonly mesh;
    private readonly anomalyDetection;
    private readonly ingestion;
    private readonly fleet;
    private readonly firmware;
    private readonly witnessVerification;
    private readonly sona;
    private readonly telemetryRepo?;
    private readonly config;
    private readonly deviceRepo?;
    private readonly trustRepo?;
    constructor(config: IoTCoordinatorConfig, callbacks?: IoTCoordinatorCallbacks);
    /**
     * Register a Seed device by its HTTP endpoint. Creates a
     * {@link SeedClient}, fetches status and identity from the real
     * hardware, and returns a fully populated {@link DeviceAgent}.
     */
    registerDevice(endpoint: string, pairingToken?: string): Promise<DeviceAgent>;
    /**
     * Refresh a device's state from the real hardware and recalculate
     * its trust score.
     */
    getDeviceStatus(deviceId: string): Promise<DeviceAgent>;
    /** Pair a registered device, promoting its trust level. */
    pairDevice(deviceId: string, clientName: string): Promise<DeviceAgent>;
    /** Unpair a registered device, demoting its trust level. */
    unpairDevice(deviceId: string): Promise<DeviceAgent>;
    /** Run a k-NN query against a device's on-board vector store. */
    queryDeviceVectors(deviceId: string, vector: number[], k: number): Promise<StoreQueryResult>;
    /** Ingest raw vectors into a device's vector store. */
    ingestDeviceTelemetry(deviceId: string, vectors: Array<{
        values: number[];
        metadata?: Record<string, unknown>;
    }>): Promise<IngestResult>;
    /** Retrieve vector store health metrics for a device. */
    getDeviceStoreStatus(deviceId: string): Promise<StoreHealthStatus>;
    /** Get the aggregated mesh topology snapshot for a device. */
    getDeviceMeshTopology(deviceId: string): Promise<MeshTopology>;
    /** Retrieve the full witness chain from a device. */
    getDeviceWitnessChain(deviceId: string): Promise<WitnessChain>;
    /** Retrieve the current custody epoch from a device. */
    getDeviceCustodyEpoch(deviceId: string): Promise<CustodyEpoch>;
    /** Verify witness chain integrity for a device. */
    verifyWitnessChain(deviceId: string): Promise<WitnessVerificationResult>;
    /** Detect anomalies in a batch of telemetry readings for a device. */
    detectAnomalies(deviceId: string, readings: TelemetryReading[]): {
        anomalies: AnomalyDetection[];
        total: number;
        anomalous: number;
    };
    /** Compute a telemetry baseline for a device from readings. */
    computeBaseline(deviceId: string, readings: TelemetryReading[]): TelemetryBaseline;
    /** Get the current baseline for a device, if computed. */
    getBaseline(deviceId: string): TelemetryBaseline | undefined;
    createFirmwareRollout(fleetId: string, firmwareVersion: string): Promise<FirmwareRollout>;
    advanceFirmwareRollout(rolloutId: string): Promise<FirmwareRollout>;
    rollbackFirmwareRollout(rolloutId: string): FirmwareRollout;
    getFirmwareRollout(rolloutId: string): FirmwareRollout;
    listFirmwareRollouts(fleetId?: string): FirmwareRollout[];
    createFleet(options: CreateFleetOptions): Promise<DeviceFleet>;
    getFleet(fleetId: string): Promise<DeviceFleet>;
    listFleets(): Promise<FleetSummary[]>;
    addDeviceToFleet(fleetId: string, deviceId: string): Promise<DeviceFleet>;
    removeDeviceFromFleet(fleetId: string, deviceId: string): Promise<DeviceFleet>;
    updateFleetTopology(fleetId: string, topology: FleetTopology): Promise<DeviceFleet>;
    updateFleetFirmwarePolicy(fleetId: string, policy: Partial<FirmwarePolicy>): Promise<DeviceFleet>;
    deleteFleet(fleetId: string): Promise<void>;
    /** List all registered device agents. */
    listDevices(): DeviceAgent[];
    /** Remove a device from the coordinator and close its SDK client. */
    removeDevice(deviceId: string): Promise<void>;
    /** Shut down all SDK clients and clear internal state. */
    shutdown(): Promise<void>;
    /** Health snapshot of the coordinator. */
    getStatus(): {
        healthy: boolean;
        deviceCount: number;
        devices: DeviceAgent[];
    };
    /**
     * Resolve a SeedClient by device ID (or temporary endpoint key).
     * Throws when the device has not been registered.
     */
    private resolveClient;
    private requireEntry;
}
//# sourceMappingURL=iot-coordinator.d.ts.map