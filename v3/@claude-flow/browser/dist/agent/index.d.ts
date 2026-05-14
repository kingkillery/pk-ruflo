/**
 * Browser Agent Exports
 * Re-exports agent-related functionality for swarm integration
 */
export { BrowserSwarmCoordinator, createBrowserSwarm } from '../application/browser-service.js';
export { ReasoningBankAdapter, getReasoningBank } from '../infrastructure/reasoningbank-adapter.js';
export type { BrowserPattern, PatternStep } from '../infrastructure/reasoningbank-adapter.js';
export declare const AGENT_METADATA: {
    name: string;
    description: string;
    version: string;
    routing: {
        complexity: string;
        model: string;
        priority: string;
        keywords: string[];
    };
    capabilities: string[];
    swarm: {
        roles: string[];
        topology: string;
        maxSessions: number;
    };
};
//# sourceMappingURL=index.d.ts.map