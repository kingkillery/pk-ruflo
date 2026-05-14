/**
 * @claude-flow/browser - Hooks Integration
 * pre-browse and post-browse hooks for claude-flow
 */
export interface PreBrowseInput {
    goal: string;
    url?: string;
    context?: string;
}
export interface PreBrowseResult {
    recommendedSteps: Array<{
        action: string;
        selector?: string;
        value?: string;
    }>;
    similarPatterns: number;
    suggestedModel: 'haiku' | 'sonnet' | 'opus';
    estimatedDuration: number;
    warnings: string[];
}
export interface PostBrowseInput {
    trajectoryId: string;
    success: boolean;
    verdict?: string;
    duration: number;
    stepsCompleted: number;
    errors?: string[];
}
export interface PostBrowseResult {
    patternStored: boolean;
    patternId?: string;
    learnedFrom: boolean;
    statsUpdated: boolean;
}
/**
 * Pre-browse hook - called before starting browser automation
 * Returns recommendations based on learned patterns
 */
export declare function preBrowseHook(input: PreBrowseInput): Promise<PreBrowseResult>;
/**
 * Post-browse hook - called after browser automation completes
 * Stores patterns and records learning feedback
 */
export declare function postBrowseHook(input: PostBrowseInput): Promise<PostBrowseResult>;
export declare const browserHooks: {
    'pre-browse': {
        name: string;
        description: string;
        handler: typeof preBrowseHook;
        inputSchema: {
            type: string;
            properties: {
                goal: {
                    type: string;
                    description: string;
                };
                url: {
                    type: string;
                    description: string;
                };
                context: {
                    type: string;
                    description: string;
                };
            };
            required: string[];
        };
    };
    'post-browse': {
        name: string;
        description: string;
        handler: typeof postBrowseHook;
        inputSchema: {
            type: string;
            properties: {
                trajectoryId: {
                    type: string;
                    description: string;
                };
                success: {
                    type: string;
                    description: string;
                };
                verdict: {
                    type: string;
                    description: string;
                };
                duration: {
                    type: string;
                    description: string;
                };
                stepsCompleted: {
                    type: string;
                    description: string;
                };
                errors: {
                    type: string;
                    items: {
                        type: string;
                    };
                    description: string;
                };
            };
            required: string[];
        };
    };
};
export default browserHooks;
//# sourceMappingURL=hooks-integration.d.ts.map