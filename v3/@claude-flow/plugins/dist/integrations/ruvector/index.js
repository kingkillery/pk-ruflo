/**
 * RuVector PostgreSQL Bridge
 *
 * Integration module for RuVector - a PostgreSQL extension providing
 * advanced vector search, attention mechanisms, graph neural networks,
 * and hyperbolic embeddings.
 *
 * @module @claude-flow/plugins/integrations/ruvector
 */
// Export the main bridge plugin
export { RuVectorBridge, createRuVectorBridge } from './ruvector-bridge.js';
export { default as RuVectorBridgeDefault } from './ruvector-bridge.js';
// Export all types
export * from './types.js';
// Export GNN module
export * from './gnn.js';
// Export hyperbolic embeddings module
export * from './hyperbolic.js';
// Export type guards
export { isDistanceMetric, isAttentionMechanism, isGNNLayerType, isHyperbolicModel, isVectorIndexType, isSuccess, isError, } from './types.js';
// Export GNN module classes and utilities
export { 
// Core classes
GNNLayerRegistry, BaseGNNLayer, GraphOperations, GNNSQLGenerator, GNNEmbeddingCache, 
// Layer implementations
GCNLayer, GATLayer, GATv2Layer, GraphSAGELayer, GINLayer, MPNNLayer, EdgeConvLayer, PointConvLayer, GraphTransformerLayer, PNALayer, FiLMLayer, RGCNLayer, HGTLayer, HANLayer, MetaPathLayer, 
// Factory functions
createGNNLayerRegistry, createGNNLayer, createGraphOperations, 
// Constants
GNN_DEFAULTS, GNN_SQL_FUNCTIONS, } from './gnn.js';
// Export hyperbolic module classes and utilities
export { 
// Core class
HyperbolicSpace, 
// SQL generation
HyperbolicSQL, 
// Batch processing
HyperbolicBatchProcessor, 
// Use case implementations
HierarchyEmbedder, ASTEmbedder, DependencyGraphEmbedder, 
// Factory functions
createHyperbolicSpace, fromEmbeddingConfig, validatePoint, } from './hyperbolic.js';
// Export self-learning optimization module
export * from './self-learning.js';
// Export streaming and transaction module
export * from './streaming.js';
// Export streaming classes and utilities
export { 
// Core streaming classes
RuVectorStream, RuVectorTransaction, BatchProcessor, PoolEventEmitter, 
// Factory functions
createRuVectorStream, createRuVectorTransaction, createBatchProcessor, createPoolEventEmitter, } from './streaming.js';
// Export self-learning classes and utilities
export { 
// Core classes
QueryOptimizer, IndexTuner, PatternRecognizer, LearningLoop, 
// Factory function
createSelfLearningSystem, 
// Configuration presets
DEFAULT_LEARNING_CONFIG, HIGH_PERF_LEARNING_CONFIG, HIGH_ACCURACY_LEARNING_CONFIG, } from './self-learning.js';
// ============================================================================
// Attention Module Exports
// ============================================================================
// Export attention module
export * from './attention.js';
export * from './attention-mechanisms.js';
export * from './attention-advanced.js';
export * from './attention-executor.js';
// Core attention exports
export { AttentionRegistry, BaseAttentionMechanism, MultiHeadAttention, SelfAttention, CrossAttention, CausalAttention, BidirectionalAttention, LocalAttention, GlobalAttention, FlashAttention, FlashAttentionV2, MemoryEfficientAttention, ChunkAttention, SlidingWindowAttention, DilatedAttention, } from './attention.js';
// Additional attention mechanisms
export { SparseAttention, BlockSparseAttention, LinearAttention, PerformerAttention, LinformerAttention, ReformerAttention, RelativePositionAttention, RotaryPositionAttention, ALiBiAttention, AxialAttention, } from './attention-mechanisms.js';
// Advanced attention mechanisms
export { GraphAttention, HyperbolicAttention, SphericalAttention, ToroidalAttention, TemporalAttention, RecurrentAttention, StateSpaceAttention, CrossModalAttention, PerceiverAttention, FlamingoAttention, RetrievalAttention, KNNAttention, MemoryAugmentedAttention, SynthesizerAttention, RoutingAttention, MixtureOfExpertsAttention, } from './attention-advanced.js';
// Executor and factory
export { AttentionExecutor, AttentionFactory, AttentionStack, AttentionSQLBuilder, createDefaultRegistry, } from './attention-executor.js';
// ============================================================================
// Quantization Module Exports
// ============================================================================
// Export quantization module
export * from './quantization.js';
// Export migrations module
export * from './migrations/index.js';
// Migration classes and utilities
export { MigrationManager, createMigrationManager, runMigrationsFromCLI, MIGRATION_FILES, } from './migrations/index.js';
// Quantization classes and utilities
export { 
// Core quantizer classes
ScalarQuantizer, BinaryQuantizer, ProductQuantizer, OptimizedProductQuantizer, 
// SQL integration
QuantizationSQL, 
// Factory functions
createQuantizer, computeQuantizationStats, serializeQuantizer, deserializeQuantizer, 
// Configuration presets
QUANTIZATION_PRESETS, MEMORY_REDUCTION, } from './quantization.js';
//# sourceMappingURL=index.js.map