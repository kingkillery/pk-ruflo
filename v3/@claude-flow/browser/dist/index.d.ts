/**
 * @claude-flow/browser
 * Browser automation for AI agents - integrates agent-browser with claude-flow swarms
 *
 * Features:
 * - 50+ MCP tools for browser automation
 * - AI-optimized snapshots with element refs (@e1, @e2)
 * - Multi-session support for swarm coordination
 * - Trajectory tracking for ReasoningBank/SONA learning
 * - Integration with agentic-flow optimizations
 *
 * @example
 * ```typescript
 * import { createBrowserService, browserTools } from '@claude-flow/browser';
 *
 * // Create a browser service
 * const browser = createBrowserService({ sessionId: 'my-session' });
 *
 * // Start a trajectory for learning
 * const trajectoryId = browser.startTrajectory('Login to dashboard');
 *
 * // Perform actions
 * await browser.open('https://example.com/login');
 * await browser.snapshot({ interactive: true });
 * await browser.fill('@e1', 'user@example.com');
 * await browser.fill('@e2', 'password');
 * await browser.click('@e3');
 *
 * // End trajectory
 * const trajectory = browser.endTrajectory(true, 'Login successful');
 * ```
 */
export * from './domain/types.js';
export { AgentBrowserAdapter } from './infrastructure/agent-browser-adapter.js';
export type { AgentBrowserAdapterOptions } from './infrastructure/agent-browser-adapter.js';
export { ReasoningBankAdapter, getReasoningBank, type BrowserPattern, type PatternStep, } from './infrastructure/reasoningbank-adapter.js';
export { preBrowseHook, postBrowseHook, browserHooks, type PreBrowseInput, type PreBrowseResult, type PostBrowseInput, type PostBrowseResult, } from './infrastructure/hooks-integration.js';
export { ClaudeFlowMemoryAdapter, BrowserMemoryManager, createMemoryManager, getMemoryAdapter, type BrowserMemoryEntry, type MemorySearchResult, type MemoryStats, type MemorySearchOptions, type MemoryFilter, type IMemoryAdapter, } from './infrastructure/memory-integration.js';
export { BrowserSecurityScanner, getSecurityScanner, isUrlSafe, containsPII, type ThreatScanResult, type Threat, type ThreatType, type PIIMatch, type PIIType, type SecurityConfig, } from './infrastructure/security-integration.js';
export { WorkflowManager, getWorkflowManager, listWorkflows, getWorkflow, WORKFLOW_TEMPLATES, type WorkflowTemplate, type WorkflowCategory, type WorkflowStep, type WorkflowVariable, type WorkflowExecution, type WorkflowStepResult, type BrowserAction, } from './infrastructure/workflow-templates.js';
export { BrowserService, BrowserSwarmCoordinator, createBrowserService, createBrowserSwarm, type BrowserServiceConfig, } from './application/browser-service.js';
export { browserTools } from './mcp-tools/browser-tools.js';
export type { MCPTool } from './mcp-tools/browser-tools.js';
import { BrowserService, createBrowserService, createBrowserSwarm } from './application/browser-service.js';
import { preBrowseHook, postBrowseHook } from './infrastructure/hooks-integration.js';
import { getReasoningBank } from './infrastructure/reasoningbank-adapter.js';
import { getMemoryAdapter, createMemoryManager } from './infrastructure/memory-integration.js';
import { getSecurityScanner, isUrlSafe, containsPII } from './infrastructure/security-integration.js';
import { getWorkflowManager, listWorkflows, getWorkflow } from './infrastructure/workflow-templates.js';
declare const _default: {
    BrowserService: typeof BrowserService;
    createBrowserService: typeof createBrowserService;
    createBrowserSwarm: typeof createBrowserSwarm;
    browserTools: import("./mcp-tools/browser-tools.js").MCPTool[];
    browserHooks: {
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
    preBrowseHook: typeof preBrowseHook;
    postBrowseHook: typeof postBrowseHook;
    getReasoningBank: typeof getReasoningBank;
    getMemoryAdapter: typeof getMemoryAdapter;
    createMemoryManager: typeof createMemoryManager;
    getSecurityScanner: typeof getSecurityScanner;
    isUrlSafe: typeof isUrlSafe;
    containsPII: typeof containsPII;
    getWorkflowManager: typeof getWorkflowManager;
    listWorkflows: typeof listWorkflows;
    getWorkflow: typeof getWorkflow;
};
export default _default;
//# sourceMappingURL=index.d.ts.map