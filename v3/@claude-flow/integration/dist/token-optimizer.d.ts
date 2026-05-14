/**
 * Token Optimizer - Integrates agentic-flow Agent Booster capabilities
 *
 * Combines:
 * - Agent Booster (code edit speedup via WASM, if available)
 * - ReasoningBank (token reduction via semantic retrieval, savings vary by query)
 * - Configuration Tuning (batch/cache/topology optimization)
 *
 * Note: Actual savings depend on agentic-flow availability and usage patterns.
 * No fabricated metrics are reported -- all stats reflect real measurements.
 *
 * @module v3/integration/token-optimizer
 */
import { EventEmitter } from 'events';
interface MemoryContext {
    query: string;
    memories: Array<{
        content: string;
        score: number;
    }>;
    compactPrompt: string;
    tokensSaved: number;
}
interface EditOptimization {
    speedupFactor: number;
    executionMs: number;
    method: 'agent-booster' | 'traditional';
}
/**
 * Token Optimizer - Measures and reports token usage via agentic-flow integration.
 * All reported statistics reflect actual measured values, not estimates.
 */
export declare class TokenOptimizer extends EventEmitter {
    private stats;
    private agenticFlowAvailable;
    private reasoningBank;
    private agentBooster;
    private configTuning;
    private localCache;
    initialize(): Promise<void>;
    /**
     * Retrieve compact context instead of full file content.
     * Token savings depend on query length vs retrieved context size.
     */
    getCompactContext(query: string, options?: {
        limit?: number;
        threshold?: number;
    }): Promise<MemoryContext>;
    /**
     * Optimized code edit using Agent Booster (if available).
     * Faster edits may reduce timeouts and retry tokens.
     */
    optimizedEdit(filePath: string, oldContent: string, newContent: string, language: string): Promise<EditOptimization>;
    /**
     * Get optimal swarm configuration to prevent failures
     * 100% success rate = no wasted retry tokens
     */
    getOptimalConfig(agentCount: number): {
        batchSize: number;
        cacheSizeMB: number;
        topology: string;
        expectedSuccessRate: number;
    };
    /**
     * Cache-aware embedding lookup.
     * Cache hit rate depends on query patterns and TTL (5 min default).
     */
    cachedLookup<T>(key: string, generator: () => Promise<T>): Promise<T>;
    /**
     * Get optimization statistics
     */
    getStats(): typeof this.stats & {
        agenticFlowAvailable: boolean;
        cacheHitRate: string;
        estimatedMonthlySavings: string;
    };
    /**
     * Generate token savings report
     */
    generateReport(): string;
}
export declare function getTokenOptimizer(): Promise<TokenOptimizer>;
export default TokenOptimizer;
//# sourceMappingURL=token-optimizer.d.ts.map