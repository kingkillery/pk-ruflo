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
import { validatePlugin, PLUGIN_EVENTS } from '../core/plugin-interface.js';
import { DependencyGraph, satisfiesVersion, } from './dependency-graph.js';
// ============================================================================
// Enhanced Service Container
// ============================================================================
class EnhancedServiceContainer {
    services = new Map();
    metadata = new Map();
    get(key) {
        return this.services.get(key);
    }
    set(key, value) {
        this.services.set(key, value);
    }
    setWithMetadata(key, value, metadata) {
        this.services.set(key, value);
        this.metadata.set(key, metadata);
    }
    has(key) {
        return this.services.has(key);
    }
    delete(key) {
        this.metadata.delete(key);
        return this.services.delete(key);
    }
    list() {
        return Array.from(this.services.keys());
    }
    listByPrefix(prefix) {
        return this.list().filter(key => key.startsWith(prefix));
    }
    getMetadata(key) {
        return this.metadata.get(key);
    }
}
// ============================================================================
// Default Implementations
// ============================================================================
class DefaultEventBus {
    emitter = new EventEmitter();
    emit(event, data) {
        this.emitter.emit(event, data);
    }
    on(event, handler) {
        this.emitter.on(event, handler);
        return () => this.off(event, handler);
    }
    off(event, handler) {
        this.emitter.off(event, handler);
    }
    once(event, handler) {
        this.emitter.once(event, handler);
        return () => this.off(event, handler);
    }
}
class DefaultLogger {
    context = {};
    constructor(context) {
        if (context)
            this.context = context;
    }
    debug(message, ...args) {
        console.debug(`[DEBUG]`, message, ...args, this.context);
    }
    info(message, ...args) {
        console.info(`[INFO]`, message, ...args, this.context);
    }
    warn(message, ...args) {
        console.warn(`[WARN]`, message, ...args, this.context);
    }
    error(message, ...args) {
        console.error(`[ERROR]`, message, ...args, this.context);
    }
    child(context) {
        return new DefaultLogger({ ...this.context, ...context });
    }
}
// ============================================================================
// Enhanced Plugin Registry
// ============================================================================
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
export class EnhancedPluginRegistry extends EventEmitter {
    plugins = new Map();
    config;
    logger;
    eventBus;
    services;
    dependencyGraph;
    initialized = false;
    // Extension point caches
    agentTypesCache = [];
    taskTypesCache = [];
    mcpToolsCache = [];
    cliCommandsCache = [];
    memoryBackendsCache = [];
    hooksCache = [];
    workersCache = [];
    providersCache = [];
    // Track extension ownership for conflict resolution
    toolOwners = new Map();
    commandOwners = new Map();
    agentTypeOwners = new Map();
    taskTypeOwners = new Map();
    constructor(config) {
        super();
        this.config = {
            initializationStrategy: 'sequential',
            maxParallelInit: 5,
            ...config,
        };
        this.logger = config.logger ?? new DefaultLogger({ component: 'EnhancedPluginRegistry' });
        this.eventBus = config.eventBus ?? new DefaultEventBus();
        this.services = new EnhancedServiceContainer();
        this.dependencyGraph = new DependencyGraph();
        // Register self in services
        this.services.setWithMetadata('pluginRegistry', this, {
            provider: 'core',
            description: 'Plugin registry instance',
            version: config.coreVersion,
        });
    }
    // =========================================================================
    // Plugin Loading
    // =========================================================================
    /**
     * Register a plugin with version constraint validation.
     */
    async register(plugin, config) {
        // Resolve factory if needed
        const resolvedPlugin = typeof plugin === 'function' ? await plugin() : plugin;
        // Validate plugin
        if (!validatePlugin(resolvedPlugin)) {
            throw new Error('Invalid plugin: does not implement IPlugin interface');
        }
        const name = resolvedPlugin.metadata.name;
        const version = resolvedPlugin.metadata.version;
        // Check for duplicates
        if (this.plugins.has(name)) {
            throw new Error(`Plugin ${name} already registered`);
        }
        // Check max plugins
        if (this.config.maxPlugins && this.plugins.size >= this.config.maxPlugins) {
            throw new Error(`Maximum plugin limit (${this.config.maxPlugins}) reached`);
        }
        // Check core version compatibility
        if (resolvedPlugin.metadata.minCoreVersion) {
            if (!satisfiesVersion(`>=${resolvedPlugin.metadata.minCoreVersion}`, this.config.coreVersion)) {
                throw new Error(`Plugin ${name} requires core version >= ${resolvedPlugin.metadata.minCoreVersion}, ` +
                    `but current version is ${this.config.coreVersion}`);
            }
        }
        if (resolvedPlugin.metadata.maxCoreVersion) {
            if (!satisfiesVersion(`<=${resolvedPlugin.metadata.maxCoreVersion}`, this.config.coreVersion)) {
                throw new Error(`Plugin ${name} requires core version <= ${resolvedPlugin.metadata.maxCoreVersion}, ` +
                    `but current version is ${this.config.coreVersion}`);
            }
        }
        // Parse dependencies
        const dependencies = this.parseDependencies(resolvedPlugin.metadata.dependencies);
        // Add to dependency graph
        this.dependencyGraph.addPlugin(name, version, dependencies);
        // Create config
        const pluginConfig = {
            enabled: true,
            priority: 50,
            settings: {},
            ...this.config.defaultConfig,
            ...config,
        };
        // Store entry
        const entry = {
            plugin: resolvedPlugin,
            config: pluginConfig,
            loadTime: new Date(),
        };
        this.plugins.set(name, entry);
        this.eventBus.emit(PLUGIN_EVENTS.LOADED, { plugin: name });
        this.logger.info(`Plugin registered: ${name} v${version}`);
    }
    /**
     * Unregister a plugin with dependency checking.
     */
    async unregister(name, options) {
        const entry = this.plugins.get(name);
        if (!entry) {
            throw new Error(`Plugin ${name} not found`);
        }
        // Check dependents
        const dependents = this.dependencyGraph.getDependents(name);
        if (dependents.length > 0) {
            if (options?.cascade) {
                // Unload dependents first (in reverse order)
                const order = this.dependencyGraph.getRemovalOrder(name);
                for (const dep of order) {
                    if (dep !== name) {
                        await this.shutdownPlugin(dep);
                        this.removePluginFromGraph(dep);
                    }
                }
            }
            else if (options?.force) {
                this.logger.warn(`Force removing ${name}, breaking: ${dependents.join(', ')}`);
            }
            else {
                throw new Error(`Cannot remove ${name}: required by ${dependents.join(', ')}`);
            }
        }
        // Shutdown and remove
        await this.shutdownPlugin(name);
        this.removePluginFromGraph(name);
        this.logger.info(`Plugin unregistered: ${name}`);
    }
    // =========================================================================
    // Initialization
    // =========================================================================
    /**
     * Initialize all registered plugins.
     */
    async initialize() {
        if (this.initialized) {
            throw new Error('Registry already initialized');
        }
        // Validate dependencies
        const errors = this.dependencyGraph.validate();
        const criticalErrors = errors.filter(e => e.type !== 'missing' || !this.isOptionalDependency(e));
        if (criticalErrors.length > 0) {
            const errorMessages = criticalErrors.map(e => e.message).join('\n');
            throw new Error(`Dependency validation failed:\n${errorMessages}`);
        }
        // Initialize based on strategy
        const strategy = this.config.initializationStrategy ?? 'sequential';
        switch (strategy) {
            case 'sequential':
                await this.initializeSequential();
                break;
            case 'parallel':
                await this.initializeParallel();
                break;
            case 'parallel-safe':
                await this.initializeParallelSafe();
                break;
        }
        // Check for initialization errors (including conflicts)
        const initErrors = Array.from(this.plugins.values())
            .filter(e => e.error)
            .map(e => `${e.plugin.metadata.name}: ${e.error}`);
        if (initErrors.length > 0) {
            throw new Error(`Plugin initialization failed:\n${initErrors.join('\n')}`);
        }
        this.initialized = true;
        this.logger.info(`Registry initialized with ${this.plugins.size} plugins (${strategy})`);
    }
    async initializeSequential() {
        const loadOrder = this.dependencyGraph.getLoadOrder();
        for (const name of loadOrder) {
            const entry = this.plugins.get(name);
            if (!entry)
                continue;
            if (!entry.config.enabled) {
                this.logger.info(`Plugin ${name} is disabled, skipping initialization`);
                continue;
            }
            try {
                await this.initializePlugin(entry);
                this.logger.info(`Plugin initialized: ${name}`);
            }
            catch (error) {
                entry.error = error instanceof Error ? error.message : String(error);
                this.logger.error(`Failed to initialize plugin ${name}: ${entry.error}`);
            }
        }
    }
    async initializeParallel() {
        const entries = Array.from(this.plugins.values()).filter(e => e.config.enabled);
        const maxParallel = this.config.maxParallelInit ?? 5;
        // Initialize in batches
        for (let i = 0; i < entries.length; i += maxParallel) {
            const batch = entries.slice(i, i + maxParallel);
            const promises = batch.map(entry => this.initializePlugin(entry).catch(err => {
                entry.error = err instanceof Error ? err.message : String(err);
                this.logger.error(`Failed to initialize plugin ${entry.plugin.metadata.name}: ${entry.error}`);
            }));
            await Promise.all(promises);
        }
    }
    async initializeParallelSafe() {
        const levels = this.dependencyGraph.getDepthLevels();
        const maxParallel = this.config.maxParallelInit ?? 5;
        for (const level of levels) {
            // Initialize each level in parallel, but levels are sequential
            for (let i = 0; i < level.length; i += maxParallel) {
                const batch = level.slice(i, i + maxParallel);
                const promises = batch.map(async (name) => {
                    const entry = this.plugins.get(name);
                    if (!entry || !entry.config.enabled)
                        return;
                    try {
                        await this.initializePlugin(entry);
                        this.logger.info(`Plugin initialized: ${name}`);
                    }
                    catch (error) {
                        entry.error = error instanceof Error ? error.message : String(error);
                        this.logger.error(`Failed to initialize plugin ${name}: ${entry.error}`);
                    }
                });
                await Promise.all(promises);
            }
        }
    }
    async initializePlugin(entry) {
        const context = this.createPluginContext(entry);
        const timeout = this.config.loadTimeout ?? 30000;
        await Promise.race([
            entry.plugin.initialize(context),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Initialization timeout')), timeout)),
        ]);
        entry.initTime = new Date();
        this.collectExtensionPoints(entry.plugin);
    }
    /**
     * Shutdown all plugins.
     */
    async shutdown() {
        // Shutdown in reverse order
        const names = Array.from(this.plugins.keys()).reverse();
        for (const name of names) {
            await this.shutdownPlugin(name);
        }
        this.invalidateCaches();
        this.initialized = false;
    }
    // =========================================================================
    // Hot Reload
    // =========================================================================
    /**
     * Hot reload a plugin without full restart.
     */
    async reload(name, newPlugin, options) {
        const entry = this.plugins.get(name);
        if (!entry) {
            throw new Error(`Plugin ${name} not found`);
        }
        // Capture state if preserving
        let state;
        if (options?.preserveState && entry.plugin.getState) {
            state = await entry.plugin.getState();
        }
        // Shutdown old plugin
        if (entry.plugin.state === 'initialized') {
            await entry.plugin.shutdown();
        }
        // Resolve and validate new plugin
        const resolved = typeof newPlugin === 'function' ? await newPlugin() : newPlugin;
        if (!validatePlugin(resolved)) {
            throw new Error('Invalid plugin replacement');
        }
        // Verify same name
        if (resolved.metadata.name !== name) {
            throw new Error(`Plugin name mismatch: expected ${name}, got ${resolved.metadata.name}`);
        }
        // Update dependency graph
        const dependencies = this.parseDependencies(resolved.metadata.dependencies);
        this.dependencyGraph.removePlugin(name);
        this.dependencyGraph.addPlugin(name, resolved.metadata.version, dependencies);
        // Initialize new plugin
        const context = this.createPluginContext(entry);
        const timeout = options?.timeout ?? this.config.loadTimeout ?? 30000;
        await Promise.race([
            resolved.initialize(context),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Hot reload timeout')), timeout)),
        ]);
        // Restore state if applicable
        if (state && options?.migrateState) {
            state = options.migrateState(state, resolved.metadata.version);
        }
        if (state && resolved.restoreState) {
            await resolved.restoreState(state);
        }
        // Update entry
        entry.plugin = resolved;
        entry.initTime = new Date();
        entry.error = undefined;
        // Recollect extension points
        this.invalidateCaches();
        this.logger.info(`Plugin hot reloaded: ${name} -> v${resolved.metadata.version}`);
        this.eventBus.emit(PLUGIN_EVENTS.INITIALIZED, { plugin: name, reloaded: true });
    }
    // =========================================================================
    // Extension Points
    // =========================================================================
    collectExtensionPoints(plugin) {
        const name = plugin.metadata.name;
        const resolution = this.config.conflictResolution;
        // Collect agent types
        if (plugin.registerAgentTypes) {
            const types = plugin.registerAgentTypes();
            if (types) {
                for (const type of types) {
                    const resolvedType = this.resolveConflict('agentTypes', type.type, type, name, this.agentTypeOwners, resolution?.agentTypes);
                    if (resolvedType) {
                        this.agentTypesCache.push(resolvedType);
                    }
                }
            }
        }
        // Collect task types
        if (plugin.registerTaskTypes) {
            const types = plugin.registerTaskTypes();
            if (types) {
                for (const type of types) {
                    const resolvedType = this.resolveConflict('taskTypes', type.type, type, name, this.taskTypeOwners, resolution?.taskTypes);
                    if (resolvedType) {
                        this.taskTypesCache.push(resolvedType);
                    }
                }
            }
        }
        // Collect MCP tools
        if (plugin.registerMCPTools) {
            const tools = plugin.registerMCPTools();
            if (tools) {
                for (const tool of tools) {
                    const resolvedTool = this.resolveConflict('mcpTools', tool.name, tool, name, this.toolOwners, resolution?.mcpTools);
                    if (resolvedTool) {
                        this.mcpToolsCache.push(resolvedTool);
                    }
                }
            }
        }
        // Collect CLI commands
        if (plugin.registerCLICommands) {
            const commands = plugin.registerCLICommands();
            if (commands) {
                for (const command of commands) {
                    const resolvedCommand = this.resolveConflict('cliCommands', command.name, command, name, this.commandOwners, resolution?.cliCommands);
                    if (resolvedCommand) {
                        this.cliCommandsCache.push(resolvedCommand);
                    }
                }
            }
        }
        // Collect other extension points (no conflict resolution needed)
        if (plugin.registerMemoryBackends) {
            const backends = plugin.registerMemoryBackends();
            if (backends)
                this.memoryBackendsCache.push(...backends);
        }
        if (plugin.registerHooks) {
            const hooks = plugin.registerHooks();
            if (hooks)
                this.hooksCache.push(...hooks);
        }
        if (plugin.registerWorkers) {
            const workers = plugin.registerWorkers();
            if (workers)
                this.workersCache.push(...workers);
        }
        if (plugin.registerProviders) {
            const providers = plugin.registerProviders();
            if (providers)
                this.providersCache.push(...providers);
        }
    }
    resolveConflict(category, identifier, item, pluginName, owners, resolution) {
        const existing = owners.get(identifier);
        if (!existing) {
            owners.set(identifier, pluginName);
            return item;
        }
        const strategy = resolution?.strategy ?? 'error';
        switch (strategy) {
            case 'first':
                this.logger.warn(`${category}: ${identifier} already registered by ${existing}, ignoring from ${pluginName}`);
                return null;
            case 'last':
                this.logger.warn(`${category}: ${identifier} replacing ${existing}'s version with ${pluginName}'s`);
                owners.set(identifier, pluginName);
                // Remove existing from cache
                this.removeFromCache(category, identifier);
                return item;
            case 'namespace': {
                const template = resolution?.namespaceTemplate ?? '{plugin}:{name}';
                // Namespace the existing entry too (on first conflict)
                const existingNs = template
                    .replace('{plugin}', existing)
                    .replace('{name}', identifier);
                if (!owners.has(existingNs)) {
                    this.renameInCache(category, identifier, existingNs);
                    owners.delete(identifier);
                    owners.set(existingNs, existing);
                }
                const newName = template
                    .replace('{plugin}', pluginName)
                    .replace('{name}', identifier);
                owners.set(newName, pluginName);
                return { ...item, name: newName, type: newName };
            }
            case 'error':
            default:
                throw new Error(`${category}: ${identifier} conflict between ${existing} and ${pluginName}`);
        }
    }
    renameInCache(category, oldName, newName) {
        switch (category) {
            case 'agentTypes':
                this.agentTypesCache = this.agentTypesCache.map(t => t.type === oldName ? { ...t, type: newName } : t);
                break;
            case 'taskTypes':
                this.taskTypesCache = this.taskTypesCache.map(t => t.type === oldName ? { ...t, type: newName } : t);
                break;
            case 'mcpTools':
                this.mcpToolsCache = this.mcpToolsCache.map(t => t.name === oldName ? { ...t, name: newName } : t);
                break;
            case 'cliCommands':
                this.cliCommandsCache = this.cliCommandsCache.map(c => c.name === oldName ? { ...c, name: newName } : c);
                break;
        }
    }
    removeFromCache(category, identifier) {
        switch (category) {
            case 'agentTypes':
                this.agentTypesCache = this.agentTypesCache.filter(t => t.type !== identifier);
                break;
            case 'taskTypes':
                this.taskTypesCache = this.taskTypesCache.filter(t => t.type !== identifier);
                break;
            case 'mcpTools':
                this.mcpToolsCache = this.mcpToolsCache.filter(t => t.name !== identifier);
                break;
            case 'cliCommands':
                this.cliCommandsCache = this.cliCommandsCache.filter(c => c.name !== identifier);
                break;
        }
    }
    invalidateCaches() {
        this.agentTypesCache = [];
        this.taskTypesCache = [];
        this.mcpToolsCache = [];
        this.cliCommandsCache = [];
        this.memoryBackendsCache = [];
        this.hooksCache = [];
        this.workersCache = [];
        this.providersCache = [];
        this.toolOwners.clear();
        this.commandOwners.clear();
        this.agentTypeOwners.clear();
        this.taskTypeOwners.clear();
        // Recollect from initialized plugins
        for (const entry of this.plugins.values()) {
            if (entry.plugin.state === 'initialized') {
                this.collectExtensionPoints(entry.plugin);
            }
        }
    }
    // =========================================================================
    // Getters
    // =========================================================================
    getAgentTypes() {
        return [...this.agentTypesCache];
    }
    getTaskTypes() {
        return [...this.taskTypesCache];
    }
    getMCPTools() {
        return [...this.mcpToolsCache];
    }
    getCLICommands() {
        return [...this.cliCommandsCache];
    }
    getMemoryBackends() {
        return [...this.memoryBackendsCache];
    }
    getHooks() {
        return [...this.hooksCache];
    }
    getWorkers() {
        return [...this.workersCache];
    }
    getProviders() {
        return [...this.providersCache];
    }
    getPlugin(name) {
        return this.plugins.get(name)?.plugin;
    }
    getPluginEntry(name) {
        return this.plugins.get(name);
    }
    listPlugins() {
        return Array.from(this.plugins.values()).map(e => e.plugin.metadata);
    }
    getDependencyGraph() {
        return this.dependencyGraph;
    }
    getServices() {
        return this.services;
    }
    // =========================================================================
    // Health Check
    // =========================================================================
    async healthCheck() {
        const results = new Map();
        for (const [name, entry] of this.plugins) {
            if (entry.plugin.state !== 'initialized') {
                results.set(name, {
                    healthy: false,
                    status: 'unhealthy',
                    message: `Plugin not initialized: ${entry.plugin.state}`,
                    checks: {},
                    timestamp: new Date(),
                });
                continue;
            }
            try {
                if (entry.plugin.healthCheck) {
                    results.set(name, await entry.plugin.healthCheck());
                }
                else {
                    results.set(name, {
                        healthy: true,
                        status: 'healthy',
                        checks: {},
                        timestamp: new Date(),
                    });
                }
            }
            catch (error) {
                results.set(name, {
                    healthy: false,
                    status: 'unhealthy',
                    message: error instanceof Error ? error.message : String(error),
                    checks: {},
                    timestamp: new Date(),
                });
            }
        }
        return results;
    }
    // =========================================================================
    // Stats
    // =========================================================================
    getStats() {
        let initialized = 0;
        let failed = 0;
        for (const entry of this.plugins.values()) {
            if (entry.plugin.state === 'initialized')
                initialized++;
            if (entry.plugin.state === 'error' || entry.error)
                failed++;
        }
        return {
            total: this.plugins.size,
            initialized,
            failed,
            agentTypes: this.agentTypesCache.length,
            taskTypes: this.taskTypesCache.length,
            mcpTools: this.mcpToolsCache.length,
            cliCommands: this.cliCommandsCache.length,
            hooks: this.hooksCache.length,
            workers: this.workersCache.length,
            providers: this.providersCache.length,
        };
    }
    // =========================================================================
    // Private Helpers
    // =========================================================================
    createPluginContext(entry) {
        return {
            config: entry.config,
            eventBus: this.eventBus,
            logger: this.logger.child({ plugin: entry.plugin.metadata.name }),
            services: this.services,
            coreVersion: this.config.coreVersion,
            dataDir: this.config.dataDir,
        };
    }
    async shutdownPlugin(name) {
        const entry = this.plugins.get(name);
        if (!entry)
            return;
        if (entry.plugin.state === 'initialized') {
            try {
                this.eventBus.emit(PLUGIN_EVENTS.SHUTTING_DOWN, { plugin: name });
                await entry.plugin.shutdown();
                this.eventBus.emit(PLUGIN_EVENTS.SHUTDOWN, { plugin: name });
                this.logger.info(`Plugin shutdown: ${name}`);
            }
            catch (error) {
                this.logger.error(`Error shutting down plugin ${name}: ${error}`);
            }
        }
    }
    removePluginFromGraph(name) {
        this.dependencyGraph.removePlugin(name);
        this.plugins.delete(name);
        this.invalidateCaches();
    }
    parseDependencies(deps) {
        if (!deps)
            return [];
        return deps.map(dep => {
            if (typeof dep === 'string') {
                // Parse "name@version" format or just "name"
                const match = dep.match(/^([^@]+)(?:@(.+))?$/);
                if (match) {
                    return {
                        name: match[1],
                        version: match[2] ?? '*',
                    };
                }
                return { name: dep, version: '*' };
            }
            return dep;
        });
    }
    isOptionalDependency(error) {
        const plugin = this.plugins.get(error.plugin);
        if (!plugin)
            return false;
        const deps = this.parseDependencies(plugin.plugin.metadata.dependencies);
        const dep = deps.find(d => d.name === error.dependency);
        return dep?.optional ?? false;
    }
}
// ============================================================================
// Default Registry Instance
// ============================================================================
let defaultRegistry = null;
export function getDefaultEnhancedRegistry() {
    if (!defaultRegistry) {
        defaultRegistry = new EnhancedPluginRegistry({
            coreVersion: '3.0.0',
            dataDir: process.cwd(),
        });
    }
    return defaultRegistry;
}
export function setDefaultEnhancedRegistry(registry) {
    defaultRegistry = registry;
}
//# sourceMappingURL=enhanced-plugin-registry.js.map