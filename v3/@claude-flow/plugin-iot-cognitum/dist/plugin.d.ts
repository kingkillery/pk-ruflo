import type { ClaudeFlowPlugin, PluginContext, MCPToolDefinition, CLICommandDefinition, AgentTypeDefinition } from '@claude-flow/shared/src/plugin-interface.js';
export declare class IoTCognitumPlugin implements ClaudeFlowPlugin {
    readonly name = "@claude-flow/plugin-iot-cognitum";
    readonly version = "1.0.0-alpha.1";
    readonly description = "IoT Cognitum Seed device-agent bridge";
    readonly author = "Claude Flow Team";
    readonly dependencies: string[];
    private coordinator;
    private healthProbe;
    private telemetryIngest;
    private anomalyScan;
    private meshSync;
    private firmwareWatch;
    private witnessAudit;
    private context;
    initialize(context: PluginContext): Promise<void>;
    shutdown(): Promise<void>;
    registerMCPTools(): MCPToolDefinition[];
    registerCLICommands(): CLICommandDefinition[];
    registerAgentTypes(): AgentTypeDefinition[];
    healthCheck(): Promise<boolean>;
}
//# sourceMappingURL=plugin.d.ts.map