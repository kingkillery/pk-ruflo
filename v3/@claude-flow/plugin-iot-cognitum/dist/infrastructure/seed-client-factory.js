import { SeedClient } from '@cognitum-one/sdk/seed';
// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------
/**
 * Creates and manages {@link SeedClient} instances. This is the ONLY file
 * that imports from `@cognitum-one/sdk/seed` directly — all other layers
 * receive a `SeedClient` via dependency injection.
 */
export class SeedClientFactory {
    config;
    /** Keyed by the first endpoint string. */
    clients = new Map();
    constructor(config) {
        this.config = {
            defaultRetries: 2,
            ...config,
        };
    }
    /**
     * Build a {@link SeedClient} for `endpoint` (single URL or multi-peer
     * array) with an optional pairing token. The client is cached by its
     * first endpoint so subsequent calls with the same key return the same
     * instance.
     */
    async createClient(endpoint, pairingToken) {
        const key = Array.isArray(endpoint) ? endpoint[0] : endpoint;
        const existing = this.clients.get(key);
        if (existing)
            return existing;
        const options = {
            endpoints: endpoint,
            auth: pairingToken ? { pairingToken } : undefined,
            tls: {
                insecure: this.config.defaultTls?.insecure ?? true,
                ca: this.config.defaultTls?.ca,
            },
            timeouts: this.config.defaultTimeouts ?? {
                connect: 5_000,
                read: 10_000,
                total: 30_000,
            },
            retries: this.config.defaultRetries,
            healthInterval: this.config.healthInterval,
        };
        const client = new SeedClient(options);
        this.clients.set(key, client);
        return client;
    }
    /** Retrieve a previously created client by its primary endpoint. */
    getClient(endpoint) {
        return this.clients.get(endpoint);
    }
    /** Close every managed client and clear the internal map. */
    async closeAll() {
        const closing = [];
        for (const client of this.clients.values()) {
            closing.push(client.close());
        }
        await Promise.all(closing);
        this.clients.clear();
    }
}
//# sourceMappingURL=seed-client-factory.js.map