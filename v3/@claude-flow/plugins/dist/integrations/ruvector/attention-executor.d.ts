/**
 * RuVector PostgreSQL Bridge - Attention Executor and Factory
 *
 * Provides execution layer and factory for attention mechanisms.
 *
 * @module @claude-flow/plugins/integrations/ruvector/attention-executor
 */
import type { AttentionMechanism, AttentionConfig, AttentionInput, AttentionStats } from './types.js';
import { AttentionRegistry, type IAttentionMechanism, type AttentionCategory } from './attention.js';
/**
 * Options for attention execution.
 */
export interface ExecutionOptions {
    /** Whether to generate SQL only (dry run) */
    dryRun?: boolean;
    /** Whether to collect statistics */
    collectStats?: boolean;
    /** Timeout in milliseconds */
    timeoutMs?: number;
    /** Whether to cache results */
    cacheResults?: boolean;
    /** Cache key prefix */
    cacheKeyPrefix?: string;
}
/**
 * Result from attention execution.
 */
export interface ExecutionResult {
    /** Output vectors */
    output: number[][];
    /** Attention weights (if requested) */
    attentionWeights?: number[][][][];
    /** Generated SQL query */
    sql?: string;
    /** Execution statistics */
    stats?: AttentionStats;
}
/**
 * Executes attention operations via PostgreSQL RuVector functions.
 */
export declare class AttentionExecutor {
    private registry;
    private defaultOptions;
    private queryExecutor;
    constructor(registry?: AttentionRegistry, options?: ExecutionOptions);
    /**
     * Set the query executor for database operations.
     */
    setQueryExecutor(executor: (sql: string) => Promise<unknown>): void;
    /**
     * Execute attention operation.
     */
    execute(mechanism: AttentionMechanism, input: AttentionInput, options?: ExecutionOptions): Promise<ExecutionResult>;
    /**
     * Execute batch of attention operations.
     */
    executeBatch(mechanism: AttentionMechanism, inputs: AttentionInput[], options?: ExecutionOptions): Promise<ExecutionResult[]>;
    /**
     * Execute with multiple mechanisms and combine results.
     */
    executeMultiple(mechanisms: AttentionMechanism[], input: AttentionInput, combineMethod?: 'average' | 'concat' | 'weighted', weights?: number[], options?: ExecutionOptions): Promise<ExecutionResult>;
    /**
     * Generate SQL without execution.
     */
    generateSQL(mechanism: AttentionMechanism, input: AttentionInput): string;
    /**
     * Generate batch SQL.
     */
    generateBatchSQL(mechanism: AttentionMechanism, inputs: AttentionInput[]): string;
    private executeSQL;
    private parseResult;
    private createStats;
}
/**
 * Factory for creating configured attention instances.
 */
export declare class AttentionFactory {
    private registry;
    private defaults;
    constructor(registry?: AttentionRegistry, defaults?: Partial<AttentionConfig>);
    /**
     * Create an attention mechanism instance.
     */
    create(type: AttentionMechanism, config?: Partial<AttentionConfig>): IAttentionMechanism;
    /**
     * Create multiple attention mechanisms.
     */
    createMultiple(types: AttentionMechanism[], configs?: Partial<AttentionConfig>[]): Map<AttentionMechanism, IAttentionMechanism>;
    /**
     * Create attention mechanisms by category.
     */
    createByCategory(category: AttentionCategory, config?: Partial<AttentionConfig>): Map<AttentionMechanism, IAttentionMechanism>;
    /**
     * Create an attention stack (multiple mechanisms in sequence).
     */
    createStack(types: AttentionMechanism[], config?: Partial<AttentionConfig>): AttentionStack;
    /**
     * Create optimal attention for given constraints.
     */
    createOptimal(constraints: {
        maxSeqLen: number;
        maxMemoryMB?: number;
        preferSpeed?: boolean;
        preferAccuracy?: boolean;
    }): IAttentionMechanism;
    /**
     * Get available mechanisms.
     */
    getAvailable(): AttentionMechanism[];
    /**
     * Get mechanism metadata.
     */
    getMechanismInfo(type: AttentionMechanism): {
        name: string;
        description: string;
        category: AttentionCategory;
    };
    /**
     * Set default configuration.
     */
    setDefaults(config: Partial<AttentionConfig>): void;
}
/**
 * Stack of attention mechanisms applied in sequence.
 */
export declare class AttentionStack {
    private mechanisms;
    constructor(mechanisms: IAttentionMechanism[]);
    /**
     * Compute attention through the stack.
     */
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    /**
     * Compute batch through the stack.
     */
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    /**
     * Get the mechanisms in the stack.
     */
    getMechanisms(): IAttentionMechanism[];
    /**
     * Add a mechanism to the stack.
     */
    push(mechanism: IAttentionMechanism): void;
    /**
     * Remove the last mechanism.
     */
    pop(): IAttentionMechanism | undefined;
}
/**
 * Create a registry with all 39 attention mechanisms.
 */
export declare function createDefaultRegistry(): AttentionRegistry;
/**
 * Builds optimized SQL queries for attention operations.
 */
export declare class AttentionSQLBuilder {
    private schema;
    constructor(schema?: string);
    /**
     * Build a complete attention query with setup and execution.
     */
    buildComplete(mechanism: AttentionMechanism, tableName: string, queryColumn: string, keyColumn: string, valueColumn: string, options?: {
        numHeads?: number;
        scale?: number;
        causal?: boolean;
        limit?: number;
    }): string;
    /**
     * Build batch attention query.
     */
    buildBatch(mechanism: AttentionMechanism, queries: string, keys: string, values: string, options?: {
        numHeads?: number;
        scale?: number;
    }): string;
    /**
     * Build attention with retrieved context.
     */
    buildWithRetrieval(mechanism: AttentionMechanism, queryVector: string, tableName: string, vectorColumn: string, k?: number): string;
    private mapMechanismToFunction;
}
export { AttentionRegistry, type IAttentionMechanism, type AttentionOptions, type AttentionCategory, } from './attention.js';
export { MultiHeadAttention, SelfAttention, CrossAttention, CausalAttention, BidirectionalAttention, LocalAttention, GlobalAttention, FlashAttention, FlashAttentionV2, MemoryEfficientAttention, ChunkAttention, SlidingWindowAttention, DilatedAttention, } from './attention.js';
export { SparseAttention, BlockSparseAttention, LinearAttention, PerformerAttention, LinformerAttention, ReformerAttention, RelativePositionAttention, RotaryPositionAttention, ALiBiAttention, AxialAttention, } from './attention-mechanisms.js';
export { GraphAttention, HyperbolicAttention, SphericalAttention, ToroidalAttention, TemporalAttention, RecurrentAttention, StateSpaceAttention, CrossModalAttention, PerceiverAttention, FlamingoAttention, RetrievalAttention, KNNAttention, MemoryAugmentedAttention, SynthesizerAttention, RoutingAttention, MixtureOfExpertsAttention, } from './attention-advanced.js';
//# sourceMappingURL=attention-executor.d.ts.map