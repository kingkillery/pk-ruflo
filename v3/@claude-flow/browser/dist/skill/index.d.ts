/**
 * Browser Skill Exports
 * Re-exports skill-related functionality for Claude Code integration
 */
export { browserTools } from '../mcp-tools/browser-tools.js';
export { BrowserService, createBrowserService } from '../application/browser-service.js';
export { preBrowseHook, postBrowseHook, browserHooks } from '../infrastructure/hooks-integration.js';
export declare const SKILL_METADATA: {
    name: string;
    description: string;
    version: string;
    triggers: string[];
    tools: string[];
};
//# sourceMappingURL=index.d.ts.map