/**
 * Enhanced Plugin Registry
 *
 * Extended plugin registry with:
 * - Version constraint enforcement
 * - Safe unload with dependency checking
 * - Parallel initialization
 * - Enhanced service container
 * - Hot reload support
 * - Conflict resolution
 */
import { EventEmitter } from 'events';
import type { PluginConfig, PluginMetadata, IEventBus, ILogger, ServiceContainer, AgentTypeDefinition, TaskTypeDefinition, MCPToolDefinition, CLICommandDefinition, MemoryBackendFactory, HookDefinition, WorkerDefinition, LLMProviderDefinition, HealthCheckResult } from '../types/index.js';
import type { IPlugin, PluginFactory } from '../core/plugin-interface.js';
import { DependencyGraph } from './dependency-graph.js';
export type InitializationStrategy = 'sequential' | 'parallel' | 'parallel-safe';
export type ConflictStrategy = 'first' | 'last' | 'error' | 'namespace';
export interface ConflictResolution {
    strategy: ConflictStrategy;
    namespaceTemplate?: string;
}
export interface EnhancedPluginRegistryConfig {
    coreVersion: string;
    dataDir: string;
    logger?: ILogger;
    eventBus?: IEventBus;
    defaultConfig?: Partial<PluginConfig>;
    maxPlugins?: number;
    loadTimeout?: number;
    initializationStrategy?: InitializationStrategy;
    maxParallelInit?: number;
    conflictResolution?: {
        mcpTools?: ConflictResolution;
        cliCommands?: ConflictResolution;
        agentTypes?: ConflictResolution;
        taskTypes?: ConflictResolution;
    };
}
export interface PluginEntry {
    plugin: IPlugin;
    config: PluginConfig;
    loadTime: Date;
    initTime?: Date;
    error?: string;
}
export interface UnregisterOptions {
    cascade?: boolean;
    force?: boolean;
}
export interface HotReloadOptions {
    preserveState?: boolean;
    migrateState?: (oldState: unknown, newVersion: string) => unknown;
    timeout?: number;
}
export interface RegistryStats {
    total: number;
    initialized: number;
    failed: number;
    agentTypes: number;
    taskTypes: number;
    mcpTools: number;
    cliCommands: number;
    hooks: number;
    workers: number;
    providers: number;
}
export interface ServiceMetadata {
    description?: string;
    provider: string;
    version?: string;
    deprecated?: boolean;
    replacement?: string;
}
declare class EnhancedServiceContainer implements ServiceContainer {
    private services;
    private metadata;
    get<T>(key: string): T | undefined;
    set<T>(key: string, value: T): void;
    setWithMetadata<T>(key: string, value: T, metadata: ServiceMetadata): void;
    has(key: string): boolean;
    delete(key: string): boolean;
    list(): string[];
    listByPrefix(prefix: string): string[];
    getMetadata(key: string): ServiceMetadata | undefined;
}
/**
 * Enhanced plugin registry with advanced features.
 *
 * Features:
 * - Version constraint enforcement
 * - Dependency graph with safe unload
 * - Parallel initialization
 * - Enhanced service container
 * - Hot reload support
 * - Conflict resolution
 */
export declare class EnhancedPluginRegistry extends EventEmitter {
    private readonly plugins;
    private readonly config;
    private readonly logger;
    private readonly eventBus;
    private readonly services;
    private readonly dependencyGraph;
    private initialized;
    private agentTypesCache;
    private taskTypesCache;
    private mcpToolsCache;
    private cliCommandsCache;
    private memoryBackendsCache;
    private hooksCache;
    private workersCache;
    private providersCache;
    private toolOwners;
    private commandOwners;
    private agentTypeOwners;
    private taskTypeOwners;
    constructor(config: EnhancedPluginRegistryConfig);
    /**
     * Register a plugin with version constraint validation.
     */
    register(plugin: IPlugin | PluginFactory, config?: Partial<PluginConfig>): Promise<void>;
    /**
     * Unregister a plugin with dependency checking.
     */
    unregister(name: string, options?: UnregisterOptions): Promise<void>;
    /**
     * Initialize all registered plugins.
     */
    initialize(): Promise<void>;
    private initializeSequential;
    private initializeParallel;
    private initializeParallelSafe;
    private initializePlugin;
    /**
     * Shutdown all plugins.
     */
    shutdown(): Promise<void>;
    /**
     * Hot reload a plugin without full restart.
     */
    reload(name: string, newPlugin: IPlugin | PluginFactory, options?: HotReloadOptions): Promise<void>;
    private collectExtensionPoints;
    private resolveConflict;
    private renameInCache;
    private removeFromCache;
    private invalidateCaches;
    getAgentTypes(): AgentTypeDefinition[];
    getTaskTypes(): TaskTypeDefinition[];
    getMCPTools(): MCPToolDefinition[];
    getCLICommands(): CLICommandDefinition[];
    getMemoryBackends(): MemoryBackendFactory[];
    getHooks(): HookDefinition[];
    getWorkers(): WorkerDefinition[];
    getProviders(): LLMProviderDefinition[];
    getPlugin(name: string): IPlugin | undefined;
    getPluginEntry(name: string): PluginEntry | undefined;
    listPlugins(): PluginMetadata[];
    getDependencyGraph(): DependencyGraph;
    getServices(): EnhancedServiceContainer;
    healthCheck(): Promise<Map<string, HealthCheckResult>>;
    getStats(): RegistryStats;
    private createPluginContext;
    private shutdownPlugin;
    private removePluginFromGraph;
    private parseDependencies;
    private isOptionalDependency;
}
export declare function getDefaultEnhancedRegistry(): EnhancedPluginRegistry;
export declare function setDefaultEnhancedRegistry(registry: EnhancedPluginRegistry): void;
export {};
//# sourceMappingURL=enhanced-plugin-registry.d.ts.map