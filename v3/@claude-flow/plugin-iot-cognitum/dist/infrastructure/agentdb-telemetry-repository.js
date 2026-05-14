export class AgentDBTelemetryRepository {
    config;
    client;
    constructor(client, config) {
        this.client = client;
        this.config = {
            namespace: config?.namespace ?? 'iot-telemetry',
            hnswM: config?.hnswM ?? 16,
            hnswEfConstruction: config?.hnswEfConstruction ?? 200,
            hnswEfSearch: config?.hnswEfSearch ?? 50,
        };
    }
    async store(reading) {
        const key = `reading:${reading.deviceId}:${reading.readingId}`;
        await this.client.store(key, JSON.stringify(this.serializeReading(reading)), {
            namespace: this.config.namespace,
            tags: [`device:${reading.deviceId}`, `fleet:${reading.fleetId}`],
        });
    }
    async storeBatch(readings) {
        let stored = 0;
        for (const reading of readings) {
            await this.store(reading);
            stored++;
        }
        return stored;
    }
    async findByDevice(deviceId, limit = 100) {
        const results = await this.client.search(`device:${deviceId}`, {
            namespace: this.config.namespace,
            limit,
        });
        return results
            .map((r) => this.deserializeReading(r.value))
            .filter((r) => r !== null);
    }
    async searchSimilar(vector, k, deviceId) {
        const query = deviceId
            ? `vector:${vector.slice(0, 4).join(',')} device:${deviceId}`
            : `vector:${vector.slice(0, 4).join(',')}`;
        const results = await this.client.search(query, {
            namespace: this.config.namespace,
            limit: k,
        });
        return results
            .map((r) => this.deserializeReading(r.value))
            .filter((r) => r !== null);
    }
    async storeAnomaly(anomaly) {
        const key = `anomaly:${anomaly.deviceId}:${anomaly.readingId}`;
        await this.client.store(key, JSON.stringify(anomaly), {
            namespace: `${this.config.namespace}-anomalies`,
            tags: [`device:${anomaly.deviceId}`, `type:${anomaly.type}`, `action:${anomaly.suggestedAction}`],
        });
    }
    async findAnomalies(deviceId, limit = 50) {
        const results = await this.client.search(`device:${deviceId}`, {
            namespace: `${this.config.namespace}-anomalies`,
            limit,
        });
        return results
            .map((r) => {
            try {
                return JSON.parse(r.value);
            }
            catch {
                return null;
            }
        })
            .filter((a) => a !== null);
    }
    async count(deviceId) {
        const query = deviceId ? `device:${deviceId}` : '*';
        const results = await this.client.search(query, {
            namespace: this.config.namespace,
            limit: 10000,
        });
        return results.length;
    }
    async deleteByDevice(deviceId) {
        const readings = await this.findByDevice(deviceId, 10000);
        let deleted = 0;
        for (const reading of readings) {
            const key = `reading:${reading.deviceId}:${reading.readingId}`;
            const ok = await this.client.delete(key, { namespace: this.config.namespace });
            if (ok)
                deleted++;
        }
        return deleted;
    }
    serializeReading(reading) {
        return {
            ...reading,
            timestamp: reading.timestamp.toISOString(),
        };
    }
    deserializeReading(raw) {
        try {
            const parsed = JSON.parse(raw);
            return {
                ...parsed,
                timestamp: new Date(parsed['timestamp']),
            };
        }
        catch {
            return null;
        }
    }
}
//# sourceMappingURL=agentdb-telemetry-repository.js.map