// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------
export class TelemetryService {
    deps;
    constructor(deps) {
        this.deps = deps;
    }
    /**
     * Run a k-NN query against a device's vector store.
     */
    async queryDevice(deviceId, vector, k) {
        const raw = await this.deps.queryVectors(deviceId, vector, k);
        return {
            deviceId,
            matches: raw.results,
            queryMs: raw.query_ms ?? 0,
        };
    }
    /**
     * Convert telemetry readings to vectors and ingest them into the device
     * vector store.
     */
    async ingestTelemetry(deviceId, readings) {
        const vectors = readings.map((r) => ({
            values: r.vector,
            metadata: {
                readingId: r.readingId,
                timestamp: r.timestamp.toISOString(),
                anomalyScore: r.anomalyScore,
                ...r.metadata,
            },
        }));
        const result = await this.deps.ingestVectors(deviceId, vectors);
        return {
            deviceId,
            ingested: result.ingested,
            epoch: result.epoch,
        };
    }
    /**
     * Retrieve vector store health metrics for a device.
     */
    async getStoreHealth(deviceId) {
        const raw = await this.deps.getStoreStatus(deviceId);
        const live = raw.total_vectors - raw.deleted_vectors;
        return {
            deviceId,
            totalVectors: raw.total_vectors,
            deletedVectors: raw.deleted_vectors,
            dimension: raw.dimension,
            fileSizeBytes: raw.file_size_bytes ?? 0,
            liveRatio: raw.total_vectors > 0 ? live / raw.total_vectors : 1.0,
            epoch: raw.epoch,
        };
    }
}
//# sourceMappingURL=telemetry-service.js.map