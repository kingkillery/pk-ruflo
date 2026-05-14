/**
 * Integrations Module
 *
 * Provides integration bridges for external systems:
 * - agentic-flow@alpha for swarm coordination
 * - AgentDB for vector storage and similarity search
 * - RuVector PostgreSQL Bridge for advanced vector operations
 */
export { AgenticFlowBridge, getAgenticFlowBridge, AGENTIC_FLOW_EVENTS, type AgenticFlowConfig, type SwarmTopology, type AgentSpawnOptions, type SpawnedAgent, type TaskOrchestrationOptions, type OrchestrationResult, type AgenticFlowEvent, AgentDBBridge, getAgentDBBridge, resetBridges, type AgentDBConfig, type VectorEntry, type VectorSearchOptions, type VectorSearchResult, } from './agentic-flow.js';
export * as RuVectorTypes from './ruvector/index.js';
export { RuVectorBridge, createRuVectorBridge, isDistanceMetric, isAttentionMechanism, isGNNLayerType, isHyperbolicModel, isVectorIndexType, isSuccess, isError, RuVector, AttentionRegistry, AttentionFactory, AttentionExecutor, createDefaultRegistry, GNNLayerRegistry, GraphOperations, createGNNLayer, createGNNLayerRegistry, createGraphOperations, HyperbolicSpace, HyperbolicSQL, HyperbolicBatchProcessor, createHyperbolicSpace, QueryOptimizer, IndexTuner, PatternRecognizer, LearningLoop, createSelfLearningSystem, } from './ruvector/index.js';
export type { RuVectorConfig, VectorSearchOptions as RuVectorSearchOptions, VectorSearchResult as RuVectorSearchResult, AttentionMechanism, GNNLayerType, HyperbolicModel, IRuVectorClient, } from './ruvector/index.js';
//# sourceMappingURL=index.d.ts.map