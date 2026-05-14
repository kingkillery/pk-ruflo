/**
 * RuVector PostgreSQL Bridge
 *
 * Integration module for RuVector - a PostgreSQL extension providing
 * advanced vector search, attention mechanisms, graph neural networks,
 * and hyperbolic embeddings.
 *
 * @module @claude-flow/plugins/integrations/ruvector
 */
export { RuVectorBridge, createRuVectorBridge } from './ruvector-bridge.js';
export { default as RuVectorBridgeDefault } from './ruvector-bridge.js';
export * from './types.js';
export * from './gnn.js';
export * from './hyperbolic.js';
export type { RuVectorConfig, RuVectorClientOptions, SSLConfig, PoolConfig, RetryConfig, VectorSearchOptions, VectorSearchResult, VectorInsertOptions, VectorUpdateOptions, VectorIndexOptions, BatchVectorOptions, DistanceMetric, VectorIndexType, AttentionMechanism, AttentionConfig, AttentionInput, AttentionOutput, AttentionParams, GNNLayerType, GNNLayer, GNNLayerParams, GraphData, GNNOutput, GNNAggregation, HyperbolicModel, HyperbolicEmbedding, HyperbolicInput, HyperbolicOutput, HyperbolicOperation, RuVectorEventType, RuVectorEvent, RuVectorEventHandler, RuVectorEventEmitter, Result, AsyncResult, ConnectionResult, QueryResult, BatchResult, TransactionResult, BulkSearchResult, EmbeddingResult, IRuVectorClient, IRuVectorTransaction, RuVectorStats, HealthStatus, IndexStats, } from './types.js';
export { isDistanceMetric, isAttentionMechanism, isGNNLayerType, isHyperbolicModel, isVectorIndexType, isSuccess, isError, } from './types.js';
export { RuVector } from './types.js';
export { GNNLayerRegistry, BaseGNNLayer, GraphOperations, GNNSQLGenerator, GNNEmbeddingCache, GCNLayer, GATLayer, GATv2Layer, GraphSAGELayer, GINLayer, MPNNLayer, EdgeConvLayer, PointConvLayer, GraphTransformerLayer, PNALayer, FiLMLayer, RGCNLayer, HGTLayer, HANLayer, MetaPathLayer, createGNNLayerRegistry, createGNNLayer, createGraphOperations, GNN_DEFAULTS, GNN_SQL_FUNCTIONS, type NodeId, type NodeFeatures, type EdgeFeatures, type Message, type AggregationMethod, type Path, type Community, type PageRankOptions, type CommunityOptions, type GNNLayerConfig, type GNNLayerFactory, type IGNNLayer, type SQLGenerationOptions, } from './gnn.js';
export { HyperbolicSpace, HyperbolicSQL, HyperbolicBatchProcessor, HierarchyEmbedder, ASTEmbedder, DependencyGraphEmbedder, createHyperbolicSpace, fromEmbeddingConfig, validatePoint, type HyperbolicSpaceConfig, type HyperbolicDistanceResult, type HyperbolicSearchResult, type HyperbolicBatchOptions, type HyperbolicBatchResult, type ASTNode, type TreeNode, } from './hyperbolic.js';
export * from './self-learning.js';
export * from './streaming.js';
export { RuVectorStream, RuVectorTransaction, BatchProcessor, PoolEventEmitter, createRuVectorStream, createRuVectorTransaction, createBatchProcessor, createPoolEventEmitter, type StreamSearchOptions, type InsertResult, type VectorEntry, type IsolationLevel, type BatchOptions, type PoolEvents, type PoolClient, } from './streaming.js';
export { QueryOptimizer, IndexTuner, PatternRecognizer, LearningLoop, createSelfLearningSystem, DEFAULT_LEARNING_CONFIG, HIGH_PERF_LEARNING_CONFIG, HIGH_ACCURACY_LEARNING_CONFIG, type QueryAnalysis, type QueryType, type VectorOperation, type IndexHint, type Bottleneck, type Optimization, type OptimizationType, type QueryExecutionStats, type WorkloadAnalysis, type QueryPattern, type TableAccess, type IndexUsageSummary, type WorkloadCharacteristics, type WorkloadRecommendation, type IndexSuggestion, type HNSWParams, type QueryHistory, type Pattern, type PatternType, type TemporalPattern, type PerformancePattern, type Context, type Anomaly, type AnomalyType, type LearningConfig, type LearningStats, type EWCState, } from './self-learning.js';
export * from './attention.js';
export * from './attention-mechanisms.js';
export * from './attention-advanced.js';
export * from './attention-executor.js';
export { AttentionRegistry, BaseAttentionMechanism, type IAttentionMechanism, type AttentionOptions, type AttentionCategory, MultiHeadAttention, SelfAttention, CrossAttention, CausalAttention, BidirectionalAttention, LocalAttention, GlobalAttention, FlashAttention, FlashAttentionV2, MemoryEfficientAttention, ChunkAttention, SlidingWindowAttention, DilatedAttention, } from './attention.js';
export { SparseAttention, BlockSparseAttention, LinearAttention, PerformerAttention, LinformerAttention, ReformerAttention, RelativePositionAttention, RotaryPositionAttention, ALiBiAttention, AxialAttention, } from './attention-mechanisms.js';
export { GraphAttention, HyperbolicAttention, SphericalAttention, ToroidalAttention, TemporalAttention, RecurrentAttention, StateSpaceAttention, CrossModalAttention, PerceiverAttention, FlamingoAttention, RetrievalAttention, KNNAttention, MemoryAugmentedAttention, SynthesizerAttention, RoutingAttention, MixtureOfExpertsAttention, } from './attention-advanced.js';
export { AttentionExecutor, AttentionFactory, AttentionStack, AttentionSQLBuilder, createDefaultRegistry, type ExecutionOptions, type ExecutionResult, } from './attention-executor.js';
export * from './quantization.js';
export * from './migrations/index.js';
export { MigrationManager, createMigrationManager, runMigrationsFromCLI, MIGRATION_FILES, type MigrationFile, type AppliedMigration, type MigrationResult, type MigrationManagerOptions, type DatabaseClient, type MigrationName, } from './migrations/index.js';
export { ScalarQuantizer, BinaryQuantizer, ProductQuantizer, OptimizedProductQuantizer, QuantizationSQL, createQuantizer, computeQuantizationStats, serializeQuantizer, deserializeQuantizer, QUANTIZATION_PRESETS, MEMORY_REDUCTION, type QuantizationType, type IQuantizer, type ScalarQuantizationOptions, type BinaryQuantizationOptions, type ProductQuantizationOptions, type OptimizedProductQuantizationOptions, type QuantizationOptions, type QuantizationStats, } from './quantization.js';
//# sourceMappingURL=index.d.ts.map