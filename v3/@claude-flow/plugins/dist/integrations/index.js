/**
 * Integrations Module
 *
 * Provides integration bridges for external systems:
 * - agentic-flow@alpha for swarm coordination
 * - AgentDB for vector storage and similarity search
 * - RuVector PostgreSQL Bridge for advanced vector operations
 */
export { 
// Agentic Flow
AgenticFlowBridge, getAgenticFlowBridge, AGENTIC_FLOW_EVENTS, 
// AgentDB
AgentDBBridge, getAgentDBBridge, resetBridges, } from './agentic-flow.js';
// RuVector PostgreSQL Bridge
export * as RuVectorTypes from './ruvector/index.js';
export { 
// Main Bridge Plugin
RuVectorBridge, createRuVectorBridge, 
// Type Guards
isDistanceMetric, isAttentionMechanism, isGNNLayerType, isHyperbolicModel, isVectorIndexType, isSuccess, isError, 
// Attention Mechanisms
AttentionRegistry, AttentionFactory, AttentionExecutor, createDefaultRegistry, 
// GNN Layers
GNNLayerRegistry, GraphOperations, createGNNLayer, createGNNLayerRegistry, createGraphOperations, 
// Hyperbolic Embeddings
HyperbolicSpace, HyperbolicSQL, HyperbolicBatchProcessor, createHyperbolicSpace, 
// Self-Learning
QueryOptimizer, IndexTuner, PatternRecognizer, LearningLoop, createSelfLearningSystem, } from './ruvector/index.js';
//# sourceMappingURL=index.js.map