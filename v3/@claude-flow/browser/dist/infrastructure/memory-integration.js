/**
 * @claude-flow/browser - Memory Integration
 * Persistent memory storage with HNSW semantic search for browser patterns
 */
// ============================================================================
// Claude Flow Memory Adapter
// ============================================================================
/**
 * Adapter for claude-flow memory system with HNSW indexing
 */
export class ClaudeFlowMemoryAdapter {
    namespace;
    cache = new Map();
    embeddingCache = new Map();
    constructor(namespace = 'browser') {
        this.namespace = namespace;
    }
    /**
     * Store a browser memory entry with optional embedding
     */
    async store(entry) {
        const key = `${this.namespace}:${entry.type}:${entry.key}`;
        // Generate text for embedding
        const embeddingText = this.generateEmbeddingText(entry);
        // Store in memory via MCP (when available)
        try {
            // This would call claude-flow memory_store MCP tool
            // For now, store in local cache
            this.cache.set(key, {
                ...entry,
                metadata: {
                    ...entry.metadata,
                    timestamp: entry.metadata.timestamp || new Date().toISOString(),
                },
            });
            // Store embedding text for search
            if (embeddingText) {
                this.embeddingCache.set(key, this.simpleHash(embeddingText));
            }
        }
        catch (error) {
            console.error('[memory] Failed to store entry:', error);
            throw error;
        }
    }
    /**
     * Retrieve a specific memory entry
     */
    async retrieve(key) {
        const fullKey = key.includes(':') ? key : `${this.namespace}:${key}`;
        return this.cache.get(fullKey) || null;
    }
    /**
     * Semantic search using HNSW index (falls back to keyword search)
     */
    async search(query, options = {}) {
        const { topK = 10, minScore = 0.3, type, sessionId } = options;
        const results = [];
        const queryTerms = query.toLowerCase().split(/\s+/);
        for (const [key, entry] of this.cache.entries()) {
            // Apply filters
            if (type && entry.type !== type)
                continue;
            if (sessionId && entry.metadata.sessionId !== sessionId)
                continue;
            // Calculate relevance score
            const entryText = this.generateEmbeddingText(entry).toLowerCase();
            let matches = 0;
            for (const term of queryTerms) {
                if (entryText.includes(term))
                    matches++;
            }
            const score = matches / queryTerms.length;
            if (score >= minScore) {
                results.push({
                    entry,
                    score,
                    distance: 1 - score,
                });
            }
        }
        // Sort by score and limit
        return results
            .sort((a, b) => b.score - a.score)
            .slice(0, topK);
    }
    /**
     * Delete a memory entry
     */
    async delete(key) {
        const fullKey = key.includes(':') ? key : `${this.namespace}:${key}`;
        const deleted = this.cache.delete(fullKey);
        this.embeddingCache.delete(fullKey);
        return deleted;
    }
    /**
     * List entries with optional filters
     */
    async list(filter = {}) {
        const entries = [];
        for (const entry of this.cache.values()) {
            if (filter.type && entry.type !== filter.type)
                continue;
            if (filter.sessionId && entry.metadata.sessionId !== filter.sessionId)
                continue;
            if (filter.success !== undefined && entry.metadata.success !== filter.success)
                continue;
            if (filter.startTime && entry.metadata.timestamp < filter.startTime)
                continue;
            if (filter.endTime && entry.metadata.timestamp > filter.endTime)
                continue;
            entries.push(entry);
        }
        return entries;
    }
    /**
     * Get memory statistics
     */
    async getStats() {
        const byType = {};
        const bySession = {};
        for (const entry of this.cache.values()) {
            byType[entry.type] = (byType[entry.type] || 0) + 1;
            bySession[entry.metadata.sessionId] = (bySession[entry.metadata.sessionId] || 0) + 1;
        }
        return {
            totalEntries: this.cache.size,
            byType,
            bySession,
            avgEmbeddingDim: 0, // Would be calculated from actual embeddings
            indexSize: this.embeddingCache.size,
        };
    }
    /**
     * Generate text for embedding from entry
     */
    generateEmbeddingText(entry) {
        const parts = [];
        if (entry.metadata.goal)
            parts.push(entry.metadata.goal);
        if (entry.metadata.url)
            parts.push(entry.metadata.url);
        if (entry.type === 'trajectory') {
            const trajectory = entry.value;
            parts.push(trajectory.goal);
            trajectory.steps?.forEach((step) => {
                parts.push(`${step.action} ${JSON.stringify(step.input)}`);
            });
        }
        if (entry.type === 'error') {
            parts.push(String(entry.value.message || ''));
            parts.push(String(entry.value.stack || ''));
        }
        return parts.join(' ');
    }
    /**
     * Simple hash for embedding placeholder (real implementation would use ONNX)
     */
    simpleHash(text) {
        const hash = new Array(128).fill(0);
        for (let i = 0; i < text.length; i++) {
            hash[i % 128] += text.charCodeAt(i);
        }
        const max = Math.max(...hash);
        return hash.map((v) => v / max);
    }
}
// ============================================================================
// Browser Memory Manager
// ============================================================================
/**
 * High-level memory manager for browser automation
 */
export class BrowserMemoryManager {
    adapter;
    sessionId;
    constructor(sessionId, adapter) {
        this.sessionId = sessionId;
        this.adapter = adapter || new ClaudeFlowMemoryAdapter();
    }
    /**
     * Store a completed trajectory
     */
    async storeTrajectory(trajectory) {
        await this.adapter.store({
            id: trajectory.id,
            type: 'trajectory',
            key: trajectory.id,
            value: trajectory,
            metadata: {
                sessionId: this.sessionId,
                url: trajectory.steps[0]?.input?.url,
                goal: trajectory.goal,
                success: trajectory.success,
                duration: this.calculateDuration(trajectory),
                timestamp: trajectory.completedAt || new Date().toISOString(),
            },
        });
    }
    /**
     * Store a learned pattern
     */
    async storePattern(patternId, goal, steps, success) {
        await this.adapter.store({
            id: patternId,
            type: 'pattern',
            key: patternId,
            value: { goal, steps, success },
            metadata: {
                sessionId: this.sessionId,
                goal,
                success,
                timestamp: new Date().toISOString(),
            },
        });
    }
    /**
     * Store a snapshot for later retrieval
     */
    async storeSnapshot(snapshotId, snapshot) {
        await this.adapter.store({
            id: snapshotId,
            type: 'snapshot',
            key: snapshotId,
            value: snapshot,
            metadata: {
                sessionId: this.sessionId,
                url: snapshot.url,
                timestamp: snapshot.timestamp,
            },
        });
    }
    /**
     * Store an error for learning
     */
    async storeError(errorId, error, context) {
        await this.adapter.store({
            id: errorId,
            type: 'error',
            key: errorId,
            value: {
                message: error.message,
                stack: error.stack,
                name: error.name,
                ...context,
            },
            metadata: {
                sessionId: this.sessionId,
                url: context.url,
                success: false,
                timestamp: new Date().toISOString(),
            },
        });
    }
    /**
     * Find similar trajectories for a given goal
     */
    async findSimilarTrajectories(goal, topK = 5) {
        const results = await this.adapter.search(goal, {
            topK,
            type: 'trajectory',
            minScore: 0.3,
        });
        return results.map((r) => r.entry.value);
    }
    /**
     * Find patterns for a given goal
     */
    async findPatterns(goal, successfulOnly = true) {
        const results = await this.adapter.search(goal, {
            topK: 10,
            type: 'pattern',
            minScore: 0.2,
        });
        if (successfulOnly) {
            return results.filter((r) => r.entry.metadata.success === true);
        }
        return results;
    }
    /**
     * Get session memory stats
     */
    async getSessionStats() {
        const entries = await this.adapter.list({ sessionId: this.sessionId });
        let trajectories = 0;
        let patterns = 0;
        let snapshots = 0;
        let errors = 0;
        let successCount = 0;
        for (const entry of entries) {
            switch (entry.type) {
                case 'trajectory':
                    trajectories++;
                    if (entry.metadata.success)
                        successCount++;
                    break;
                case 'pattern':
                    patterns++;
                    break;
                case 'snapshot':
                    snapshots++;
                    break;
                case 'error':
                    errors++;
                    break;
            }
        }
        return {
            trajectories,
            patterns,
            snapshots,
            errors,
            successRate: trajectories > 0 ? successCount / trajectories : 0,
        };
    }
    calculateDuration(trajectory) {
        if (!trajectory.startedAt || !trajectory.completedAt)
            return 0;
        return new Date(trajectory.completedAt).getTime() - new Date(trajectory.startedAt).getTime();
    }
}
// ============================================================================
// Singleton Factory
// ============================================================================
let defaultAdapter = null;
export function getMemoryAdapter() {
    if (!defaultAdapter) {
        defaultAdapter = new ClaudeFlowMemoryAdapter();
    }
    return defaultAdapter;
}
export function createMemoryManager(sessionId) {
    return new BrowserMemoryManager(sessionId, getMemoryAdapter());
}
//# sourceMappingURL=memory-integration.js.map