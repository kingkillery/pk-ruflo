/**
 * RuVector PostgreSQL Bridge - Graph Neural Network (GNN) Layers Module
 *
 * Comprehensive GNN support for RuVector PostgreSQL vector database integration.
 * Implements GCN, GAT, GraphSAGE, GIN, MPNN, EdgeConv, and more.
 *
 * @module @claude-flow/plugins/integrations/ruvector/gnn
 * @version 1.0.0
 */
import type { GNNLayerType, GNNLayer, GraphData, GNNOutput, GNNAggregation, GNNStats, ActivationFunction } from './types.js';
/**
 * Default configuration values for GNN layers.
 */
export declare const GNN_DEFAULTS: {
    readonly dropout: 0;
    readonly addSelfLoops: true;
    readonly normalize: true;
    readonly useBias: true;
    readonly activation: ActivationFunction;
    readonly aggregation: GNNAggregation;
    readonly numHeads: 1;
    readonly negativeSlope: 0.2;
    readonly eps: 0;
    readonly sampleSize: 10;
    readonly k: 20;
};
/**
 * SQL function mapping for GNN operations.
 */
export declare const GNN_SQL_FUNCTIONS: {
    readonly gcn: "ruvector.gcn_layer";
    readonly gat: "ruvector.gat_layer";
    readonly gat_v2: "ruvector.gat_v2_layer";
    readonly sage: "ruvector.sage_layer";
    readonly gin: "ruvector.gin_layer";
    readonly mpnn: "ruvector.mpnn_layer";
    readonly edge_conv: "ruvector.edge_conv_layer";
    readonly point_conv: "ruvector.point_conv_layer";
    readonly transformer: "ruvector.graph_transformer_layer";
    readonly pna: "ruvector.pna_layer";
    readonly film: "ruvector.film_layer";
    readonly rgcn: "ruvector.rgcn_layer";
    readonly hgt: "ruvector.hgt_layer";
    readonly han: "ruvector.han_layer";
    readonly metapath: "ruvector.metapath_layer";
};
/**
 * Node identifier type.
 */
export type NodeId = string | number;
/**
 * Node features representation.
 */
export interface NodeFeatures {
    /** Node IDs */
    readonly ids: NodeId[];
    /** Feature vectors [num_nodes, feature_dim] */
    readonly features: number[][];
    /** Optional node types for heterogeneous graphs */
    readonly types?: string[];
    /** Optional node labels */
    readonly labels?: number[];
}
/**
 * Edge features representation.
 */
export interface EdgeFeatures {
    /** Source node IDs */
    readonly sources: NodeId[];
    /** Target node IDs */
    readonly targets: NodeId[];
    /** Edge feature vectors [num_edges, edge_dim] (optional) */
    readonly features?: number[][];
    /** Edge weights (optional) */
    readonly weights?: number[];
    /** Edge types for heterogeneous graphs (optional) */
    readonly types?: string[];
}
/**
 * Message representation for message passing.
 */
export interface Message {
    /** Source node ID */
    readonly source: NodeId;
    /** Target node ID */
    readonly target: NodeId;
    /** Message vector */
    readonly vector: number[];
    /** Edge features (if applicable) */
    readonly edgeFeatures?: number[];
    /** Message weight */
    readonly weight?: number;
}
/**
 * Aggregation method type with extended options.
 */
export type AggregationMethod = GNNAggregation | 'concat' | 'weighted_mean' | 'multi_head';
/**
 * Path representation for graph traversal.
 */
export interface Path {
    /** Ordered list of node IDs */
    readonly nodes: NodeId[];
    /** Total path weight/distance */
    readonly weight: number;
    /** Edge types along the path (for heterogeneous graphs) */
    readonly edgeTypes?: string[];
}
/**
 * Community detection result.
 */
export interface Community {
    /** Community identifier */
    readonly id: number;
    /** Member node IDs */
    readonly members: NodeId[];
    /** Community centroid (average features) */
    readonly centroid?: number[];
    /** Modularity score */
    readonly modularity?: number;
    /** Internal edge density */
    readonly density?: number;
}
/**
 * PageRank computation options.
 */
export interface PageRankOptions {
    /** Damping factor (default: 0.85) */
    readonly damping?: number;
    /** Maximum iterations (default: 100) */
    readonly maxIterations?: number;
    /** Convergence tolerance (default: 1e-6) */
    readonly tolerance?: number;
    /** Personalization vector (teleport probabilities) */
    readonly personalization?: Map<NodeId, number>;
    /** Whether to use weighted edges */
    readonly weighted?: boolean;
}
/**
 * Community detection options.
 */
export interface CommunityOptions {
    /** Detection algorithm */
    readonly algorithm: 'louvain' | 'label_propagation' | 'girvan_newman' | 'spectral';
    /** Resolution parameter (for Louvain) */
    readonly resolution?: number;
    /** Maximum iterations */
    readonly maxIterations?: number;
    /** Minimum community size */
    readonly minSize?: number;
    /** Random seed for reproducibility */
    readonly seed?: number;
}
/**
 * GNN layer configuration with validation.
 */
export interface GNNLayerConfig extends GNNLayer {
    /** Layer name/identifier */
    readonly name?: string;
    /** Whether to cache intermediate results */
    readonly cache?: boolean;
    /** Quantization bits for memory efficiency */
    readonly quantizeBits?: 8 | 16 | 32;
}
/**
 * Factory function type for creating GNN layers.
 */
export type GNNLayerFactory = (config: GNNLayerConfig) => IGNNLayer;
/**
 * Interface for GNN layer implementations.
 */
export interface IGNNLayer {
    /** Layer type */
    readonly type: GNNLayerType;
    /** Layer configuration */
    readonly config: GNNLayerConfig;
    /**
     * Forward pass through the GNN layer.
     * @param graph - Input graph data
     * @returns Promise resolving to GNN output
     */
    forward(graph: GraphData): Promise<GNNOutput>;
    /**
     * Message passing step.
     * @param nodes - Node features
     * @param edges - Edge features
     * @returns Promise resolving to updated node features
     */
    messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    /**
     * Aggregate messages using the specified method.
     * @param messages - Array of messages to aggregate
     * @param method - Aggregation method
     * @returns Promise resolving to aggregated vector
     */
    aggregate(messages: Message[], method: AggregationMethod): Promise<number[]>;
    /**
     * Reset layer state (if stateful).
     */
    reset(): void;
    /**
     * Generate SQL for this layer.
     * @param tableName - Target table name
     * @param options - SQL generation options
     * @returns SQL string
     */
    toSQL(tableName: string, options?: SQLGenerationOptions): string;
}
/**
 * SQL generation options.
 */
export interface SQLGenerationOptions {
    /** Schema name */
    readonly schema?: string;
    /** Node features column */
    readonly nodeColumn?: string;
    /** Edge table name */
    readonly edgeTable?: string;
    /** Whether to use prepared statements */
    readonly prepared?: boolean;
    /** Parameter prefix for prepared statements */
    readonly paramPrefix?: string;
}
/**
 * Registry for managing GNN layer types and factories.
 *
 * @example
 * ```typescript
 * const registry = new GNNLayerRegistry();
 * registry.registerLayer('custom_gnn', CustomGNNFactory);
 * const layer = registry.createLayer('gcn', { inputDim: 64, outputDim: 32 });
 * ```
 */
export declare class GNNLayerRegistry {
    private readonly factories;
    private readonly defaultConfigs;
    constructor();
    /**
     * Register a GNN layer factory.
     * @param type - Layer type identifier
     * @param factory - Factory function
     * @param defaultConfig - Optional default configuration
     */
    registerLayer(type: GNNLayerType | string, factory: GNNLayerFactory, defaultConfig?: Partial<GNNLayerConfig>): void;
    /**
     * Unregister a GNN layer factory.
     * @param type - Layer type to remove
     * @returns Whether the layer was removed
     */
    unregisterLayer(type: GNNLayerType | string): boolean;
    /**
     * Create a GNN layer instance.
     * @param type - Layer type
     * @param config - Layer configuration
     * @returns IGNNLayer instance
     * @throws Error if layer type is not registered
     */
    createLayer(type: GNNLayerType, config: Partial<GNNLayerConfig>): IGNNLayer;
    /**
     * Check if a layer type is registered.
     * @param type - Layer type to check
     * @returns Whether the layer is registered
     */
    hasLayer(type: GNNLayerType | string): boolean;
    /**
     * Get all registered layer types.
     * @returns Array of layer type identifiers
     */
    getLayerTypes(): string[];
    /**
     * Get default configuration for a layer type.
     * @param type - Layer type
     * @returns Default configuration or undefined
     */
    getDefaultConfig(type: GNNLayerType | string): Partial<GNNLayerConfig> | undefined;
    /**
     * Register all built-in GNN layer factories.
     */
    private registerBuiltinLayers;
}
/**
 * Abstract base class for GNN layer implementations.
 */
export declare abstract class BaseGNNLayer implements IGNNLayer {
    readonly type: GNNLayerType;
    readonly config: GNNLayerConfig;
    constructor(config: GNNLayerConfig);
    /**
     * Validate layer configuration.
     * @throws Error if configuration is invalid
     */
    protected validateConfig(): void;
    abstract forward(graph: GraphData): Promise<GNNOutput>;
    abstract messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    /**
     * Aggregate messages using the specified method.
     */
    aggregate(messages: Message[], method: AggregationMethod): Promise<number[]>;
    /**
     * Reset layer state.
     */
    reset(): void;
    /**
     * Generate SQL for this layer.
     */
    toSQL(tableName: string, options?: SQLGenerationOptions): string;
    protected aggregateSum(vectors: number[][]): number[];
    protected aggregateMean(vectors: number[][]): number[];
    protected aggregateMax(vectors: number[][]): number[];
    protected aggregateMin(vectors: number[][]): number[];
    protected aggregateWeightedMean(vectors: number[][], weights: number[]): number[];
    protected aggregateAttention(vectors: number[][], weights: number[]): number[];
    protected aggregateSoftmax(vectors: number[][]): number[];
    protected aggregatePowerMean(vectors: number[][], p: number): number[];
    protected aggregateStd(vectors: number[][]): number[];
    protected aggregateVar(vectors: number[][]): number[];
    protected aggregateConcat(vectors: number[][]): number[];
    protected aggregateLSTM(vectors: number[][]): number[];
    protected aggregateMultiHead(vectors: number[][]): number[];
    private lstmCell;
    /**
     * Apply activation function.
     */
    protected applyActivation(x: number): number;
    /**
     * Apply dropout (during training).
     */
    protected applyDropout(vector: number[], training?: boolean): number[];
    /**
     * Normalize vector (L2 normalization).
     */
    protected normalizeVector(vector: number[]): number[];
    /**
     * Create statistics for GNN computation.
     */
    protected createStats(startTime: number, numNodes: number, numEdges: number, numIterations?: number): GNNStats;
}
/**
 * Graph Convolutional Network (GCN) layer.
 *
 * Implements spectral graph convolution with first-order approximation.
 * Reference: Kipf & Welling, "Semi-Supervised Classification with Graph Convolutional Networks" (2017)
 */
export declare class GCNLayer extends BaseGNNLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    private buildAdjacency;
    private symmetricNormalize;
    private convolve;
    private projectFeatures;
    private poolGraph;
}
/**
 * Graph Attention Network (GAT) layer.
 *
 * Implements attention-based message passing.
 * Reference: Veličković et al., "Graph Attention Networks" (2018)
 */
export declare class GATLayer extends BaseGNNLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    private getNeighbors;
    protected computeAttention(nodeI: number[], nodeJ: number[], head: number, negativeSlope: number): number;
    private projectHead;
    private combineHeads;
    private extractAttentionWeights;
}
/**
 * Graph Attention Network v2 layer.
 *
 * Improved attention mechanism with dynamic attention.
 * Reference: Brody et al., "How Attentive are Graph Attention Networks?" (2022)
 */
export declare class GATv2Layer extends GATLayer {
    protected computeAttention(nodeI: number[], nodeJ: number[], head: number, negativeSlope: number): number;
}
/**
 * GraphSAGE (Sample and Aggregate) layer.
 *
 * Implements inductive representation learning with neighbor sampling.
 * Reference: Hamilton et al., "Inductive Representation Learning on Large Graphs" (2017)
 */
export declare class GraphSAGELayer extends BaseGNNLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    private getNeighbors;
    private sampleNeighbors;
    private projectFeatures;
}
/**
 * Graph Isomorphism Network (GIN) layer.
 *
 * Maximally powerful GNN for graph classification.
 * Reference: Xu et al., "How Powerful are Graph Neural Networks?" (2019)
 */
export declare class GINLayer extends BaseGNNLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    private getNeighbors;
    private mlpLayer1;
    private mlpLayer2;
}
/**
 * Message Passing Neural Network (MPNN) layer.
 *
 * General framework for GNN with customizable message and update functions.
 * Reference: Gilmer et al., "Neural Message Passing for Quantum Chemistry" (2017)
 */
export declare class MPNNLayer extends BaseGNNLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    private messageFunction;
    private updateFunction;
}
/**
 * EdgeConv layer for dynamic graph convolution.
 *
 * Uses k-NN graph construction and edge features.
 * Reference: Wang et al., "Dynamic Graph CNN for Learning on Point Clouds" (2019)
 */
export declare class EdgeConvLayer extends BaseGNNLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    private buildKNNGraph;
    private euclideanDistance;
    private getKNNNeighbors;
    private maxPoolEdges;
    private edgeMLP;
}
/**
 * Point Convolution layer for point cloud data.
 */
export declare class PointConvLayer extends EdgeConvLayer {
}
/**
 * Graph Transformer layer.
 */
export declare class GraphTransformerLayer extends GATLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    private layerNorm;
}
/**
 * Principal Neighbourhood Aggregation (PNA) layer.
 */
export declare class PNALayer extends BaseGNNLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    private getNeighbors;
    private applyScaler;
    private projectFeatures;
}
/**
 * FiLM (Feature-wise Linear Modulation) layer.
 */
export declare class FiLMLayer extends BaseGNNLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    messagePass(nodes: NodeFeatures, edges: EdgeFeatures): Promise<NodeFeatures>;
    private computeModulation;
}
/**
 * Relational Graph Convolutional Network (RGCN) layer.
 */
export declare class RGCNLayer extends GCNLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    private filterEdgesByType;
    private combineRelationOutputs;
}
/**
 * Heterogeneous Graph Transformer (HGT) layer.
 */
export declare class HGTLayer extends GATLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    private typeSpecificTransform;
}
/**
 * Heterogeneous Attention Network (HAN) layer.
 */
export declare class HANLayer extends GATLayer {
    forward(graph: GraphData): Promise<GNNOutput>;
    private extractMetapathSubgraph;
    private attentionOverMetapaths;
}
/**
 * MetaPath-based aggregation layer.
 */
export declare class MetaPathLayer extends HANLayer {
}
/**
 * Graph operations for advanced graph analytics.
 *
 * @example
 * ```typescript
 * const ops = new GraphOperations();
 * const neighbors = await ops.kHopNeighbors('node1', 2);
 * const path = await ops.shortestPath('source', 'target');
 * const ranks = await ops.pageRank({ damping: 0.85 });
 * const communities = await ops.communityDetection({ algorithm: 'louvain' });
 * ```
 */
export declare class GraphOperations {
    private adjacencyList;
    private weights;
    private nodeFeatures;
    /**
     * Load graph data.
     */
    loadGraph(graph: GraphData): void;
    /**
     * Find k-hop neighbors of a node.
     */
    kHopNeighbors(nodeId: NodeId, k: number): Promise<NodeId[]>;
    /**
     * Find shortest path between two nodes using Dijkstra's algorithm.
     */
    shortestPath(source: NodeId, target: NodeId): Promise<Path>;
    /**
     * Compute PageRank scores for all nodes.
     */
    pageRank(options?: PageRankOptions): Promise<Map<NodeId, number>>;
    /**
     * Detect communities in the graph.
     */
    communityDetection(options: CommunityOptions): Promise<Community[]>;
    private louvainCommunityDetection;
    private modularityGain;
    private computeCentroid;
    private computeModularity;
    private computeDensity;
    private labelPropagationCommunityDetection;
    private girvanNewmanCommunityDetection;
    private spectralCommunityDetection;
    /**
     * Generate SQL for k-hop neighbors query.
     */
    kHopNeighborsSQL(nodeId: string, k: number, tableName: string, options?: SQLGenerationOptions): string;
    /**
     * Generate SQL for shortest path query.
     */
    shortestPathSQL(source: string, target: string, tableName: string, options?: SQLGenerationOptions): string;
    /**
     * Generate SQL for PageRank computation.
     */
    pageRankSQL(tableName: string, options?: PageRankOptions & SQLGenerationOptions): string;
    /**
     * Generate SQL for community detection.
     */
    communityDetectionSQL(tableName: string, options: CommunityOptions & SQLGenerationOptions): string;
}
/**
 * SQL generator for GNN operations in PostgreSQL with RuVector.
 */
export declare class GNNSQLGenerator {
    /**
     * Generate SQL for GNN layer forward pass.
     */
    static layerForwardSQL(layer: IGNNLayer, tableName: string, options?: SQLGenerationOptions): string;
    /**
     * Generate SQL for batch GNN operations.
     */
    static batchGNNSQL(layers: IGNNLayer[], tableName: string, options?: SQLGenerationOptions): string;
    /**
     * Generate SQL for caching computed embeddings.
     */
    static cacheEmbeddingsSQL(tableName: string, cacheTable: string, options?: SQLGenerationOptions): string;
    /**
     * Generate SQL for creating GNN cache table.
     */
    static createCacheTableSQL(cacheTable: string, dimension: number, options?: SQLGenerationOptions): string;
    /**
     * Generate SQL for message passing operation.
     */
    static messagePassingSQL(tableName: string, aggregation: GNNAggregation, options?: SQLGenerationOptions): string;
    /**
     * Generate SQL for graph pooling.
     */
    static graphPoolingSQL(tableName: string, poolingMethod: 'mean' | 'sum' | 'max' | 'attention', options?: SQLGenerationOptions): string;
}
/**
 * Manager for caching computed GNN embeddings.
 */
export declare class GNNEmbeddingCache {
    private cache;
    private maxSize;
    private ttlMs;
    constructor(maxSize?: number, ttlMs?: number);
    /**
     * Get cached embedding.
     */
    get(nodeId: NodeId, version?: number): number[] | undefined;
    /**
     * Set cached embedding.
     */
    set(nodeId: NodeId, embedding: number[], version?: number): void;
    /**
     * Batch get embeddings.
     */
    getBatch(nodeIds: NodeId[], version?: number): Map<NodeId, number[]>;
    /**
     * Batch set embeddings.
     */
    setBatch(embeddings: Map<NodeId, number[]>, version?: number): void;
    /**
     * Clear cache.
     */
    clear(): void;
    /**
     * Get cache statistics.
     */
    getStats(): {
        size: number;
        maxSize: number;
        hitRate: number;
    };
    private evictOldest;
}
/**
 * Create a default GNN layer registry with all built-in layers.
 */
export declare function createGNNLayerRegistry(): GNNLayerRegistry;
/**
 * Create a GNN layer with the default registry.
 */
export declare function createGNNLayer(type: GNNLayerType, config: Partial<GNNLayerConfig>): IGNNLayer;
/**
 * Create graph operations instance.
 */
export declare function createGraphOperations(): GraphOperations;
//# sourceMappingURL=gnn.d.ts.map