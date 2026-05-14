/**
 * RuVector PostgreSQL Bridge - Attention Mechanisms Module
 *
 * Comprehensive implementation of all 39 attention mechanisms for the
 * RuVector PostgreSQL vector database integration.
 *
 * @module @claude-flow/plugins/integrations/ruvector/attention
 * @version 1.0.0
 */
import type { AttentionMechanism, AttentionConfig, AttentionInput, AttentionParams } from './types.js';
/**
 * Options for configuring attention computation.
 */
export interface AttentionOptions {
    /** Number of attention heads */
    numHeads?: number;
    /** Dimension per head */
    headDim?: number;
    /** Dropout rate */
    dropout?: number;
    /** Whether to use causal masking */
    causal?: boolean;
    /** Scale factor for attention scores */
    scale?: number;
    /** Maximum sequence length */
    maxSeqLen?: number;
    /** Mechanism-specific parameters */
    params?: AttentionParams;
}
/**
 * Interface for attention mechanism implementations.
 */
export interface IAttentionMechanism {
    /** Attention mechanism type */
    readonly type: AttentionMechanism;
    /** Human-readable name */
    readonly name: string;
    /** Description of the mechanism */
    readonly description: string;
    /** Category of the mechanism */
    readonly category: AttentionCategory;
    /**
     * Compute attention output from query, keys, and values.
     */
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    /**
     * Compute batched attention.
     */
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    /**
     * Configure the attention mechanism with options.
     */
    configure(options: AttentionOptions): void;
    /**
     * Generate SQL query for PostgreSQL execution.
     */
    toSQL(input: AttentionInput): string;
    /**
     * Get current configuration.
     */
    getConfig(): AttentionConfig;
}
/**
 * Categories of attention mechanisms.
 */
export type AttentionCategory = 'core' | 'efficient' | 'positional' | 'sparse' | 'linear' | 'graph' | 'temporal' | 'multimodal' | 'retrieval';
/**
 * Registry for managing attention mechanism implementations.
 */
export declare class AttentionRegistry {
    private mechanisms;
    private categoryIndex;
    constructor();
    /**
     * Register an attention mechanism implementation.
     */
    register(impl: IAttentionMechanism): void;
    /**
     * Get an attention mechanism by type.
     */
    get(type: AttentionMechanism): IAttentionMechanism;
    /**
     * Check if a mechanism is registered.
     */
    has(type: AttentionMechanism): boolean;
    /**
     * List all registered attention mechanisms.
     */
    listAvailable(): AttentionMechanism[];
    /**
     * List mechanisms by category.
     */
    listByCategory(category: AttentionCategory): AttentionMechanism[];
    /**
     * Get all mechanisms with metadata.
     */
    getAllWithMetadata(): Array<{
        type: AttentionMechanism;
        name: string;
        description: string;
        category: AttentionCategory;
    }>;
    /**
     * Unregister a mechanism.
     */
    unregister(type: AttentionMechanism): boolean;
    /**
     * Clear all registered mechanisms.
     */
    clear(): void;
}
/**
 * Base class for attention mechanism implementations.
 */
export declare abstract class BaseAttentionMechanism implements IAttentionMechanism {
    abstract readonly type: AttentionMechanism;
    abstract readonly name: string;
    abstract readonly description: string;
    abstract readonly category: AttentionCategory;
    protected config: AttentionConfig;
    constructor(config?: Partial<AttentionConfig>);
    configure(options: AttentionOptions): void;
    getConfig(): AttentionConfig;
    abstract compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    abstract computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    abstract toSQL(input: AttentionInput): string;
    /**
     * Compute attention scale factor.
     */
    protected getScale(): number;
    /**
     * Format vector for SQL.
     */
    protected formatVector(v: number[] | Float32Array): string;
    /**
     * Format matrix for SQL.
     */
    protected formatMatrix(m: number[][] | Float32Array[]): string;
}
/**
 * Multi-Head Attention (Transformer standard).
 */
export declare class MultiHeadAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Multi-Head Attention";
    readonly description = "Standard Transformer multi-head attention with parallel attention heads";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Self-Attention mechanism.
 */
export declare class SelfAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Self-Attention";
    readonly description = "Self-attention where queries, keys, and values come from the same sequence";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Cross-Attention mechanism.
 */
export declare class CrossAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Cross-Attention";
    readonly description = "Cross-attention between two different sequences (encoder-decoder)";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Causal (Masked) Attention for autoregressive models.
 */
export declare class CausalAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Causal Attention";
    readonly description = "Causal/masked attention for autoregressive generation (GPT-style)";
    readonly category: AttentionCategory;
    constructor(config?: Partial<AttentionConfig>);
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Bidirectional Attention (BERT-style).
 */
export declare class BidirectionalAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Bidirectional Attention";
    readonly description = "Bidirectional attention attending to all tokens (BERT-style)";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Local Attention with sliding window.
 */
export declare class LocalAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Local Attention";
    readonly description = "Local attention with fixed window size around each position";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Global Attention with special global tokens.
 */
export declare class GlobalAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Global Attention";
    readonly description = "Global attention tokens that attend to and are attended by all positions";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Flash Attention - memory efficient O(N) attention.
 */
export declare class FlashAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Flash Attention";
    readonly description = "Memory-efficient attention using tiling and recomputation";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
}
/**
 * Flash Attention V2 - improved memory efficiency.
 */
export declare class FlashAttentionV2 extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Flash Attention V2";
    readonly description = "Improved Flash Attention with better parallelism and reduced memory";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
}
/**
 * Memory Efficient Attention.
 */
export declare class MemoryEfficientAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Memory Efficient Attention";
    readonly description = "Attention optimized for reduced memory footprint";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Chunk Attention - process in chunks.
 */
export declare class ChunkAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Chunk Attention";
    readonly description = "Chunked attention processing for very long sequences";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Sliding Window Attention.
 */
export declare class SlidingWindowAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Sliding Window Attention";
    readonly description = "Attention with a sliding window for each position";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Dilated Attention with strided access.
 */
export declare class DilatedAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Dilated Attention";
    readonly description = "Dilated/strided attention for capturing long-range dependencies";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
//# sourceMappingURL=attention.d.ts.map