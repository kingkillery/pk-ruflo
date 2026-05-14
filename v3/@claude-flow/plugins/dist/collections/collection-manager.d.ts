/**
 * Plugin Collection Manager
 *
 * Manages collections of plugins with activation/deactivation,
 * category filtering, and state persistence.
 */
import type { IPlugin, PluginFactory } from '../core/plugin-interface.js';
import type { PluginRegistry } from '../registry/plugin-registry.js';
export type PluginCategory = 'agent' | 'task' | 'tool' | 'memory' | 'provider' | 'hook' | 'worker' | 'integration' | 'database' | 'utility';
export type PluginCapability = 'network' | 'filesystem' | 'subprocess' | 'memory' | 'database' | 'llm' | 'mcp';
export interface PluginCollectionEntry {
    readonly plugin: IPlugin | PluginFactory;
    readonly defaultEnabled: boolean;
    readonly category: PluginCategory;
    readonly tags?: string[];
    readonly requiredCapabilities?: PluginCapability[];
    readonly description?: string;
}
export interface PluginCollection {
    readonly id: string;
    readonly name: string;
    readonly version: string;
    readonly description?: string;
    readonly author?: string;
    readonly license?: string;
    readonly repository?: string;
    readonly categories?: PluginCategory[];
    readonly plugins: PluginCollectionEntry[];
}
export interface CollectionManagerState {
    version: string;
    collections: string[];
    enabledPlugins: Record<string, string[]>;
    disabledPlugins: Record<string, string[]>;
    pluginSettings: Record<string, Record<string, unknown>>;
}
export interface CollectionManagerConfig {
    registry: PluginRegistry;
    autoInitialize?: boolean;
    stateFile?: string;
}
export interface CollectionStats {
    totalCollections: number;
    totalPlugins: number;
    enabledPlugins: number;
    disabledPlugins: number;
    byCategory: Record<PluginCategory, number>;
}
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
export declare class PluginCollectionManager {
    private collections;
    private resolvedEntries;
    private enabledOverrides;
    private disabledOverrides;
    private pluginSettings;
    private registry;
    private autoInitialize;
    constructor(config: CollectionManagerConfig);
    /**
     * Load a plugin collection.
     */
    loadCollection(collection: PluginCollection): Promise<void>;
    /**
     * Unload a plugin collection.
     */
    unloadCollection(collectionId: string): Promise<void>;
    /**
     * List all loaded collections.
     */
    listCollections(): PluginCollection[];
    /**
     * Get a collection by ID.
     */
    getCollection(id: string): PluginCollection | undefined;
    /**
     * Enable a plugin from a collection.
     */
    enablePlugin(collectionId: string, pluginName: string): Promise<void>;
    /**
     * Disable a plugin from a collection.
     */
    disablePlugin(collectionId: string, pluginName: string): Promise<void>;
    /**
     * Check if a plugin is enabled.
     */
    isEnabled(collectionId: string, pluginName: string): boolean;
    /**
     * Toggle a plugin's enabled state.
     */
    togglePlugin(collectionId: string, pluginName: string): Promise<boolean>;
    /**
     * Enable all plugins in a collection.
     */
    enableAll(collectionId: string): Promise<void>;
    /**
     * Disable all plugins in a collection.
     */
    disableAll(collectionId: string): Promise<void>;
    /**
     * Enable all plugins in a category across all collections.
     */
    enableCategory(category: PluginCategory): Promise<void>;
    /**
     * Disable all plugins in a category across all collections.
     */
    disableCategory(category: PluginCategory): Promise<void>;
    /**
     * Get all plugins by category.
     */
    getPluginsByCategory(category: PluginCategory): Array<{
        collectionId: string;
        entry: PluginCollectionEntry;
        enabled: boolean;
    }>;
    /**
     * Get all plugins by tag.
     */
    getPluginsByTag(tag: string): Array<{
        collectionId: string;
        entry: PluginCollectionEntry;
        enabled: boolean;
    }>;
    /**
     * Search plugins by name or description.
     */
    searchPlugins(query: string): Array<{
        collectionId: string;
        entry: PluginCollectionEntry;
        pluginName: string;
        enabled: boolean;
        score: number;
    }>;
    /**
     * Get settings for a plugin.
     */
    getPluginSettings(pluginName: string): Record<string, unknown>;
    /**
     * Set settings for a plugin.
     */
    setPluginSettings(pluginName: string, settings: Record<string, unknown>): void;
    /**
     * Update settings for a plugin (merge with existing).
     */
    updatePluginSettings(pluginName: string, settings: Record<string, unknown>): void;
    /**
     * Export current state.
     */
    exportState(): CollectionManagerState;
    /**
     * Import state (does not load collections, just restores overrides).
     */
    importState(state: CollectionManagerState): void;
    /**
     * Save state to a JSON string.
     */
    serializeState(): string;
    /**
     * Load state from a JSON string.
     */
    deserializeState(json: string): void;
    /**
     * Get collection statistics.
     */
    getStats(): CollectionStats;
    private resolvePlugin;
    private findResolvedEntry;
    private isPluginEnabledSync;
    private registerResolvedPlugin;
}
export declare function getDefaultCollectionManager(): PluginCollectionManager | null;
export declare function setDefaultCollectionManager(manager: PluginCollectionManager): void;
//# sourceMappingURL=collection-manager.d.ts.map