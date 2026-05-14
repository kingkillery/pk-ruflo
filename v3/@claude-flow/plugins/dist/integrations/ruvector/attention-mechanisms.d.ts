/**
 * RuVector PostgreSQL Bridge - Additional Attention Mechanisms
 *
 * Part 2: Sparse, Linear, Positional, Graph, Temporal, Multimodal, and Retrieval attention.
 *
 * @module @claude-flow/plugins/integrations/ruvector/attention-mechanisms
 */
import type { AttentionMechanism, AttentionInput } from './types.js';
import { BaseAttentionMechanism, type AttentionCategory } from './attention.js';
/**
 * Sparse Attention (BigBird/Longformer style).
 */
export declare class SparseAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Sparse Attention";
    readonly description = "Sparse attention with local, global, and random components";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Block Sparse Attention.
 */
export declare class BlockSparseAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Block Sparse Attention";
    readonly description = "Block-sparse attention with predefined block patterns";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Linear Attention - O(N) complexity.
 */
export declare class LinearAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Linear Attention";
    readonly description = "Linear complexity attention using kernel feature maps";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private applyFeatureMap;
}
/**
 * Performer Attention (FAVOR+).
 */
export declare class PerformerAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Performer Attention";
    readonly description = "FAVOR+ mechanism using random feature approximation";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private generateRandomFeatures;
    private randomFeatureMap;
}
/**
 * Linformer Attention (low-rank projection).
 */
export declare class LinformerAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Linformer Attention";
    readonly description = "Low-rank projected attention for linear complexity";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private generateProjectionMatrix;
    private projectSequence;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Reformer Attention (LSH-based).
 */
export declare class ReformerAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Reformer Attention";
    readonly description = "Locality-sensitive hashing attention for efficiency";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private lshHash;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Relative Position Attention (T5, XLNet style).
 */
export declare class RelativePositionAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Relative Position Attention";
    readonly description = "Attention with relative position biases";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private getRelativePositionBias;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Rotary Position Embedding (RoPE) Attention.
 */
export declare class RotaryPositionAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Rotary Position Attention";
    readonly description = "RoPE-based attention with rotary position embeddings";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private applyRoPE;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * ALiBi (Attention with Linear Biases).
 */
export declare class ALiBiAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "ALiBi Attention";
    readonly description = "Attention with linear position biases for extrapolation";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private getALiBiSlope;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Axial Attention (2D decomposition).
 */
export declare class AxialAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Axial Attention";
    readonly description = "2D decomposed attention for images and structured data";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
//# sourceMappingURL=attention-mechanisms.d.ts.map