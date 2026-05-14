/**
 * @claude-flow/browser - MCP Tools
 * 50+ browser automation tools for claude-flow MCP server
 */
export interface MCPTool {
    name: string;
    description: string;
    category: string;
    inputSchema: {
        type: 'object';
        properties: Record<string, unknown>;
        required?: string[];
    };
    handler: (input: Record<string, unknown>) => Promise<unknown>;
}
export declare const browserTools: MCPTool[];
export default browserTools;
//# sourceMappingURL=browser-tools.d.ts.map