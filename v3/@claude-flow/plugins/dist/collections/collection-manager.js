/**
 * Plugin Collection Manager
 *
 * Manages collections of plugins with activation/deactivation,
 * category filtering, and state persistence.
 */
// ============================================================================
// Collection Manager
// ============================================================================
/**
 * Manages plugin collections with activation/deactivation and persistence.
 *
 * Features:
 * - Load/unload plugin collections
 * - Enable/disable individual plugins
 * - Category-based filtering
 * - Tag-based search
 * - State persistence
 * - Bulk operations
 */
export class PluginCollectionManager {
    collections = new Map();
    resolvedEntries = new Map(); // collectionId -> entries
    enabledOverrides = new Map(); // Explicitly enabled
    disabledOverrides = new Map(); // Explicitly disabled
    pluginSettings = new Map();
    registry;
    autoInitialize;
    constructor(config) {
        this.registry = config.registry;
        this.autoInitialize = config.autoInitialize ?? true;
    }
    // =========================================================================
    // Collection Management
    // =========================================================================
    /**
     * Load a plugin collection.
     */
    async loadCollection(collection) {
        if (this.collections.has(collection.id)) {
            throw new Error(`Collection ${collection.id} already loaded`);
        }
        // Resolve all plugins upfront to cache names
        const resolved = [];
        for (const entry of collection.plugins) {
            const plugin = await this.resolvePlugin(entry.plugin);
            resolved.push({
                entry,
                pluginName: plugin.metadata.name,
                plugin,
            });
        }
        this.collections.set(collection.id, collection);
        this.resolvedEntries.set(collection.id, resolved);
        this.enabledOverrides.set(collection.id, new Set());
        this.disabledOverrides.set(collection.id, new Set());
        // Register enabled plugins
        for (const { entry, pluginName, plugin } of resolved) {
            if (this.isPluginEnabledSync(collection.id, pluginName, entry.defaultEnabled)) {
                await this.registerResolvedPlugin(plugin, entry);
            }
        }
    }
    /**
     * Unload a plugin collection.
     */
    async unloadCollection(collectionId) {
        const resolved = this.resolvedEntries.get(collectionId);
        if (!resolved) {
            throw new Error(`Collection ${collectionId} not found`);
        }
        // Unregister all plugins from this collection
        for (const { pluginName } of resolved) {
            if (this.registry.getPlugin(pluginName)) {
                try {
                    await this.registry.unregister(pluginName);
                }
                catch {
                    // Ignore errors during unload
                }
            }
        }
        this.collections.delete(collectionId);
        this.resolvedEntries.delete(collectionId);
        this.enabledOverrides.delete(collectionId);
        this.disabledOverrides.delete(collectionId);
    }
    /**
     * List all loaded collections.
     */
    listCollections() {
        return Array.from(this.collections.values());
    }
    /**
     * Get a collection by ID.
     */
    getCollection(id) {
        return this.collections.get(id);
    }
    // =========================================================================
    // Plugin Activation
    // =========================================================================
    /**
     * Enable a plugin from a collection.
     */
    async enablePlugin(collectionId, pluginName) {
        const resolved = this.findResolvedEntry(collectionId, pluginName);
        if (!resolved) {
            throw new Error(`Plugin ${pluginName} not found in collection ${collectionId}`);
        }
        // Remove from disabled, add to enabled
        this.disabledOverrides.get(collectionId)?.delete(pluginName);
        this.enabledOverrides.get(collectionId)?.add(pluginName);
        // Register if not already registered
        if (!this.registry.getPlugin(pluginName)) {
            await this.registerResolvedPlugin(resolved.plugin, resolved.entry);
        }
    }
    /**
     * Disable a plugin from a collection.
     */
    async disablePlugin(collectionId, pluginName) {
        const resolved = this.findResolvedEntry(collectionId, pluginName);
        if (!resolved) {
            throw new Error(`Plugin ${pluginName} not found in collection ${collectionId}`);
        }
        // Remove from enabled, add to disabled
        this.enabledOverrides.get(collectionId)?.delete(pluginName);
        this.disabledOverrides.get(collectionId)?.add(pluginName);
        // Unregister if registered
        if (this.registry.getPlugin(pluginName)) {
            try {
                await this.registry.unregister(pluginName);
            }
            catch {
                // May fail if other plugins depend on it
                throw new Error(`Cannot disable ${pluginName}: other plugins may depend on it`);
            }
        }
    }
    /**
     * Check if a plugin is enabled.
     */
    isEnabled(collectionId, pluginName) {
        const resolved = this.findResolvedEntry(collectionId, pluginName);
        if (!resolved)
            return false;
        return this.isPluginEnabledSync(collectionId, pluginName, resolved.entry.defaultEnabled);
    }
    /**
     * Toggle a plugin's enabled state.
     */
    async togglePlugin(collectionId, pluginName) {
        if (this.isEnabled(collectionId, pluginName)) {
            await this.disablePlugin(collectionId, pluginName);
            return false;
        }
        else {
            await this.enablePlugin(collectionId, pluginName);
            return true;
        }
    }
    // =========================================================================
    // Bulk Operations
    // =========================================================================
    /**
     * Enable all plugins in a collection.
     */
    async enableAll(collectionId) {
        const resolved = this.resolvedEntries.get(collectionId);
        if (!resolved) {
            throw new Error(`Collection ${collectionId} not found`);
        }
        for (const { pluginName } of resolved) {
            await this.enablePlugin(collectionId, pluginName);
        }
    }
    /**
     * Disable all plugins in a collection.
     */
    async disableAll(collectionId) {
        const resolved = this.resolvedEntries.get(collectionId);
        if (!resolved) {
            throw new Error(`Collection ${collectionId} not found`);
        }
        // Disable in reverse order to handle dependencies
        const entries = [...resolved].reverse();
        for (const { pluginName } of entries) {
            try {
                await this.disablePlugin(collectionId, pluginName);
            }
            catch {
                // Continue disabling others
            }
        }
    }
    /**
     * Enable all plugins in a category across all collections.
     */
    async enableCategory(category) {
        for (const [collectionId, resolved] of this.resolvedEntries) {
            for (const { pluginName, entry } of resolved) {
                if (entry.category === category) {
                    try {
                        await this.enablePlugin(collectionId, pluginName);
                    }
                    catch {
                        // Continue with others
                    }
                }
            }
        }
    }
    /**
     * Disable all plugins in a category across all collections.
     */
    async disableCategory(category) {
        for (const [collectionId, resolved] of this.resolvedEntries) {
            const entries = [...resolved].reverse();
            for (const { pluginName, entry } of entries) {
                if (entry.category === category) {
                    try {
                        await this.disablePlugin(collectionId, pluginName);
                    }
                    catch {
                        // Continue with others
                    }
                }
            }
        }
    }
    // =========================================================================
    // Filtering & Search
    // =========================================================================
    /**
     * Get all plugins by category.
     */
    getPluginsByCategory(category) {
        const results = [];
        for (const [collectionId, resolved] of this.resolvedEntries) {
            for (const { entry, pluginName } of resolved) {
                if (entry.category === category) {
                    results.push({
                        collectionId,
                        entry,
                        enabled: this.isPluginEnabledSync(collectionId, pluginName, entry.defaultEnabled),
                    });
                }
            }
        }
        return results;
    }
    /**
     * Get all plugins by tag.
     */
    getPluginsByTag(tag) {
        const results = [];
        for (const [collectionId, resolved] of this.resolvedEntries) {
            for (const { entry, pluginName } of resolved) {
                if (entry.tags?.includes(tag)) {
                    results.push({
                        collectionId,
                        entry,
                        enabled: this.isPluginEnabledSync(collectionId, pluginName, entry.defaultEnabled),
                    });
                }
            }
        }
        return results;
    }
    /**
     * Search plugins by name or description.
     */
    searchPlugins(query) {
        const results = [];
        const queryLower = query.toLowerCase();
        for (const [collectionId, resolved] of this.resolvedEntries) {
            for (const { entry, pluginName, plugin } of resolved) {
                const name = pluginName.toLowerCase();
                const description = (entry.description ?? plugin.metadata.description ?? '').toLowerCase();
                let score = 0;
                // Exact name match
                if (name === queryLower)
                    score += 100;
                // Name contains query
                else if (name.includes(queryLower))
                    score += 50;
                // Description contains query
                if (description.includes(queryLower))
                    score += 25;
                // Tag match
                if (entry.tags?.some(t => t.toLowerCase().includes(queryLower))) {
                    score += 30;
                }
                // Category match
                if (entry.category.toLowerCase().includes(queryLower)) {
                    score += 20;
                }
                if (score > 0) {
                    results.push({
                        collectionId,
                        entry,
                        pluginName,
                        enabled: this.isPluginEnabledSync(collectionId, pluginName, entry.defaultEnabled),
                        score,
                    });
                }
            }
        }
        // Sort by score descending
        return results.sort((a, b) => b.score - a.score);
    }
    // =========================================================================
    // Settings
    // =========================================================================
    /**
     * Get settings for a plugin.
     */
    getPluginSettings(pluginName) {
        return this.pluginSettings.get(pluginName) ?? {};
    }
    /**
     * Set settings for a plugin.
     */
    setPluginSettings(pluginName, settings) {
        this.pluginSettings.set(pluginName, settings);
    }
    /**
     * Update settings for a plugin (merge with existing).
     */
    updatePluginSettings(pluginName, settings) {
        const existing = this.pluginSettings.get(pluginName) ?? {};
        this.pluginSettings.set(pluginName, { ...existing, ...settings });
    }
    // =========================================================================
    // State Persistence
    // =========================================================================
    /**
     * Export current state.
     */
    exportState() {
        const enabledPlugins = {};
        const disabledPlugins = {};
        for (const [collectionId, enabled] of this.enabledOverrides) {
            if (enabled.size > 0) {
                enabledPlugins[collectionId] = Array.from(enabled);
            }
        }
        for (const [collectionId, disabled] of this.disabledOverrides) {
            if (disabled.size > 0) {
                disabledPlugins[collectionId] = Array.from(disabled);
            }
        }
        const pluginSettingsObj = {};
        for (const [name, settings] of this.pluginSettings) {
            pluginSettingsObj[name] = settings;
        }
        return {
            version: '1.0.0',
            collections: Array.from(this.collections.keys()),
            enabledPlugins,
            disabledPlugins,
            pluginSettings: pluginSettingsObj,
        };
    }
    /**
     * Import state (does not load collections, just restores overrides).
     */
    importState(state) {
        // Restore enabled overrides
        for (const [collectionId, plugins] of Object.entries(state.enabledPlugins)) {
            this.enabledOverrides.set(collectionId, new Set(plugins));
        }
        // Restore disabled overrides
        for (const [collectionId, plugins] of Object.entries(state.disabledPlugins)) {
            this.disabledOverrides.set(collectionId, new Set(plugins));
        }
        // Restore plugin settings
        for (const [name, settings] of Object.entries(state.pluginSettings)) {
            this.pluginSettings.set(name, settings);
        }
    }
    /**
     * Save state to a JSON string.
     */
    serializeState() {
        return JSON.stringify(this.exportState(), null, 2);
    }
    /**
     * Load state from a JSON string.
     */
    deserializeState(json) {
        const state = JSON.parse(json);
        this.importState(state);
    }
    // =========================================================================
    // Statistics
    // =========================================================================
    /**
     * Get collection statistics.
     */
    getStats() {
        const byCategory = {
            agent: 0,
            task: 0,
            tool: 0,
            memory: 0,
            provider: 0,
            hook: 0,
            worker: 0,
            integration: 0,
            database: 0,
            utility: 0,
        };
        let totalPlugins = 0;
        let enabledPlugins = 0;
        let disabledPlugins = 0;
        for (const [collectionId, resolved] of this.resolvedEntries) {
            for (const { entry, pluginName } of resolved) {
                totalPlugins++;
                byCategory[entry.category]++;
                if (this.isPluginEnabledSync(collectionId, pluginName, entry.defaultEnabled)) {
                    enabledPlugins++;
                }
                else {
                    disabledPlugins++;
                }
            }
        }
        return {
            totalCollections: this.collections.size,
            totalPlugins,
            enabledPlugins,
            disabledPlugins,
            byCategory,
        };
    }
    // =========================================================================
    // Private Helpers
    // =========================================================================
    async resolvePlugin(plugin) {
        return typeof plugin === 'function' ? await plugin() : plugin;
    }
    findResolvedEntry(collectionId, pluginName) {
        const resolved = this.resolvedEntries.get(collectionId);
        if (!resolved)
            return undefined;
        return resolved.find(r => r.pluginName === pluginName);
    }
    isPluginEnabledSync(collectionId, pluginName, defaultEnabled) {
        // Check explicit overrides first
        if (this.enabledOverrides.get(collectionId)?.has(pluginName)) {
            return true;
        }
        if (this.disabledOverrides.get(collectionId)?.has(pluginName)) {
            return false;
        }
        // Fall back to default
        return defaultEnabled;
    }
    async registerResolvedPlugin(plugin, entry) {
        const settings = this.pluginSettings.get(plugin.metadata.name);
        const config = {
            enabled: true,
            settings: settings ?? {},
        };
        await this.registry.register(plugin, config);
    }
}
// ============================================================================
// Default Instance
// ============================================================================
let defaultManager = null;
export function getDefaultCollectionManager() {
    return defaultManager;
}
export function setDefaultCollectionManager(manager) {
    defaultManager = manager;
}
//# sourceMappingURL=collection-manager.js.map