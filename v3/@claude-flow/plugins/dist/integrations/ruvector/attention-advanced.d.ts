/**
 * RuVector PostgreSQL Bridge - Advanced Attention Mechanisms
 *
 * Part 3: Graph, Temporal, Multimodal, Retrieval, and Specialized attention.
 *
 * @module @claude-flow/plugins/integrations/ruvector/attention-advanced
 */
import type { AttentionMechanism, AttentionInput } from './types.js';
import { BaseAttentionMechanism, type AttentionCategory } from './attention.js';
/**
 * Graph Attention (GAT-style).
 */
export declare class GraphAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Graph Attention";
    readonly description = "Graph attention network for structured data";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private softmax;
    private weightedSum;
}
/**
 * Hyperbolic Attention for hierarchical structures.
 */
export declare class HyperbolicAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Hyperbolic Attention";
    readonly description = "Attention in hyperbolic space for hierarchical data";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private poincareDistance;
    private softmax;
    private weightedSum;
}
/**
 * Spherical Attention.
 */
export declare class SphericalAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Spherical Attention";
    readonly description = "Attention on the unit sphere using geodesic distances";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private normalize;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Toroidal Attention for periodic data.
 */
export declare class ToroidalAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Toroidal Attention";
    readonly description = "Attention on torus manifold for periodic structures";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private toroidalDistance;
    private softmax;
    private weightedSum;
}
/**
 * Temporal Attention for time-series data.
 */
export declare class TemporalAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Temporal Attention";
    readonly description = "Time-aware attention with temporal decay";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Recurrent Attention (LSTM-style gating).
 */
export declare class RecurrentAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Recurrent Attention";
    readonly description = "LSTM-style gated attention for sequential processing";
    readonly category: AttentionCategory;
    private hiddenState;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private sigmoid;
    private weightedSum;
}
/**
 * State Space Model Attention (S4/Mamba-style).
 */
export declare class StateSpaceAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "State Space Attention";
    readonly description = "State space model attention for efficient sequence modeling";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
}
/**
 * Cross-Modal Attention.
 */
export declare class CrossModalAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Cross-Modal Attention";
    readonly description = "Attention across different modalities (text, image, audio)";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Perceiver IO Attention.
 */
export declare class PerceiverAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Perceiver Attention";
    readonly description = "Perceiver IO style attention with latent array";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Flamingo-style Attention.
 */
export declare class FlamingoAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Flamingo Attention";
    readonly description = "Flamingo-style gated cross-attention for vision-language";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Retrieval-Augmented Attention.
 */
export declare class RetrievalAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Retrieval Attention";
    readonly description = "Attention augmented with retrieved documents";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * k-NN Augmented Attention.
 */
export declare class KNNAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "k-NN Attention";
    readonly description = "k-nearest neighbor augmented attention";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
}
/**
 * Memory-Augmented Attention.
 */
export declare class MemoryAugmentedAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Memory-Augmented Attention";
    readonly description = "Attention with external memory bank";
    readonly category: AttentionCategory;
    private memoryBank;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    /**
     * Add vectors to memory bank.
     */
    addToMemory(vectors: number[][]): void;
    /**
     * Clear memory bank.
     */
    clearMemory(): void;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Synthesizer Attention (learned patterns).
 */
export declare class SynthesizerAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Synthesizer Attention";
    readonly description = "Attention with learned synthetic patterns";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private softmax;
    private weightedSum;
}
/**
 * Routing Attention (MoE style).
 */
export declare class RoutingAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Routing Attention";
    readonly description = "Attention with routing to specialized experts";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
/**
 * Mixture of Experts Attention.
 */
export declare class MixtureOfExpertsAttention extends BaseAttentionMechanism {
    readonly type: AttentionMechanism;
    readonly name = "Mixture of Experts Attention";
    readonly description = "MoE attention with specialized expert networks";
    readonly category: AttentionCategory;
    compute(query: number[], keys: number[][], values: number[][]): Promise<number[]>;
    computeBatch(queries: number[][], keys: number[][], values: number[][]): Promise<number[][]>;
    toSQL(input: AttentionInput): string;
    private dotProduct;
    private softmax;
    private weightedSum;
}
//# sourceMappingURL=attention-advanced.d.ts.map