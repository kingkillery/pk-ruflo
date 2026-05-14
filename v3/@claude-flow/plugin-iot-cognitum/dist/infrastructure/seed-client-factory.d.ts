import { SeedClient } from '@cognitum-one/sdk/seed';
export interface SeedClientFactoryConfig {
    /** TLS defaults applied to every client unless overridden per-call. */
    defaultTls?: {
        insecure?: boolean;
        ca?: string;
    };
    /** Timeout defaults (ms). */
    defaultTimeouts?: {
        connect?: number;
        read?: number;
        total?: number;
    };
    /** Max retry attempts beyond the first. Default 2. */
    defaultRetries?: number;
    /** Active health-probe interval (ms). Disabled when undefined. */
    healthInterval?: number;
}
/**
 * Creates and manages {@link SeedClient} instances. This is the ONLY file
 * that imports from `@cognitum-one/sdk/seed` directly — all other layers
 * receive a `SeedClient` via dependency injection.
 */
export declare class SeedClientFactory {
    private readonly config;
    /** Keyed by the first endpoint string. */
    private readonly clients;
    constructor(config?: SeedClientFactoryConfig);
    /**
     * Build a {@link SeedClient} for `endpoint` (single URL or multi-peer
     * array) with an optional pairing token. The client is cached by its
     * first endpoint so subsequent calls with the same key return the same
     * instance.
     */
    createClient(endpoint: string | string[], pairingToken?: string): Promise<SeedClient>;
    /** Retrieve a previously created client by its primary endpoint. */
    getClient(endpoint: string): SeedClient | undefined;
    /** Close every managed client and clear the internal map. */
    closeAll(): Promise<void>;
}
//# sourceMappingURL=seed-client-factory.d.ts.map