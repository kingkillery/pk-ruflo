/**
 * RuVector PostgreSQL Bridge - Type Definitions
 *
 * Comprehensive TypeScript types for the RuVector PostgreSQL vector database
 * integration, supporting advanced neural search, attention mechanisms,
 * graph neural networks, and hyperbolic embeddings.
 *
 * @module @claude-flow/plugins/integrations/ruvector
 * @version 1.0.0
 */
// ============================================================================
// Type Guards
// ============================================================================
/**
 * Check if a value is a valid distance metric.
 */
export function isDistanceMetric(value) {
    const metrics = [
        'cosine', 'euclidean', 'dot', 'hamming', 'manhattan',
        'chebyshev', 'jaccard', 'minkowski', 'bray_curtis',
        'canberra', 'mahalanobis', 'correlation'
    ];
    return typeof value === 'string' && metrics.indexOf(value) !== -1;
}
/**
 * Check if a value is a valid attention mechanism.
 */
export function isAttentionMechanism(value) {
    const mechanisms = [
        'multi_head', 'self_attention', 'cross_attention', 'sparse_attention',
        'linear_attention', 'local_attention', 'global_attention', 'flash_attention',
        'flash_attention_v2', 'memory_efficient', 'chunk_attention', 'sliding_window',
        'dilated_attention', 'block_sparse', 'relative_position', 'rotary_position',
        'alibi', 'causal', 'bidirectional', 'axial', 'performer', 'linformer',
        'reformer', 'synthesizer', 'routing', 'mixture_of_experts', 'graph_attention',
        'hyperbolic_attention', 'spherical_attention', 'toroidal_attention',
        'temporal_attention', 'recurrent_attention', 'state_space', 'cross_modal',
        'perceiver', 'flamingo', 'retrieval_attention', 'knn_attention', 'memory_augmented'
    ];
    return typeof value === 'string' && mechanisms.indexOf(value) !== -1;
}
/**
 * Check if a value is a valid GNN layer type.
 */
export function isGNNLayerType(value) {
    const types = [
        'gcn', 'gat', 'gat_v2', 'sage', 'gin', 'mpnn', 'edge_conv',
        'point_conv', 'transformer', 'pna', 'film', 'rgcn', 'hgt', 'han', 'metapath'
    ];
    return typeof value === 'string' && types.indexOf(value) !== -1;
}
/**
 * Check if a value is a valid hyperbolic model.
 */
export function isHyperbolicModel(value) {
    const models = ['poincare', 'lorentz', 'klein', 'half_space'];
    return typeof value === 'string' && models.indexOf(value) !== -1;
}
/**
 * Check if a value is a valid vector index type.
 */
export function isVectorIndexType(value) {
    const types = ['hnsw', 'ivfflat', 'ivfpq', 'flat', 'diskann'];
    return typeof value === 'string' && types.indexOf(value) !== -1;
}
/**
 * Check if a result is successful.
 */
export function isSuccess(result) {
    return result.success === true;
}
/**
 * Check if a result is an error.
 */
export function isError(result) {
    return result.success === false;
}
//# sourceMappingURL=types.js.map