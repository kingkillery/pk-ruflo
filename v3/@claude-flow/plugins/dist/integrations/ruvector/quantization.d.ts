/**
 * RuVector PostgreSQL Bridge - Vector Quantization Module
 *
 * Comprehensive vector quantization for memory reduction:
 * - Scalar Quantization (Int8): 4x memory reduction
 * - Binary Quantization: 32x memory reduction
 * - Product Quantization (PQ): High compression with codebooks
 * - Optimized Product Quantization (OPQ): PQ with learned rotation
 *
 * @module @claude-flow/plugins/integrations/ruvector/quantization
 * @version 1.0.0
 */
/**
 * Quantization type options.
 */
export type QuantizationType = 'scalar' | 'binary' | 'pq' | 'opq';
/**
 * Base interface for all quantizers.
 */
export interface IQuantizer {
    /** Quantization type */
    readonly type: QuantizationType;
    /** Original vector dimensions */
    readonly dimensions: number;
    /** Quantize a batch of vectors */
    quantize(vectors: number[][]): Uint8Array[] | Int8Array[];
    /** Dequantize back to float vectors (lossy) */
    dequantize(quantized: Uint8Array[] | Int8Array[]): number[][];
    /** Get compression ratio */
    getCompressionRatio(): number;
    /** Get memory reduction string (e.g., "4x") */
    getMemoryReduction(): string;
}
/**
 * Options for scalar quantization.
 */
export interface ScalarQuantizationOptions {
    /** Vector dimensions */
    dimensions: number;
    /** Minimum value for calibration (auto-computed if not provided) */
    minValue?: number;
    /** Maximum value for calibration (auto-computed if not provided) */
    maxValue?: number;
    /** Use symmetric quantization around zero */
    symmetric?: boolean;
    /** Number of bits for quantization (default: 8) */
    bits?: number;
}
/**
 * Options for binary quantization.
 */
export interface BinaryQuantizationOptions {
    /** Vector dimensions */
    dimensions: number;
    /** Threshold for binarization (default: 0, use sign) */
    threshold?: number;
    /** Use learned thresholds per dimension */
    learnedThresholds?: number[];
}
/**
 * Options for product quantization.
 */
export interface ProductQuantizationOptions {
    /** Vector dimensions */
    dimensions: number;
    /** Number of subvectors (M) - must divide dimensions evenly */
    numSubvectors: number;
    /** Number of centroids per subvector (K) - typically 256 */
    numCentroids: number;
    /** Maximum iterations for k-means training */
    maxIterations?: number;
    /** Convergence tolerance */
    tolerance?: number;
    /** Random seed for reproducibility */
    seed?: number;
}
/**
 * Options for optimized product quantization.
 */
export interface OptimizedProductQuantizationOptions extends ProductQuantizationOptions {
    /** Number of OPQ iterations */
    opqIterations?: number;
    /** Learning rate for rotation optimization */
    learningRate?: number;
}
/**
 * General quantization options union type.
 */
export type QuantizationOptions = ScalarQuantizationOptions | BinaryQuantizationOptions | ProductQuantizationOptions | OptimizedProductQuantizationOptions;
/**
 * Statistics from quantization operations.
 */
export interface QuantizationStats {
    /** Compression ratio (original size / compressed size) */
    compressionRatio: number;
    /** Memory reduction string (e.g., "4x", "32x") */
    memoryReduction: string;
    /** Recall@10 for approximate search (0-1) */
    recallAt10: number;
    /** Search speedup compared to exact search */
    searchSpeedup: number;
    /** Mean squared error from quantization */
    mse?: number;
    /** Training time in milliseconds */
    trainingTimeMs?: number;
}
/**
 * Calibration data for scalar quantization.
 */
interface CalibrationData {
    minValue: number;
    maxValue: number;
    scale: number;
    zeroPoint: number;
}
/**
 * Codebook for product quantization.
 */
interface Codebook {
    /** Centroids [numCentroids, subvectorDim] */
    centroids: number[][];
    /** Assignment counts for statistics */
    counts: number[];
}
/**
 * ScalarQuantizer implements per-dimension scalar quantization.
 *
 * Quantizes float32 vectors to int8 for 4x memory reduction.
 * Supports symmetric and asymmetric quantization schemes.
 *
 * @example
 * ```typescript
 * const quantizer = new ScalarQuantizer({ dimensions: 128 });
 * quantizer.calibrate(trainingVectors);
 * const quantized = quantizer.quantize(vectors);
 * const reconstructed = quantizer.dequantize(quantized);
 * ```
 */
export declare class ScalarQuantizer implements IQuantizer {
    readonly type: QuantizationType;
    readonly dimensions: number;
    private calibration;
    private readonly symmetric;
    private readonly bits;
    private readonly qmin;
    private readonly qmax;
    private isCalibrated;
    constructor(options: ScalarQuantizationOptions);
    /**
     * Calibrates the quantizer using sample vectors.
     *
     * @param samples - Representative vectors for calibration
     */
    calibrate(samples: number[][]): void;
    private computeCalibration;
    /**
     * Quantizes float32 vectors to int8.
     *
     * @param vectors - Input vectors
     * @returns Quantized int8 arrays
     */
    quantize(vectors: number[][]): Int8Array[];
    /**
     * Dequantizes int8 arrays back to float32 vectors.
     *
     * @param quantized - Quantized int8 arrays
     * @returns Reconstructed float vectors (lossy)
     */
    dequantize(quantized: Int8Array[]): number[][];
    /**
     * Computes approximate distance using quantized vectors.
     *
     * @param a - First quantized vector
     * @param b - Second quantized vector
     * @returns Approximate Euclidean distance
     */
    quantizedDistance(a: Int8Array, b: Int8Array): number;
    getCompressionRatio(): number;
    getMemoryReduction(): string;
    /**
     * Gets the current calibration data.
     */
    getCalibration(): CalibrationData;
    /**
     * Sets calibration data directly.
     */
    setCalibration(calibration: CalibrationData): void;
}
/**
 * BinaryQuantizer implements binary quantization for extreme compression.
 *
 * Quantizes float32 vectors to binary (1 bit per dimension) for 32x memory reduction.
 * Uses Hamming distance for fast comparison.
 *
 * @example
 * ```typescript
 * const quantizer = new BinaryQuantizer({ dimensions: 128 });
 * const quantized = quantizer.quantize(vectors);
 * const distance = quantizer.hammingDistance(quantized[0], quantized[1]);
 * ```
 */
export declare class BinaryQuantizer implements IQuantizer {
    readonly type: QuantizationType;
    readonly dimensions: number;
    private threshold;
    private learnedThresholds;
    private readonly bytesPerVector;
    constructor(options: BinaryQuantizationOptions);
    /**
     * Learns optimal thresholds per dimension from training data.
     *
     * @param samples - Training vectors
     */
    learnThresholds(samples: number[][]): void;
    /**
     * Quantizes float32 vectors to binary.
     *
     * @param vectors - Input vectors
     * @returns Binary quantized arrays (packed bits)
     */
    quantize(vectors: number[][]): Uint8Array[];
    /**
     * Dequantizes binary arrays back to float vectors.
     * Note: This is highly lossy and mainly for debugging.
     *
     * @param quantized - Binary quantized arrays
     * @returns Reconstructed vectors (-1 or +1 per dimension)
     */
    dequantize(quantized: Uint8Array[]): number[][];
    /**
     * Computes Hamming distance between two binary vectors.
     *
     * @param a - First binary vector
     * @param b - Second binary vector
     * @returns Hamming distance (number of differing bits)
     */
    hammingDistance(a: Uint8Array, b: Uint8Array): number;
    /**
     * Two-stage search: binary filter + rerank with exact distances.
     *
     * @param query - Query vector (float)
     * @param candidates - Candidate vectors (float)
     * @param k - Number of results to return
     * @param filterRatio - Ratio of candidates to keep after binary filter (default: 10)
     * @returns Indices of top-k candidates after reranking
     */
    searchWithRerank(query: number[], candidates: number[][], k: number, filterRatio?: number): number[];
    /**
     * Batch Hamming distance computation.
     *
     * @param query - Query binary vector
     * @param candidates - Candidate binary vectors
     * @returns Array of Hamming distances
     */
    batchHammingDistance(query: Uint8Array, candidates: Uint8Array[]): number[];
    getCompressionRatio(): number;
    getMemoryReduction(): string;
}
/**
 * ProductQuantizer implements product quantization for high compression.
 *
 * Splits vectors into M subvectors and quantizes each to K centroids.
 * Memory: M * ceil(log2(K)) bits per vector (e.g., M=8, K=256 = 8 bytes)
 *
 * @example
 * ```typescript
 * const pq = new ProductQuantizer({
 *   dimensions: 128,
 *   numSubvectors: 8,
 *   numCentroids: 256
 * });
 * await pq.train(trainingVectors);
 * const codes = pq.encode(vectors);
 * const distances = pq.computeDistances(query, codes);
 * ```
 */
export declare class ProductQuantizer implements IQuantizer {
    readonly type: QuantizationType;
    readonly dimensions: number;
    readonly numSubvectors: number;
    readonly numCentroids: number;
    readonly subvectorDim: number;
    protected codebooks: Codebook[];
    protected isTrained: boolean;
    protected readonly maxIterations: number;
    protected readonly tolerance: number;
    protected readonly rng: () => number;
    constructor(options: ProductQuantizationOptions);
    /**
     * Trains codebooks from training data using k-means clustering.
     *
     * @param vectors - Training vectors
     */
    train(vectors: number[][]): Promise<void>;
    /**
     * Extracts the m-th subvector from all vectors.
     */
    protected extractSubvectors(vectors: number[][], m: number): number[][];
    /**
     * Trains a single codebook using k-means clustering.
     */
    protected trainCodebook(subvectors: number[][]): Promise<Codebook>;
    /**
     * K-means++ initialization for better centroid selection.
     */
    protected kmeansppInit(subvectors: number[][], k: number): number[][];
    /**
     * Finds the nearest centroid index for a subvector.
     */
    protected findNearestCentroid(subvector: number[], centroids: number[][]): number;
    /**
     * Encodes vectors to PQ codes.
     *
     * @param vectors - Input vectors
     * @returns PQ codes (one byte per subvector, assuming K=256)
     */
    encode(vectors: number[][]): Uint8Array[];
    /**
     * Implements IQuantizer interface - encodes vectors.
     */
    quantize(vectors: number[][]): Uint8Array[];
    /**
     * Decodes PQ codes back to approximate vectors.
     *
     * @param codes - PQ codes
     * @returns Reconstructed vectors
     */
    decode(codes: Uint8Array[]): number[][];
    /**
     * Implements IQuantizer interface - decodes vectors.
     */
    dequantize(quantized: Uint8Array[]): number[][];
    /**
     * Computes asymmetric distances from a query to encoded vectors.
     *
     * Asymmetric distance computation (ADC):
     * - Query is NOT quantized (exact)
     * - Database vectors are quantized (codes)
     * - Distance is computed using lookup tables
     *
     * @param query - Query vector (float)
     * @param codes - Database PQ codes
     * @returns Array of distances
     */
    computeDistances(query: number[], codes: Uint8Array[]): number[];
    /**
     * Builds distance lookup tables for asymmetric distance computation.
     */
    protected buildDistanceTables(query: number[]): number[][];
    /**
     * Computes symmetric distances between two sets of codes.
     *
     * @param codesA - First set of PQ codes
     * @param codesB - Second set of PQ codes
     * @returns Distance matrix
     */
    computeSymmetricDistances(codesA: Uint8Array[], codesB: Uint8Array[]): number[][];
    getCompressionRatio(): number;
    getMemoryReduction(): string;
    /**
     * Gets the trained codebooks.
     */
    getCodebooks(): Codebook[];
    /**
     * Sets codebooks directly (for loading pretrained).
     */
    setCodebooks(codebooks: Codebook[]): void;
    /**
     * Checks if the quantizer is trained.
     */
    get trained(): boolean;
}
/**
 * OptimizedProductQuantizer extends PQ with learned rotation.
 *
 * Learns an orthogonal rotation matrix to minimize quantization error.
 * The rotation decorrelates dimensions and distributes variance evenly.
 *
 * @example
 * ```typescript
 * const opq = new OptimizedProductQuantizer({
 *   dimensions: 128,
 *   numSubvectors: 8,
 *   numCentroids: 256,
 *   opqIterations: 10
 * });
 * await opq.trainWithRotation(trainingVectors);
 * const codes = opq.encode(vectors);
 * ```
 */
export declare class OptimizedProductQuantizer extends ProductQuantizer {
    readonly type: QuantizationType;
    private rotationMatrix;
    private readonly opqIterations;
    private readonly learningRate;
    constructor(options: OptimizedProductQuantizationOptions);
    /**
     * Trains the quantizer with rotation matrix optimization.
     *
     * @param vectors - Training vectors
     */
    trainWithRotation(vectors: number[][]): Promise<void>;
    /**
     * Rotates vectors using the learned rotation matrix.
     */
    private rotateVectors;
    /**
     * Updates the rotation matrix using Procrustes analysis.
     * Minimizes ||X - R * decode(encode(R^T * X))||^2
     */
    private updateRotation;
    /**
     * Computes gradient for rotation update.
     */
    private computeRotationGradient;
    /**
     * Orthogonalizes the rotation matrix using modified Gram-Schmidt.
     */
    private orthogonalize;
    /**
     * Encodes vectors with rotation.
     */
    encode(vectors: number[][]): Uint8Array[];
    /**
     * Decodes codes and applies inverse rotation.
     */
    decode(codes: Uint8Array[]): number[][];
    /**
     * Computes distances with rotation applied to query.
     */
    computeDistances(query: number[], codes: Uint8Array[]): number[];
    /**
     * Gets the rotation matrix.
     */
    getRotationMatrix(): number[][] | null;
    /**
     * Sets the rotation matrix directly.
     */
    setRotationMatrix(matrix: number[][]): void;
}
/**
 * QuantizationSQL generates SQL for quantized vector operations.
 *
 * Provides SQL statements for:
 * - Creating quantized storage tables
 * - Inserting quantized vectors
 * - Searching with quantized distances
 */
export declare class QuantizationSQL {
    /**
     * Generates SQL for creating a table with quantized vector storage.
     *
     * @param tableName - Table name
     * @param type - Quantization type
     * @param options - Quantization options
     * @returns CREATE TABLE SQL statement
     */
    static createQuantizedTable(tableName: string, type: QuantizationType, options?: {
        dimensions?: number;
        numSubvectors?: number;
        idType?: 'SERIAL' | 'BIGSERIAL' | 'UUID';
        additionalColumns?: string;
    }): string;
    /**
     * Generates SQL for inserting a quantized vector.
     *
     * @param tableName - Table name
     * @param type - Quantization type
     * @returns INSERT SQL template with placeholders
     */
    static insertQuantizedSQL(tableName: string, type: QuantizationType): string;
    /**
     * Generates SQL for batch insert of quantized vectors.
     *
     * @param tableName - Table name
     * @param type - Quantization type
     * @param count - Number of vectors
     * @returns Batch INSERT SQL
     */
    static batchInsertSQL(tableName: string, type: QuantizationType, count: number): string;
    /**
     * Generates SQL for scalar quantized search.
     *
     * @param tableName - Table name
     * @param k - Number of results
     * @param useReranking - Whether to rerank with original vectors
     * @returns Search SQL template
     */
    static scalarSearchSQL(tableName: string, k: number, useReranking?: boolean): string;
    /**
     * Generates SQL for binary quantized search with Hamming distance.
     *
     * @param tableName - Table name
     * @param k - Number of results
     * @param useReranking - Whether to rerank with original vectors
     * @returns Search SQL template
     */
    static binarySearchSQL(tableName: string, k: number, useReranking?: boolean): string;
    /**
     * Generates SQL for PQ search using distance lookup tables.
     *
     * @param tableName - Table name
     * @param k - Number of results
     * @param numSubvectors - Number of PQ subvectors
     * @param useReranking - Whether to rerank
     * @returns Search SQL template
     */
    static pqSearchSQL(tableName: string, k: number, numSubvectors?: number, useReranking?: boolean): string;
    /**
     * Generates SQL for creating PQ lookup tables.
     *
     * @param tableName - Lookup table name
     * @param numSubvectors - Number of subvectors (M)
     * @param numCentroids - Number of centroids (K)
     * @returns CREATE TABLE SQL for lookup tables
     */
    static createPQLookupTables(tableName: string, numSubvectors?: number, numCentroids?: number): string;
    /**
     * Generates SQL for inserting PQ codebooks.
     *
     * @param tableName - Base table name
     * @param codebooks - Trained codebooks
     * @returns INSERT SQL for codebooks
     */
    static insertCodebooksSQL(tableName: string, codebooks: Array<{
        centroids: number[][];
    }>): string;
    /**
     * Generates SQL function for computing PQ distance.
     *
     * @param functionName - Function name
     * @param numSubvectors - Number of subvectors
     * @returns CREATE FUNCTION SQL
     */
    static createPQDistanceFunction(functionName?: string, numSubvectors?: number): string;
    /**
     * Generates SQL for OPQ with rotation.
     *
     * @param tableName - Table name
     * @param dimensions - Vector dimensions
     * @returns SQL for rotation matrix storage
     */
    static createOPQRotationTable(tableName: string, dimensions: number): string;
    /**
     * Generates SQL for quantization statistics view.
     *
     * @param tableName - Base table name
     * @returns CREATE VIEW SQL
     */
    static createStatsView(tableName: string): string;
}
/**
 * Creates a quantizer based on the specified type.
 *
 * @param type - Quantization type
 * @param options - Type-specific options
 * @returns Configured quantizer instance
 *
 * @example
 * ```typescript
 * const scalar = createQuantizer('scalar', { dimensions: 128 });
 * const binary = createQuantizer('binary', { dimensions: 128 });
 * const pq = createQuantizer('pq', { dimensions: 128, numSubvectors: 8, numCentroids: 256 });
 * ```
 */
export declare function createQuantizer(type: 'scalar', options: ScalarQuantizationOptions): ScalarQuantizer;
export declare function createQuantizer(type: 'binary', options: BinaryQuantizationOptions): BinaryQuantizer;
export declare function createQuantizer(type: 'pq', options: ProductQuantizationOptions): ProductQuantizer;
export declare function createQuantizer(type: 'opq', options: OptimizedProductQuantizationOptions): OptimizedProductQuantizer;
export declare function createQuantizer(type: QuantizationType, options?: QuantizationOptions): IQuantizer;
/**
 * Computes quantization statistics by comparing original and reconstructed vectors.
 *
 * @param original - Original vectors
 * @param reconstructed - Reconstructed vectors after quantization
 * @param quantizer - The quantizer used
 * @returns Quantization statistics
 */
export declare function computeQuantizationStats(original: number[][], reconstructed: number[][], quantizer: IQuantizer): QuantizationStats;
/**
 * Serializes a quantizer to JSON for persistence.
 *
 * @param quantizer - Quantizer to serialize
 * @returns JSON-serializable object
 */
export declare function serializeQuantizer(quantizer: IQuantizer): Record<string, unknown>;
/**
 * Deserializes a quantizer from JSON.
 *
 * @param data - Serialized quantizer data
 * @returns Restored quantizer instance
 */
export declare function deserializeQuantizer(data: Record<string, unknown>): IQuantizer;
/**
 * Default configurations for different use cases.
 */
export declare const QUANTIZATION_PRESETS: {
    /** Fast search with good accuracy (scalar int8) */
    readonly balanced: {
        readonly type: "scalar";
        readonly options: {
            readonly dimensions: 128;
            readonly symmetric: true;
        };
    };
    /** Maximum compression (binary) */
    readonly maxCompression: {
        readonly type: "binary";
        readonly options: {
            readonly dimensions: 128;
            readonly threshold: 0;
        };
    };
    /** High accuracy with compression (PQ) */
    readonly highAccuracy: {
        readonly type: "pq";
        readonly options: {
            readonly dimensions: 128;
            readonly numSubvectors: 16;
            readonly numCentroids: 256;
        };
    };
    /** Best accuracy (OPQ) */
    readonly bestAccuracy: {
        readonly type: "opq";
        readonly options: {
            readonly dimensions: 128;
            readonly numSubvectors: 16;
            readonly numCentroids: 256;
            readonly opqIterations: 10;
        };
    };
};
/**
 * Memory reduction factors for each quantization type.
 */
export declare const MEMORY_REDUCTION: {
    readonly scalar: 4;
    readonly binary: 32;
    readonly pq: 16;
    readonly opq: 16;
};
export {};
//# sourceMappingURL=quantization.d.ts.map