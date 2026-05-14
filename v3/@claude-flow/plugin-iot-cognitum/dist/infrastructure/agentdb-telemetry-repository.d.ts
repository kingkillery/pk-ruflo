import type { TelemetryReading, AnomalyDetection } from '../domain/entities/telemetry.js';
import type { TelemetryRepository } from '../domain/repositories/telemetry-repository.js';
export interface AgentDBTelemetryConfig {
    namespace: string;
    hnswM?: number;
    hnswEfConstruction?: number;
    hnswEfSearch?: number;
}
export interface AgentDBClient {
    store(key: string, value: string, options?: {
        namespace?: string;
        tags?: string[];
    }): Promise<void>;
    search(query: string, options?: {
        namespace?: string;
        limit?: number;
    }): Promise<Array<{
        key: string;
        value: string;
        score: number;
    }>>;
    list(options?: {
        namespace?: string;
        limit?: number;
    }): Promise<Array<{
        key: string;
        value: string;
    }>>;
    retrieve(key: string, options?: {
        namespace?: string;
    }): Promise<string | null>;
    delete(key: string, options?: {
        namespace?: string;
    }): Promise<boolean>;
}
export declare class AgentDBTelemetryRepository implements TelemetryRepository {
    private readonly config;
    private readonly client;
    constructor(client: AgentDBClient, config?: Partial<AgentDBTelemetryConfig>);
    store(reading: TelemetryReading): Promise<void>;
    storeBatch(readings: TelemetryReading[]): Promise<number>;
    findByDevice(deviceId: string, limit?: number): Promise<TelemetryReading[]>;
    searchSimilar(vector: number[], k: number, deviceId?: string): Promise<TelemetryReading[]>;
    storeAnomaly(anomaly: AnomalyDetection): Promise<void>;
    findAnomalies(deviceId: string, limit?: number): Promise<AnomalyDetection[]>;
    count(deviceId?: string): Promise<number>;
    deleteByDevice(deviceId: string): Promise<number>;
    private serializeReading;
    private deserializeReading;
}
//# sourceMappingURL=agentdb-telemetry-repository.d.ts.map