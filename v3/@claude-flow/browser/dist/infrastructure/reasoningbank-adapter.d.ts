/**
 * @claude-flow/browser - ReasoningBank Integration
 * Connects browser trajectories to agentic-flow's learning system
 */
import type { BrowserTrajectory } from '../domain/types.js';
export interface BrowserPattern {
    id: string;
    type: 'navigation' | 'interaction' | 'extraction' | 'form' | 'auth' | 'test';
    goal: string;
    steps: PatternStep[];
    successRate: number;
    avgDuration: number;
    lastUsed: string;
    usageCount: number;
    embedding?: number[];
}
export interface PatternStep {
    action: string;
    selector?: string;
    value?: string;
    condition?: string;
}
export declare class ReasoningBankAdapter {
    private patterns;
    private trajectoryBuffer;
    private readonly maxBufferSize;
    /**
     * Store a completed trajectory for learning
     */
    storeTrajectory(trajectory: BrowserTrajectory): Promise<void>;
    /**
     * Extract a reusable pattern from a trajectory
     */
    private extractPattern;
    /**
     * Infer pattern type from trajectory
     */
    private inferPatternType;
    /**
     * Normalize selector for pattern matching
     */
    private normalizeSelector;
    /**
     * Generate pattern ID from goal
     */
    private generatePatternId;
    /**
     * Process buffered trajectories (batch learning)
     */
    private processBuffer;
    /**
     * Analyze a failed trajectory to learn what went wrong
     */
    private analyzeFailure;
    /**
     * Find similar patterns for a goal
     */
    findSimilarPatterns(goal: string, limit?: number): Promise<BrowserPattern[]>;
    /**
     * Simple text similarity
     */
    private textSimilarity;
    /**
     * Get recommended steps for a goal
     */
    getRecommendedSteps(goal: string): Promise<PatternStep[]>;
    /**
     * Record verdict for SONA learning
     */
    recordVerdict(trajectoryId: string, success: boolean, feedback?: string): Promise<void>;
    /**
     * Get pattern stats
     */
    getStats(): {
        totalPatterns: number;
        avgSuccessRate: number;
        bufferedTrajectories: number;
    };
    /**
     * Export patterns for persistence
     */
    exportPatterns(): BrowserPattern[];
    /**
     * Import patterns from storage
     */
    importPatterns(patterns: BrowserPattern[]): void;
}
export declare function getReasoningBank(): ReasoningBankAdapter;
export default ReasoningBankAdapter;
//# sourceMappingURL=reasoningbank-adapter.d.ts.map