/**
 * RuVector PostgreSQL Bridge - Streaming and Transaction Support
 *
 * Provides streaming capabilities for large result sets and batch operations,
 * enhanced transaction handling with savepoints and isolation levels,
 * and efficient batch processing with backpressure handling.
 *
 * @module @claude-flow/plugins/integrations/ruvector/streaming
 * @version 1.0.0
 */
import { EventEmitter } from 'events';
import type { VectorSearchOptions, VectorSearchResult, VectorInsertOptions, VectorUpdateOptions, BatchResult, QueryResult } from './types.js';
/**
 * PostgreSQL PoolClient interface (from pg package).
 */
export interface PoolClient {
    query<T = unknown>(text: string, values?: unknown[]): Promise<PgQueryResult<T>>;
    release(err?: Error): void;
}
/**
 * PostgreSQL query result interface.
 */
interface PgQueryResult<T> {
    rows: T[];
    rowCount: number | null;
    command: string;
    fields?: Array<{
        name: string;
        dataTypeID: number;
    }>;
}
/**
 * Pool interface for connection management.
 */
interface Pool {
    connect(): Promise<PoolClient>;
    query<T = unknown>(text: string, values?: unknown[]): Promise<PgQueryResult<T>>;
    end(): Promise<void>;
    on(event: string, callback: (...args: unknown[]) => void): this;
    totalCount: number;
    idleCount: number;
    waitingCount: number;
}
/**
 * Extended search options for streaming operations.
 */
export interface StreamSearchOptions extends VectorSearchOptions {
    /** Number of results per batch (default: 1000) */
    batchSize?: number;
    /** Cursor name for server-side cursor */
    cursorName?: string;
    /** Query timeout in milliseconds */
    timeout?: number;
    /** Whether to use a server-side cursor */
    useServerCursor?: boolean;
    /** Fetch direction for cursor */
    fetchDirection?: 'forward' | 'backward';
}
/**
 * Insert result for streaming operations.
 */
export interface InsertResult {
    /** ID of the inserted vector */
    id: string | number;
    /** Whether the insert was successful */
    success: boolean;
    /** Error message if insert failed */
    error?: string;
    /** Batch index */
    batchIndex: number;
    /** Item index within batch */
    itemIndex: number;
}
/**
 * Vector entry for streaming inserts.
 */
export interface VectorEntry {
    /** Optional ID (auto-generated if not provided) */
    id?: string | number;
    /** Vector data */
    vector: number[] | Float32Array;
    /** Optional metadata */
    metadata?: Record<string, unknown>;
}
/**
 * Transaction isolation levels.
 */
export type IsolationLevel = 'read_committed' | 'repeatable_read' | 'serializable';
/**
 * Batch processing options.
 */
export interface BatchOptions {
    /** Batch size for processing */
    batchSize?: number;
    /** Maximum concurrent batches */
    concurrency?: number;
    /** Retry failed operations */
    retryOnFailure?: boolean;
    /** Maximum retry attempts */
    maxRetries?: number;
    /** Enable transaction mode */
    useTransaction?: boolean;
}
/**
 * Pool events interface.
 */
export interface PoolEvents {
    'pool:connect': (client: PoolClient) => void;
    'pool:acquire': (client: PoolClient) => void;
    'pool:release': (client: PoolClient) => void;
    'pool:remove': (client: PoolClient) => void;
    'pool:error': (error: Error, client?: PoolClient) => void;
}
/**
 * Streaming support for RuVector operations.
 *
 * Provides async generators for streaming large result sets and batch inserts
 * with backpressure handling.
 *
 * @example
 * ```typescript
 * const stream = new RuVectorStream(pool, config);
 *
 * // Stream search results
 * for await (const result of stream.streamSearch({ query: vector, k: 10000 })) {
 *   console.log(result);
 * }
 *
 * // Stream inserts
 * async function* vectorGenerator() {
 *   for (let i = 0; i < 100000; i++) {
 *     yield { vector: generateVector(), metadata: { index: i } };
 *   }
 * }
 *
 * for await (const result of stream.streamInsert(vectorGenerator())) {
 *   console.log(`Inserted: ${result.id}`);
 * }
 * ```
 */
export declare class RuVectorStream extends EventEmitter {
    private readonly pool;
    private readonly schema?;
    private readonly defaultTableName;
    private readonly state;
    private activeClient;
    private activeCursors;
    constructor(pool: Pool, options?: {
        schema?: string;
        defaultTableName?: string;
        highWaterMark?: number;
    });
    /**
     * Stream large result sets using server-side cursors.
     *
     * @param options - Search options with streaming configuration
     * @yields {VectorSearchResult} Individual search results
     */
    streamSearch(options: StreamSearchOptions): AsyncGenerator<VectorSearchResult, void, undefined>;
    /**
     * Stream results using a server-side cursor.
     */
    private streamWithCursor;
    /**
     * Stream results using OFFSET/LIMIT pagination.
     */
    private streamWithPagination;
    /**
     * Build the search query SQL.
     */
    private buildSearchQuery;
    /**
     * Transform a database row into a VectorSearchResult.
     */
    private transformSearchResult;
    /**
     * Stream batch inserts for large datasets.
     *
     * @param vectors - Async iterable of vector entries
     * @param options - Insert configuration options
     * @yields {InsertResult} Individual insert results
     */
    streamInsert(vectors: AsyncIterable<VectorEntry>, options?: {
        tableName?: string;
        vectorColumn?: string;
        batchSize?: number;
        upsert?: boolean;
        conflictColumns?: string[];
    }): AsyncGenerator<InsertResult, void, undefined>;
    /**
     * Insert a batch of vectors.
     */
    private insertBatch;
    /**
     * Pause the stream (backpressure).
     */
    pause(): void;
    /**
     * Resume the stream.
     */
    resume(): void;
    /**
     * Check if stream is paused.
     */
    isPaused(): boolean;
    /**
     * Wait if the stream is paused.
     */
    private waitIfPaused;
    /**
     * Abort all active operations.
     */
    abort(): Promise<void>;
    /**
     * Format vector for SQL.
     */
    private formatVector;
    /**
     * Parse vector from SQL result.
     */
    private parseVector;
    /**
     * Escape SQL identifier.
     */
    private escapeIdentifier;
}
/**
 * Enhanced transaction support for RuVector operations.
 *
 * Provides transaction management with:
 * - Isolation levels (read_committed, repeatable_read, serializable)
 * - Savepoints for partial rollback
 * - Vector operations within transaction context
 *
 * @example
 * ```typescript
 * const tx = new RuVectorTransaction(client);
 * await tx.begin('serializable');
 *
 * try {
 *   await tx.savepoint('before_insert');
 *   await tx.insert({ tableName: 'vectors', vectors: [...] });
 *
 *   const results = await tx.search({ query: vector, k: 10 });
 *
 *   if (results.length === 0) {
 *     await tx.rollbackToSavepoint('before_insert');
 *   }
 *
 *   await tx.commit();
 * } catch (error) {
 *   await tx.rollback();
 *   throw error;
 * }
 * ```
 */
export declare class RuVectorTransaction extends EventEmitter {
    private readonly client;
    private readonly schema?;
    private readonly defaultTableName;
    private transactionId;
    private isActive;
    private savepoints;
    private queryCount;
    private startTime;
    constructor(client: PoolClient, options?: {
        schema?: string;
        defaultTableName?: string;
    });
    /**
     * Begin a transaction with optional isolation level.
     *
     * @param isolation - Transaction isolation level
     */
    begin(isolation?: IsolationLevel): Promise<void>;
    /**
     * Create a savepoint within the transaction.
     *
     * @param name - Savepoint name
     */
    savepoint(name: string): Promise<void>;
    /**
     * Rollback to a savepoint.
     *
     * @param name - Savepoint name
     */
    rollbackToSavepoint(name: string): Promise<void>;
    /**
     * Release a savepoint.
     *
     * @param name - Savepoint name
     */
    releaseSavepoint(name: string): Promise<void>;
    /**
     * Commit the transaction.
     */
    commit(): Promise<void>;
    /**
     * Rollback the transaction.
     */
    rollback(): Promise<void>;
    /**
     * Perform vector search within the transaction.
     */
    search(options: VectorSearchOptions): Promise<VectorSearchResult[]>;
    /**
     * Insert vectors within the transaction.
     */
    insert(options: VectorInsertOptions): Promise<BatchResult<string>>;
    /**
     * Update a vector within the transaction.
     */
    update(options: VectorUpdateOptions): Promise<boolean>;
    /**
     * Delete vectors within the transaction.
     *
     * @param ids - IDs to delete
     * @param tableName - Table name (optional)
     * @returns Number of deleted rows
     */
    delete(ids: (string | number)[], tableName?: string): Promise<number>;
    /**
     * Execute a raw query within the transaction.
     */
    query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<QueryResult<T>>;
    /**
     * Get transaction status.
     */
    getStatus(): {
        transactionId: string | null;
        isActive: boolean;
        savepoints: string[];
        queryCount: number;
        durationMs: number;
    };
    /**
     * Ensure transaction is active.
     */
    private ensureActive;
    /**
     * Build search query SQL.
     */
    private buildSearchQuery;
    /**
     * Cleanup transaction state.
     */
    private cleanup;
    /**
     * Format vector for SQL.
     */
    private formatVector;
    /**
     * Parse vector from SQL result.
     */
    private parseVector;
    /**
     * Escape SQL identifier.
     */
    private escapeIdentifier;
}
/**
 * Batch processor for large dataset operations.
 *
 * Provides efficient processing of large datasets with configurable
 * batch sizes, concurrency, and error handling.
 *
 * @example
 * ```typescript
 * const processor = new BatchProcessor(bridge, { batchSize: 500, concurrency: 4 });
 *
 * async function* loadData() {
 *   for (const item of massiveDataset) {
 *     yield item;
 *   }
 * }
 *
 * for await (const result of processor.processBatch(loadData(), async (batch) => {
 *   return batch.map(item => processItem(item));
 * })) {
 *   console.log(result);
 * }
 * ```
 */
export declare class BatchProcessor extends EventEmitter {
    private readonly pool;
    private readonly options;
    private readonly schema?;
    constructor(pool: Pool, options?: BatchOptions & {
        schema?: string;
    });
    /**
     * Process items in batches with custom processor function.
     *
     * @param items - Async iterable of items to process
     * @param processor - Batch processing function
     * @param options - Processing options
     * @yields Processed results
     */
    processBatch<T, R>(items: AsyncIterable<T>, processor: (batch: T[]) => Promise<R[]>, options?: {
        batchSize?: number;
        concurrency?: number;
        onBatchComplete?: (batchIndex: number, results: R[]) => void;
    }): AsyncGenerator<R, void, undefined>;
    /**
     * Perform parallel search across multiple queries.
     *
     * @param queries - Array of query vectors
     * @param options - Search options
     * @returns Array of search results for each query
     */
    parallelSearch(queries: number[][], options: Omit<VectorSearchOptions, 'query'>): Promise<VectorSearchResult[][]>;
    /**
     * Process a single batch with retry support.
     */
    private processSingleBatch;
    /**
     * Execute a single search query.
     */
    private executeSingleSearch;
    /**
     * Build search query SQL.
     */
    private buildSearchQuery;
    /**
     * Format vector for SQL.
     */
    private formatVector;
    /**
     * Sleep utility.
     */
    private sleep;
}
/**
 * Event emitter for connection pool lifecycle events.
 *
 * Provides typed event handling for pool operations.
 *
 * @example
 * ```typescript
 * const poolEvents = new PoolEventEmitter(pool);
 *
 * poolEvents.on('pool:connect', (client) => {
 *   console.log('Client connected');
 * });
 *
 * poolEvents.on('pool:error', (error, client) => {
 *   console.error('Pool error:', error);
 * });
 * ```
 */
export declare class PoolEventEmitter extends EventEmitter {
    private readonly pool;
    constructor(pool: Pool);
    /**
     * Add typed event listener.
     */
    on<K extends keyof PoolEvents>(event: K, listener: PoolEvents[K]): this;
    /**
     * Add one-time typed event listener.
     */
    once<K extends keyof PoolEvents>(event: K, listener: PoolEvents[K]): this;
    /**
     * Remove typed event listener.
     */
    off<K extends keyof PoolEvents>(event: K, listener: PoolEvents[K]): this;
    /**
     * Emit typed event.
     */
    emit<K extends keyof PoolEvents>(event: K, ...args: Parameters<PoolEvents[K]>): boolean;
    /**
     * Get current pool statistics.
     */
    getStats(): {
        totalCount: number;
        idleCount: number;
        waitingCount: number;
    };
    /**
     * Setup pool event listeners.
     */
    private setupListeners;
}
/**
 * Create a new RuVectorStream instance.
 */
export declare function createRuVectorStream(pool: Pool, options?: {
    schema?: string;
    defaultTableName?: string;
    highWaterMark?: number;
}): RuVectorStream;
/**
 * Create a new RuVectorTransaction instance.
 */
export declare function createRuVectorTransaction(client: PoolClient, options?: {
    schema?: string;
    defaultTableName?: string;
}): RuVectorTransaction;
/**
 * Create a new BatchProcessor instance.
 */
export declare function createBatchProcessor(pool: Pool, options?: BatchOptions & {
    schema?: string;
}): BatchProcessor;
/**
 * Create a new PoolEventEmitter instance.
 */
export declare function createPoolEventEmitter(pool: Pool): PoolEventEmitter;
declare const _default: {
    RuVectorStream: typeof RuVectorStream;
    RuVectorTransaction: typeof RuVectorTransaction;
    BatchProcessor: typeof BatchProcessor;
    PoolEventEmitter: typeof PoolEventEmitter;
    createRuVectorStream: typeof createRuVectorStream;
    createRuVectorTransaction: typeof createRuVectorTransaction;
    createBatchProcessor: typeof createBatchProcessor;
    createPoolEventEmitter: typeof createPoolEventEmitter;
};
export default _default;
//# sourceMappingURL=streaming.d.ts.map