/**
 * Dependency Graph
 *
 * Manages plugin dependencies with version constraint checking,
 * safe unload detection, and topological sorting.
 */
export interface PluginDependency {
    name: string;
    version: string;
    optional?: boolean;
    peerDependency?: boolean;
}
export interface DependencyNode {
    name: string;
    version: string;
    dependencies: PluginDependency[];
}
export interface DependencyError {
    type: 'missing' | 'version_mismatch' | 'circular';
    plugin: string;
    dependency?: string;
    required?: string;
    actual?: string;
    message: string;
}
/**
 * Parse a semver version string.
 */
export declare function parseVersion(version: string): {
    major: number;
    minor: number;
    patch: number;
} | null;
/**
 * Compare two semver versions.
 * Returns: -1 if a < b, 0 if a == b, 1 if a > b
 */
export declare function compareVersions(a: string, b: string): number;
/**
 * Check if a version satisfies a semver range.
 *
 * Supported formats:
 * - "*" - any version
 * - "3.0.0" - exact version
 * - "^3.0.0" - compatible with 3.x.x (major must match)
 * - "~3.1.0" - approximately 3.1.x (major.minor must match)
 * - ">=3.0.0" - greater than or equal
 * - "<=3.0.0" - less than or equal
 * - ">3.0.0" - greater than
 * - "<3.0.0" - less than
 * - ">=2.0.0 <3.0.0" - range (space-separated)
 */
export declare function satisfiesVersion(range: string, version: string): boolean;
/**
 * Dependency graph for plugin management.
 *
 * Features:
 * - Version constraint validation
 * - Circular dependency detection
 * - Safe unload checking (no dependents)
 * - Topological sort for load order
 * - Depth-level grouping for parallel initialization
 */
export declare class DependencyGraph {
    private nodes;
    private dependencies;
    private dependents;
    /**
     * Add a plugin to the graph.
     */
    addPlugin(name: string, version: string, dependencies?: PluginDependency[]): void;
    /**
     * Remove a plugin from the graph.
     */
    removePlugin(name: string): void;
    /**
     * Check if a plugin exists in the graph.
     */
    hasPlugin(name: string): boolean;
    /**
     * Get plugin version.
     */
    getVersion(name: string): string | undefined;
    /**
     * Get direct dependencies of a plugin.
     */
    getDependencies(name: string): string[];
    /**
     * Get direct dependents of a plugin (plugins that depend on it).
     */
    getDependents(name: string): string[];
    /**
     * Get all transitive dependencies of a plugin.
     */
    getAllDependencies(name: string): string[];
    /**
     * Get all transitive dependents of a plugin.
     */
    getAllDependents(name: string): string[];
    /**
     * Check if a plugin can be safely removed (no dependents).
     */
    canSafelyRemove(name: string): boolean;
    /**
     * Get the order to remove plugins for cascade unload.
     * Returns plugins in reverse dependency order (dependents first).
     */
    getRemovalOrder(name: string): string[];
    /**
     * Validate all dependencies and return errors.
     */
    validate(): DependencyError[];
    /**
     * Detect circular dependencies.
     * Returns array of cycles (each cycle is an array of plugin names).
     */
    detectCircular(): string[][];
    /**
     * Get topological sort order for loading plugins.
     * Dependencies come before dependents.
     */
    getLoadOrder(): string[];
    /**
     * Get plugins grouped by dependency depth.
     * Level 0 = no dependencies, Level 1 = depends only on level 0, etc.
     *
     * Useful for parallel initialization: init all level N before starting level N+1.
     */
    getDepthLevels(): string[][];
    /**
     * Get all plugin names.
     */
    getPluginNames(): string[];
    /**
     * Get plugin count.
     */
    size(): number;
    /**
     * Clear the graph.
     */
    clear(): void;
    /**
     * Export graph state for debugging.
     */
    toJSON(): object;
}
//# sourceMappingURL=dependency-graph.d.ts.map