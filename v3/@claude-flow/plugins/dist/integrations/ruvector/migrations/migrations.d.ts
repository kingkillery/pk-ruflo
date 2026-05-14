/**
 * RuVector PostgreSQL Bridge - Migration Manager
 *
 * Handles database migrations for the RuVector PostgreSQL integration.
 * Supports up/down migrations, rollback, and migration tracking.
 *
 * @module @claude-flow/plugins/integrations/ruvector/migrations
 * @version 1.0.0
 */
/**
 * Migration file metadata
 */
export interface MigrationFile {
    /** Migration number (e.g., 001, 002) */
    readonly number: number;
    /** Migration name (e.g., 'create_extension') */
    readonly name: string;
    /** Full filename */
    readonly filename: string;
    /** SQL content for up migration */
    readonly upSql: string;
    /** SQL content for down migration (extracted from comments) */
    readonly downSql: string | null;
    /** MD5 checksum of the file */
    readonly checksum: string;
}
/**
 * Applied migration record from database
 */
export interface AppliedMigration {
    readonly id: number;
    readonly name: string;
    readonly appliedAt: Date;
    readonly checksum: string | null;
    readonly executionTimeMs: number | null;
    readonly rolledBackAt: Date | null;
}
/**
 * Migration result
 */
export interface MigrationResult {
    readonly success: boolean;
    readonly migration: string;
    readonly direction: 'up' | 'down';
    readonly executionTimeMs: number;
    readonly error?: string;
}
/**
 * Database client interface (minimal subset needed for migrations)
 */
export interface DatabaseClient {
    query<T = unknown>(sql: string, params?: unknown[]): Promise<{
        rows: T[];
    }>;
    connect?(): Promise<void>;
    end?(): Promise<void>;
}
/**
 * Migration manager options
 */
export interface MigrationManagerOptions {
    /** Directory containing migration files */
    readonly migrationsDir?: string;
    /** Schema name for migrations table */
    readonly schema?: string;
    /** Table name for tracking migrations */
    readonly tableName?: string;
    /** Enable verbose logging */
    readonly verbose?: boolean;
    /** Custom logger */
    readonly logger?: Logger;
}
/**
 * Logger interface
 */
export interface Logger {
    info(message: string, ...args: unknown[]): void;
    warn(message: string, ...args: unknown[]): void;
    error(message: string, ...args: unknown[]): void;
    debug(message: string, ...args: unknown[]): void;
}
/**
 * Manages database migrations for RuVector PostgreSQL Bridge
 */
export declare class MigrationManager {
    private readonly client;
    private readonly migrationsDir;
    private readonly schema;
    private readonly tableName;
    private readonly verbose;
    private readonly logger;
    constructor(client: DatabaseClient, options?: MigrationManagerOptions);
    /**
     * Initialize the migrations tracking table
     */
    initialize(): Promise<void>;
    /**
     * Load all migration files from the migrations directory
     */
    loadMigrations(): Promise<MigrationFile[]>;
    /**
     * Get list of applied migrations from database
     */
    getAppliedMigrations(): Promise<AppliedMigration[]>;
    /**
     * Get pending migrations (not yet applied)
     */
    getPendingMigrations(): Promise<MigrationFile[]>;
    /**
     * Run a single migration (up)
     */
    runMigration(migration: MigrationFile): Promise<MigrationResult>;
    /**
     * Rollback a single migration (down)
     */
    rollbackMigration(migration: MigrationFile): Promise<MigrationResult>;
    /**
     * Run all pending migrations
     */
    up(): Promise<MigrationResult[]>;
    /**
     * Rollback the last N migrations
     */
    down(count?: number): Promise<MigrationResult[]>;
    /**
     * Rollback all migrations
     */
    reset(): Promise<MigrationResult[]>;
    /**
     * Get migration status
     */
    status(): Promise<{
        applied: AppliedMigration[];
        pending: MigrationFile[];
        total: number;
    }>;
    /**
     * Verify migration checksums
     */
    verify(): Promise<{
        valid: boolean;
        mismatches: Array<{
            name: string;
            expected: string;
            actual: string;
        }>;
    }>;
    /**
     * Force re-run a specific migration
     */
    rerun(migrationName: string): Promise<MigrationResult>;
    private log;
}
/**
 * Run migrations from command line
 */
export declare function runMigrationsFromCLI(client: DatabaseClient, command: 'up' | 'down' | 'reset' | 'status' | 'verify', options?: MigrationManagerOptions & {
    count?: number;
}): Promise<void>;
/**
 * Create a new MigrationManager instance
 */
export declare function createMigrationManager(client: DatabaseClient, options?: MigrationManagerOptions): MigrationManager;
export default MigrationManager;
//# sourceMappingURL=migrations.d.ts.map