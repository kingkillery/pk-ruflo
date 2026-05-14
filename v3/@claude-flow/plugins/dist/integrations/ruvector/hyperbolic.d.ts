/**
 * RuVector PostgreSQL Bridge - Hyperbolic Embeddings Module
 *
 * Comprehensive hyperbolic geometry support for embedding hierarchical data
 * (taxonomies, org charts, ASTs, dependency graphs) in non-Euclidean spaces.
 *
 * Supports four hyperbolic models:
 * - Poincare Ball Model: Conformal, good for visualization
 * - Lorentz (Hyperboloid) Model: Numerically stable, good for optimization
 * - Klein Model: Straight geodesics, good for convex optimization
 * - Half-Space Model: Upper half-plane, good for theoretical analysis
 *
 * @module @claude-flow/plugins/integrations/ruvector/hyperbolic
 * @version 1.0.0
 */
import type { HyperbolicModel, HyperbolicEmbedding, HyperbolicOperation } from './types.js';
/**
 * Configuration for a hyperbolic space instance.
 */
export interface HyperbolicSpaceConfig {
    /** Hyperbolic model to use */
    readonly model: HyperbolicModel;
    /** Curvature parameter (negative for hyperbolic space) */
    readonly curvature: number;
    /** Embedding dimension */
    readonly dimension: number;
    /** Numerical stability epsilon */
    readonly eps?: number;
    /** Maximum norm for Poincare ball */
    readonly maxNorm?: number;
    /** Whether curvature is learnable */
    readonly learnCurvature?: boolean;
}
/**
 * Result from a hyperbolic distance computation.
 */
export interface HyperbolicDistanceResult {
    /** Geodesic distance */
    readonly distance: number;
    /** Model used for computation */
    readonly model: HyperbolicModel;
    /** Effective curvature */
    readonly curvature: number;
}
/**
 * Result from a hyperbolic search operation.
 */
export interface HyperbolicSearchResult {
    /** Point ID */
    readonly id: string | number;
    /** Geodesic distance from query */
    readonly distance: number;
    /** Point coordinates in hyperbolic space */
    readonly point: number[];
    /** Original metadata */
    readonly metadata?: Record<string, unknown>;
}
/**
 * Options for batch hyperbolic operations.
 */
export interface HyperbolicBatchOptions {
    /** Points to process */
    readonly points: number[][];
    /** Operation to perform */
    readonly operation: HyperbolicOperation;
    /** Additional operation parameters */
    readonly params?: {
        readonly tangent?: number[];
        readonly base?: number[];
        readonly target?: number[];
        readonly matrix?: number[][];
    };
    /** Process in parallel */
    readonly parallel?: boolean;
    /** Batch size for processing */
    readonly batchSize?: number;
}
/**
 * Result from batch hyperbolic operations.
 */
export interface HyperbolicBatchResult {
    /** Resulting points/values */
    readonly results: number[][];
    /** Operation performed */
    readonly operation: HyperbolicOperation;
    /** Processing time in milliseconds */
    readonly durationMs: number;
    /** Number of points processed */
    readonly count: number;
}
/**
 * HyperbolicSpace provides comprehensive operations for hyperbolic geometry.
 *
 * Supports Poincare ball, Lorentz (hyperboloid), Klein disk, and half-space models.
 * All operations are numerically stable and handle edge cases gracefully.
 *
 * @example
 * ```typescript
 * const space = new HyperbolicSpace('poincare', -1.0);
 * const dist = space.distance([0.1, 0.2], [0.3, 0.4]);
 * const mapped = space.expMap([0, 0], [0.1, 0.2]);
 * ```
 */
export declare class HyperbolicSpace {
    /** Current hyperbolic model */
    readonly model: HyperbolicModel;
    /** Curvature parameter (negative for hyperbolic) */
    private _curvature;
    /** Numerical stability epsilon */
    readonly eps: number;
    /** Maximum norm for Poincare ball */
    readonly maxNorm: number;
    /** Scaling factor derived from curvature: sqrt(|c|) */
    private _scale;
    /**
     * Creates a new HyperbolicSpace instance.
     *
     * @param model - Hyperbolic model to use
     * @param curvature - Curvature parameter (should be negative, will be negated if positive)
     * @param eps - Numerical stability epsilon
     * @param maxNorm - Maximum norm for Poincare ball
     */
    constructor(model: HyperbolicModel, curvature?: number, eps?: number, maxNorm?: number);
    /**
     * Gets the current curvature.
     */
    get curvature(): number;
    /**
     * Gets the scaling factor sqrt(|c|).
     */
    get scale(): number;
    /**
     * Updates the curvature (for learnable curvature scenarios).
     */
    setCurvature(c: number): void;
    /**
     * Computes the geodesic distance between two points in hyperbolic space.
     *
     * The distance formula depends on the model:
     * - Poincare: d(u,v) = (2/sqrt|c|) * arctanh(sqrt|c| * ||(-u) + v||_M)
     * - Lorentz: d(u,v) = (1/sqrt|c|) * arcosh(-c * <u,v>_L)
     * - Klein: Converted to Poincare first
     * - Half-space: d(u,v) = arcosh(1 + ||u-v||^2 / (2*u_n*v_n))
     *
     * @param a - First point
     * @param b - Second point
     * @returns Geodesic distance
     */
    distance(a: number[], b: number[]): number;
    /**
     * Computes distance in the Poincare ball model.
     *
     * Formula: d(u,v) = (2/sqrt|c|) * arctanh(sqrt|c| * ||(-u) +_M v||)
     *
     * Where +_M is Mobius addition.
     */
    private poincareDistance;
    /**
     * Computes distance in the Lorentz (hyperboloid) model.
     *
     * Formula: d(u,v) = (1/sqrt|c|) * arcosh(-c * <u,v>_L)
     *
     * Where <u,v>_L is the Lorentz inner product: -u0*v0 + u1*v1 + ... + un*vn
     */
    private lorentzDistance;
    /**
     * Computes distance in the Klein model.
     * Converts to Poincare first for numerical stability.
     */
    private kleinDistance;
    /**
     * Computes distance in the half-space model.
     *
     * Formula: d(u,v) = arcosh(1 + ||u-v||^2 / (2*u_n*v_n))
     *
     * Where u_n, v_n are the last coordinates (must be positive).
     */
    private halfSpaceDistance;
    /**
     * Computes the Lorentz inner product.
     * <u,v>_L = -u0*v0 + sum(u_i*v_i for i=1..n)
     */
    private lorentzInnerProduct;
    /**
     * Exponential map: Maps a tangent vector at a base point to the manifold.
     *
     * exp_p(v) moves from point p in the direction of tangent vector v.
     *
     * @param base - Base point on the manifold
     * @param tangent - Tangent vector at the base point
     * @returns Point on the manifold
     */
    expMap(base: number[], tangent: number[]): number[];
    /**
     * Logarithmic map: Maps a point on the manifold to a tangent vector at base.
     *
     * log_p(q) gives the tangent vector at p pointing towards q.
     *
     * @param base - Base point on the manifold
     * @param point - Target point on the manifold
     * @returns Tangent vector at the base point
     */
    logMap(base: number[], point: number[]): number[];
    /**
     * Poincare exponential map.
     *
     * exp_p(v) = p +_M (tanh(sqrt|c| * ||v||_p / 2) * v / (sqrt|c| * ||v||_p))
     *
     * Where ||v||_p is the Poincare tangent norm: lambda_p * ||v||
     * And lambda_p = 2 / (1 - |c| * ||p||^2) is the conformal factor.
     */
    private poincareExpMap;
    /**
     * Poincare logarithmic map.
     *
     * log_p(q) = (2 / (sqrt|c| * lambda_p)) * arctanh(sqrt|c| * ||(-p) +_M q||) * ((-p) +_M q) / ||(-p) +_M q||
     */
    private poincareLogMap;
    /**
     * Lorentz exponential map.
     *
     * exp_p(v) = cosh(||v||_L) * p + sinh(||v||_L) * v / ||v||_L
     *
     * Where ||v||_L is the Lorentz norm: sqrt(<v,v>_L)
     */
    private lorentzExpMap;
    /**
     * Lorentz logarithmic map.
     *
     * log_p(q) = (arcosh(-<p,q>_L) / sqrt(-<p,q>_L^2 - 1)) * (q + <p,q>_L * p)
     */
    private lorentzLogMap;
    /**
     * Klein exponential map (via Poincare).
     */
    private kleinExpMap;
    /**
     * Klein logarithmic map (via Poincare).
     */
    private kleinLogMap;
    /**
     * Half-space exponential map.
     */
    private halfSpaceExpMap;
    /**
     * Half-space logarithmic map.
     */
    private halfSpaceLogMap;
    /**
     * Mobius addition in the Poincare ball.
     *
     * a +_M b = ((1 + 2c<a,b> + c||b||^2)a + (1 - c||a||^2)b) / (1 + 2c<a,b> + c^2||a||^2||b||^2)
     *
     * @param a - First point
     * @param b - Second point
     * @returns Mobius sum
     */
    mobiusAdd(a: number[], b: number[]): number[];
    /**
     * Mobius matrix-vector multiplication.
     *
     * M otimes_M v = tanh(||Mv|| / ||v|| * arctanh(||v||)) * Mv / ||Mv||
     *
     * This applies a matrix transformation in hyperbolic space.
     *
     * @param matrix - Transformation matrix
     * @param vec - Vector in Poincare ball
     * @returns Transformed vector
     */
    mobiusMatVec(matrix: number[][], vec: number[]): number[];
    /**
     * Mobius scalar multiplication.
     *
     * r *_M x = tanh(r * arctanh(sqrt|c| * ||x||)) * x / (sqrt|c| * ||x||)
     *
     * @param r - Scalar multiplier
     * @param x - Point in Poincare ball
     * @returns Scaled point
     */
    mobiusScalarMul(r: number, x: number[]): number[];
    /**
     * Projects a point onto the hyperbolic manifold.
     *
     * For Poincare: Ensures ||x|| < maxNorm
     * For Lorentz: Ensures x is on the hyperboloid
     * For Klein: Ensures ||x|| < 1
     * For Half-space: Ensures last coordinate > eps
     *
     * @param point - Point to project
     * @returns Point on the manifold
     */
    projectToManifold(point: number[]): number[];
    /**
     * Projects onto the Poincare ball (||x|| < maxNorm).
     */
    private projectToPoincare;
    /**
     * Projects onto the Lorentz hyperboloid.
     * Ensures <x,x>_L = -1/c
     */
    private projectToLorentz;
    /**
     * Projects onto the Klein disk (||x|| < 1).
     */
    private projectToKlein;
    /**
     * Projects onto the half-space (last coordinate > eps).
     */
    private projectToHalfSpace;
    /**
     * Projects a vector onto the tangent space at a given base point.
     *
     * @param base - Base point on the manifold
     * @param vec - Vector to project
     * @returns Vector in the tangent space
     */
    projectToTangent(base: number[], vec: number[]): number[];
    /**
     * Projects onto the Lorentz tangent space.
     * Tangent vectors must satisfy <p, v>_L = 0.
     */
    private projectToLorentzTangent;
    /**
     * Converts a point from Poincare ball to Lorentz hyperboloid.
     *
     * Lorentz: (x0, x1, ..., xn) where x0 is the time component
     * x0 = (1 + |c| * ||p||^2) / (1 - |c| * ||p||^2)
     * xi = 2 * sqrt|c| * pi / (1 - |c| * ||p||^2)
     *
     * @param poincare - Point in Poincare ball
     * @returns Point on Lorentz hyperboloid
     */
    toLorentz(poincare: number[]): number[];
    /**
     * Converts a point from Lorentz hyperboloid to Poincare ball.
     *
     * pi = xi / (sqrt|c| * (x0 + 1))
     *
     * @param lorentz - Point on Lorentz hyperboloid
     * @returns Point in Poincare ball
     */
    toPoincare(lorentz: number[]): number[];
    /**
     * Converts a point from Klein disk to Poincare ball.
     *
     * pi = ki / (1 + sqrt(1 - |c| * ||k||^2))
     *
     * @param klein - Point in Klein disk
     * @returns Point in Poincare ball
     */
    kleinToPoincare(klein: number[]): number[];
    /**
     * Converts a point from Poincare ball to Klein disk.
     *
     * ki = 2 * pi / (1 + |c| * ||p||^2)
     *
     * @param poincare - Point in Poincare ball
     * @returns Point in Klein disk
     */
    poincareToKlein(poincare: number[]): number[];
    /**
     * Converts a tangent vector from Klein to Poincare.
     */
    private kleinTangentToPoincare;
    /**
     * Converts a tangent vector from Poincare to Klein.
     */
    private poincareTangentToKlein;
    /**
     * Converts a point from Poincare ball to half-space model.
     *
     * @param poincare - Point in Poincare ball
     * @returns Point in half-space model
     */
    poincareToHalfSpace(poincare: number[]): number[];
    /**
     * Converts a point from half-space model to Poincare ball.
     *
     * @param halfSpace - Point in half-space model
     * @returns Point in Poincare ball
     */
    halfSpaceToPoincare(halfSpace: number[]): number[];
    /**
     * Computes the geodesic midpoint of two points.
     *
     * @param a - First point
     * @param b - Second point
     * @returns Midpoint on the geodesic
     */
    midpoint(a: number[], b: number[]): number[];
    /**
     * Computes the Frechet mean (centroid) of multiple points.
     *
     * Uses iterative gradient descent on the sum of squared distances.
     *
     * @param points - Array of points
     * @param maxIter - Maximum iterations
     * @param tol - Convergence tolerance
     * @returns Frechet mean
     */
    centroid(points: number[][], maxIter?: number, tol?: number): number[];
    /**
     * Parallel transports a tangent vector along a geodesic.
     *
     * @param vector - Tangent vector to transport
     * @param start - Starting point
     * @param end - Ending point
     * @returns Transported vector at the end point
     */
    parallelTransport(vector: number[], start: number[], end: number[]): number[];
    /**
     * Parallel transport in Poincare ball.
     */
    private poincareParallelTransport;
    /**
     * Parallel transport in Lorentz model.
     */
    private lorentzParallelTransport;
    /**
     * Computes a point along the geodesic from a to b at parameter t.
     *
     * @param a - Starting point
     * @param b - Ending point
     * @param t - Parameter in [0, 1]
     * @returns Point on geodesic
     */
    geodesic(a: number[], b: number[], t: number): number[];
    /**
     * Computes the conformal factor (lambda) at a point in Poincare ball.
     *
     * lambda_p = 2 / (1 - |c| * ||p||^2)
     *
     * @param point - Point in Poincare ball
     * @returns Conformal factor
     */
    conformalFactor(point: number[]): number;
}
/**
 * SQL function call builder for RuVector hyperbolic operations.
 */
export declare class HyperbolicSQL {
    /**
     * Generates SQL for Poincare distance computation.
     *
     * @param column - Vector column name
     * @param query - Query vector
     * @param curvature - Curvature parameter
     * @returns SQL expression
     */
    static poincareDistance(column: string, query: number[], curvature: number): string;
    /**
     * Generates SQL for Lorentz distance computation.
     *
     * @param column - Vector column name
     * @param query - Query vector (with time component first)
     * @param curvature - Curvature parameter
     * @returns SQL expression
     */
    static lorentzDistance(column: string, query: number[], curvature: number): string;
    /**
     * Generates SQL for exponential map.
     *
     * @param baseColumn - Base point column
     * @param tangentColumn - Tangent vector column
     * @param model - Hyperbolic model
     * @param curvature - Curvature parameter
     * @returns SQL expression
     */
    static expMap(baseColumn: string, tangentColumn: string, model: HyperbolicModel, curvature: number): string;
    /**
     * Generates SQL for logarithmic map.
     *
     * @param baseColumn - Base point column
     * @param targetColumn - Target point column
     * @param model - Hyperbolic model
     * @param curvature - Curvature parameter
     * @returns SQL expression
     */
    static logMap(baseColumn: string, targetColumn: string, model: HyperbolicModel, curvature: number): string;
    /**
     * Generates SQL for Mobius addition.
     *
     * @param aColumn - First point column
     * @param bColumn - Second point column
     * @param curvature - Curvature parameter
     * @returns SQL expression
     */
    static mobiusAdd(aColumn: string, bColumn: string, curvature: number): string;
    /**
     * Generates SQL for Mobius matrix-vector multiplication.
     *
     * @param matrixColumn - Matrix column
     * @param vectorColumn - Vector column
     * @param curvature - Curvature parameter
     * @returns SQL expression
     */
    static mobiusMatVec(matrixColumn: string, vectorColumn: string, curvature: number): string;
    /**
     * Generates SQL for parallel transport.
     *
     * @param vectorColumn - Vector to transport
     * @param startColumn - Starting point
     * @param endColumn - Ending point
     * @param model - Hyperbolic model
     * @param curvature - Curvature parameter
     * @returns SQL expression
     */
    static parallelTransport(vectorColumn: string, startColumn: string, endColumn: string, model: HyperbolicModel, curvature: number): string;
    /**
     * Generates SQL for computing hyperbolic centroid.
     *
     * @param column - Vector column name
     * @param model - Hyperbolic model
     * @param curvature - Curvature parameter
     * @returns SQL expression (aggregate function)
     */
    static centroid(column: string, model: HyperbolicModel, curvature: number): string;
    /**
     * Generates SQL for model conversion (Poincare to Lorentz).
     *
     * @param column - Vector column
     * @param curvature - Curvature parameter
     * @returns SQL expression
     */
    static poincareToLorentz(column: string, curvature: number): string;
    /**
     * Generates SQL for model conversion (Lorentz to Poincare).
     *
     * @param column - Vector column
     * @param curvature - Curvature parameter
     * @returns SQL expression
     */
    static lorentzToPoincare(column: string, curvature: number): string;
    /**
     * Generates SQL for hyperbolic nearest neighbor search.
     *
     * @param tableName - Table name
     * @param vectorColumn - Vector column name
     * @param query - Query vector
     * @param k - Number of neighbors
     * @param model - Hyperbolic model
     * @param curvature - Curvature parameter
     * @param whereClause - Optional WHERE clause
     * @returns Complete SQL query
     */
    static nearestNeighbors(tableName: string, vectorColumn: string, query: number[], k: number, model: HyperbolicModel, curvature: number, whereClause?: string): string;
    /**
     * Generates SQL for creating a hyperbolic embedding column.
     *
     * @param tableName - Table name
     * @param columnName - New column name
     * @param dimension - Vector dimension
     * @param model - Hyperbolic model
     * @returns SQL statement
     */
    static createColumn(tableName: string, columnName: string, dimension: number, model: HyperbolicModel): string;
    /**
     * Generates SQL for batch hyperbolic distance computation.
     *
     * @param tableName - Table name
     * @param vectorColumn - Vector column name
     * @param queries - Array of query vectors
     * @param k - Number of neighbors per query
     * @param model - Hyperbolic model
     * @param curvature - Curvature parameter
     * @returns SQL query using LATERAL join
     */
    static batchNearestNeighbors(tableName: string, vectorColumn: string, queries: number[][], k: number, model: HyperbolicModel, curvature: number): string;
}
/**
 * HyperbolicBatchProcessor handles batch operations on hyperbolic embeddings.
 */
export declare class HyperbolicBatchProcessor {
    private readonly space;
    constructor(model: HyperbolicModel, curvature?: number);
    /**
     * Computes distances from a query point to multiple target points.
     *
     * @param query - Query point
     * @param targets - Array of target points
     * @returns Array of distances
     */
    batchDistance(query: number[], targets: number[][]): number[];
    /**
     * Applies exponential map to multiple tangent vectors from a base point.
     *
     * @param base - Base point
     * @param tangents - Array of tangent vectors
     * @returns Array of resulting points
     */
    batchExpMap(base: number[], tangents: number[][]): number[][];
    /**
     * Applies logarithmic map from a base point to multiple target points.
     *
     * @param base - Base point
     * @param targets - Array of target points
     * @returns Array of tangent vectors
     */
    batchLogMap(base: number[], targets: number[][]): number[][];
    /**
     * Projects multiple points onto the manifold.
     *
     * @param points - Array of points to project
     * @returns Array of projected points
     */
    batchProject(points: number[][]): number[][];
    /**
     * Converts multiple points between models.
     *
     * @param points - Array of points
     * @param fromModel - Source model
     * @param toModel - Target model
     * @returns Array of converted points
     */
    batchConvert(points: number[][], fromModel: HyperbolicModel, toModel: HyperbolicModel): number[][];
    /**
     * Performs k-nearest neighbor search in hyperbolic space.
     *
     * @param query - Query point
     * @param points - Array of candidate points with IDs
     * @param k - Number of neighbors
     * @returns K nearest neighbors sorted by distance
     */
    knnSearch(query: number[], points: Array<{
        id: string | number;
        point: number[];
        metadata?: Record<string, unknown>;
    }>, k: number): HyperbolicSearchResult[];
    /**
     * Computes the centroid of a set of points.
     *
     * @param points - Array of points
     * @param maxIter - Maximum iterations for iterative refinement
     * @returns Centroid point
     */
    computeCentroid(points: number[][], maxIter?: number): number[];
    /**
     * Interpolates along geodesics between pairs of points.
     *
     * @param pairs - Array of [start, end] point pairs
     * @param t - Interpolation parameter (0 = start, 1 = end)
     * @returns Array of interpolated points
     */
    batchGeodesic(pairs: [number[], number[]][], t: number): number[][];
    /**
     * Performs Mobius addition on pairs of points.
     *
     * @param pairs - Array of [a, b] point pairs
     * @returns Array of Mobius sums
     */
    batchMobiusAdd(pairs: [number[], number[]][]): number[][];
}
/**
 * HierarchyEmbedder embeds tree-structured data in hyperbolic space.
 *
 * Useful for:
 * - Taxonomies (biological, product categories)
 * - Organizational charts
 * - File system hierarchies
 * - Knowledge graphs with hierarchical relations
 */
export declare class HierarchyEmbedder {
    private readonly space;
    private readonly dimension;
    constructor(dimension: number, model?: HyperbolicModel, curvature?: number);
    /**
     * Embeds a tree structure into hyperbolic space.
     *
     * Root is placed at the origin, children are placed along geodesics.
     *
     * @param tree - Tree structure with id, children, and optional data
     * @param angularSpread - Angular spread for children (default: 2*PI)
     * @returns Map of node IDs to embeddings
     */
    embedTree<T extends {
        id: string;
        children?: T[];
        data?: unknown;
    }>(tree: T, angularSpread?: number): Map<string, number[]>;
    private embedNode;
    /**
     * Gets the hyperbolic space instance for additional operations.
     */
    getSpace(): HyperbolicSpace;
}
/**
 * Recursive tree node interface for embedding.
 */
export interface TreeNode {
    id: string;
    children?: TreeNode[];
    data?: unknown;
}
/**
 * ASTEmbedder embeds Abstract Syntax Trees in hyperbolic space.
 *
 * Preserves the hierarchical structure of code, enabling:
 * - Similar code search
 * - Code clone detection
 * - Structural diff operations
 */
export declare class ASTEmbedder extends HierarchyEmbedder {
    /**
     * Embeds an AST node structure.
     *
     * @param ast - AST with type, children, and optional metadata
     * @returns Map of node paths to embeddings
     */
    embedAST(ast: ASTNode): Map<string, number[]>;
    private astToTree;
}
/**
 * AST node structure for embedding.
 */
export interface ASTNode {
    /** Node type (e.g., 'FunctionDeclaration', 'IfStatement') */
    type: string;
    /** Optional value (for literals, identifiers) */
    value?: unknown;
    /** Child nodes */
    children?: ASTNode[];
    /** Source location */
    location?: {
        start: number;
        end: number;
    };
}
/**
 * DependencyGraphEmbedder embeds package/module dependency graphs.
 *
 * Captures both direct and transitive dependencies in hyperbolic space.
 */
export declare class DependencyGraphEmbedder {
    private readonly space;
    private readonly dimension;
    constructor(dimension: number, model?: HyperbolicModel, curvature?: number);
    /**
     * Embeds a dependency graph.
     *
     * @param graph - Map of package names to their dependencies
     * @param root - Optional root package (placed at origin)
     * @returns Map of package names to embeddings
     */
    embedDependencyGraph(graph: Map<string, string[]>, root?: string): Map<string, number[]>;
    private findRoots;
    private embedFromRoot;
    /**
     * Computes the dependency distance between two packages.
     *
     * @param a - First package name
     * @param b - Second package name
     * @param embeddings - Pre-computed embeddings
     * @returns Hyperbolic distance
     */
    dependencyDistance(a: string, b: string, embeddings: Map<string, number[]>): number;
    /**
     * Gets the hyperbolic space instance.
     */
    getSpace(): HyperbolicSpace;
}
/**
 * Creates a HyperbolicSpace instance from configuration.
 *
 * @param config - Hyperbolic space configuration
 * @returns Configured HyperbolicSpace instance
 */
export declare function createHyperbolicSpace(config: HyperbolicSpaceConfig): HyperbolicSpace;
/**
 * Creates a HyperbolicSpace instance from HyperbolicEmbedding type.
 *
 * @param embedding - Hyperbolic embedding configuration
 * @returns Configured HyperbolicSpace instance
 */
export declare function fromEmbeddingConfig(embedding: HyperbolicEmbedding): HyperbolicSpace;
/**
 * Validates that a point is valid for the given hyperbolic model.
 *
 * @param point - Point to validate
 * @param model - Hyperbolic model
 * @param curvature - Curvature parameter
 * @returns True if valid
 */
export declare function validatePoint(point: number[], model: HyperbolicModel, curvature: number): boolean;
export type { HyperbolicModel, HyperbolicEmbedding, HyperbolicInput, HyperbolicOutput, HyperbolicOperation, HyperbolicParams, HyperbolicDistance, } from './types.js';
//# sourceMappingURL=hyperbolic.d.ts.map