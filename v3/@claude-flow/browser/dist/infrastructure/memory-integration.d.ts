/**
 * @claude-flow/browser - Memory Integration
 * Persistent memory storage with HNSW semantic search for browser patterns
 */
import type { BrowserTrajectory, Snapshot } from '../domain/types.js';
export interface BrowserMemoryEntry {
    id: string;
    type: 'trajectory' | 'pattern' | 'snapshot' | 'session' | 'error';
    key: string;
    value: Record<string, unknown>;
    metadata: {
        sessionId: string;
        url?: string;
        goal?: string;
        success?: boolean;
        duration?: number;
        timestamp: string;
        embedding?: number[];
    };
}
export interface MemorySearchResult {
    entry: BrowserMemoryEntry;
    score: number;
    distance: number;
}
export interface MemoryStats {
    totalEntries: number;
    byType: Record<string, number>;
    bySession: Record<string, number>;
    avgEmbeddingDim: number;
    indexSize: number;
}
export interface IMemoryAdapter {
    store(entry: BrowserMemoryEntry): Promise<void>;
    retrieve(key: string): Promise<BrowserMemoryEntry | null>;
    search(query: string, options?: MemorySearchOptions): Promise<MemorySearchResult[]>;
    delete(key: string): Promise<boolean>;
    list(filter?: MemoryFilter): Promise<BrowserMemoryEntry[]>;
    getStats(): Promise<MemoryStats>;
}
export interface MemorySearchOptions {
    topK?: number;
    minScore?: number;
    type?: BrowserMemoryEntry['type'];
    sessionId?: string;
    namespace?: string;
}
export interface MemoryFilter {
    type?: BrowserMemoryEntry['type'];
    sessionId?: string;
    startTime?: string;
    endTime?: string;
    success?: boolean;
}
/**
 * Adapter for claude-flow memory system with HNSW indexing
 */
export declare class ClaudeFlowMemoryAdapter implements IMemoryAdapter {
    private namespace;
    private cache;
    private embeddingCache;
    constructor(namespace?: string);
    /**
     * Store a browser memory entry with optional embedding
     */
    store(entry: BrowserMemoryEntry): Promise<void>;
    /**
     * Retrieve a specific memory entry
     */
    retrieve(key: string): Promise<BrowserMemoryEntry | null>;
    /**
     * Semantic search using HNSW index (falls back to keyword search)
     */
    search(query: string, options?: MemorySearchOptions): Promise<MemorySearchResult[]>;
    /**
     * Delete a memory entry
     */
    delete(key: string): Promise<boolean>;
    /**
     * List entries with optional filters
     */
    list(filter?: MemoryFilter): Promise<BrowserMemoryEntry[]>;
    /**
     * Get memory statistics
     */
    getStats(): Promise<MemoryStats>;
    /**
     * Generate text for embedding from entry
     */
    private generateEmbeddingText;
    /**
     * Simple hash for embedding placeholder (real implementation would use ONNX)
     */
    private simpleHash;
}
/**
 * High-level memory manager for browser automation
 */
export declare class BrowserMemoryManager {
    private adapter;
    private sessionId;
    constructor(sessionId: string, adapter?: IMemoryAdapter);
    /**
     * Store a completed trajectory
     */
    storeTrajectory(trajectory: BrowserTrajectory): Promise<void>;
    /**
     * Store a learned pattern
     */
    storePattern(patternId: string, goal: string, steps: Array<{
        action: string;
        selector?: string;
        value?: string;
    }>, success: boolean): Promise<void>;
    /**
     * Store a snapshot for later retrieval
     */
    storeSnapshot(snapshotId: string, snapshot: Snapshot): Promise<void>;
    /**
     * Store an error for learning
     */
    storeError(errorId: string, error: Error, context: {
        action?: string;
        selector?: string;
        url?: string;
    }): Promise<void>;
    /**
     * Find similar trajectories for a given goal
     */
    findSimilarTrajectories(goal: string, topK?: number): Promise<BrowserTrajectory[]>;
    /**
     * Find patterns for a given goal
     */
    findPatterns(goal: string, successfulOnly?: boolean): Promise<MemorySearchResult[]>;
    /**
     * Get session memory stats
     */
    getSessionStats(): Promise<{
        trajectories: number;
        patterns: number;
        snapshots: number;
        errors: number;
        successRate: number;
    }>;
    private calculateDuration;
}
export declare function getMemoryAdapter(): IMemoryAdapter;
export declare function createMemoryManager(sessionId: string): BrowserMemoryManager;
//# sourceMappingURL=memory-integration.d.ts.map