import type { TelemetryReading } from '../entities/index.js';
export interface TelemetryServiceDeps {
    queryVectors: (deviceId: string, vector: number[], k: number) => Promise<{
        results: Array<{
            id: number | string;
            distance: number;
            metadata?: Record<string, unknown>;
        }>;
        query_ms?: number;
    }>;
    ingestVectors: (deviceId: string, vectors: Array<{
        values: number[];
        metadata?: Record<string, unknown>;
    }>) => Promise<{
        ingested: number;
        epoch?: number;
    }>;
    getStoreStatus: (deviceId: string) => Promise<{
        total_vectors: number;
        deleted_vectors: number;
        dimension: number;
        file_size_bytes?: number;
        epoch?: number;
    }>;
}
export interface StoreQueryResult {
    deviceId: string;
    matches: Array<{
        id: number | string;
        distance: number;
        metadata?: Record<string, unknown>;
    }>;
    queryMs: number;
}
export interface IngestResult {
    deviceId: string;
    ingested: number;
    epoch?: number;
}
export interface StoreHealthStatus {
    deviceId: string;
    totalVectors: number;
    deletedVectors: number;
    dimension: number;
    fileSizeBytes: number;
    /** Ratio of live vectors to total (1.0 = no tombstones). */
    liveRatio: number;
    epoch?: number;
}
export declare class TelemetryService {
    private readonly deps;
    constructor(deps: TelemetryServiceDeps);
    /**
     * Run a k-NN query against a device's vector store.
     */
    queryDevice(deviceId: string, vector: number[], k: number): Promise<StoreQueryResult>;
    /**
     * Convert telemetry readings to vectors and ingest them into the device
     * vector store.
     */
    ingestTelemetry(deviceId: string, readings: TelemetryReading[]): Promise<IngestResult>;
    /**
     * Retrieve vector store health metrics for a device.
     */
    getStoreHealth(deviceId: string): Promise<StoreHealthStatus>;
}
//# sourceMappingURL=telemetry-service.d.ts.map