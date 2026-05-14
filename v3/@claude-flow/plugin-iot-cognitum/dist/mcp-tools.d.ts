import type { MCPToolDefinition } from '@claude-flow/shared/src/plugin-interface.js';
import type { PluginContext } from '@claude-flow/shared/src/plugin-interface.js';
import type { IoTCoordinator } from './application/iot-coordinator.js';
type CoordinatorGetter = () => IoTCoordinator | null;
type ContextGetter = () => PluginContext | null;
export declare function createMcpTools(getCoordinator: CoordinatorGetter, _getContext: ContextGetter): MCPToolDefinition[];
export {};
//# sourceMappingURL=mcp-tools.d.ts.map