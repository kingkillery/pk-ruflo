/**
 * Official Plugin Collections
 *
 * Pre-built collections of plugins for common use cases.
 */
import type { PluginCollection, PluginCollectionEntry } from '../collection-manager.js';
/**
 * Session management plugin - handles session lifecycle hooks.
 */
export declare const sessionPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Memory coordination plugin - coordinates memory across agents.
 */
export declare const memoryCoordinatorPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Event bus plugin - provides pub/sub messaging.
 */
export declare const eventBusPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Coder agent plugin - provides coding assistance.
 */
export declare const coderAgentPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Tester agent plugin - provides testing assistance.
 */
export declare const testerAgentPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Reviewer agent plugin - provides code review.
 */
export declare const reviewerAgentPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Git integration plugin - provides Git operations.
 */
export declare const gitIntegrationPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Linter plugin - provides code linting.
 */
export declare const linterPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * SONA integration plugin - self-optimizing neural architecture.
 */
export declare const sonaPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * ReasoningBank plugin - stores and retrieves reasoning patterns.
 */
export declare const reasoningBankPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Pattern learning plugin - learns from task execution.
 */
export declare const patternLearningPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * HiveMind plugin - collective intelligence coordination.
 */
export declare const hiveMindPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Maestro plugin - workflow orchestration.
 */
export declare const maestroPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Consensus plugin - Byzantine fault-tolerant consensus.
 */
export declare const consensusPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Coordinator agent plugin - swarm coordination.
 */
export declare const coordinatorAgentPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Input validation plugin - validates all inputs.
 */
export declare const inputValidationPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Path security plugin - prevents path traversal.
 */
export declare const pathSecurityPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Audit log plugin - logs all operations.
 */
export declare const auditLogPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Security scan plugin - scans for vulnerabilities.
 */
export declare const securityScanPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Metrics plugin - collects and reports metrics.
 */
export declare const metricsPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Cache plugin - provides caching utilities.
 */
export declare const cachePlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * RuVector PostgreSQL Bridge plugin - advanced vector database with AI capabilities.
 *
 * Provides integration with @ruvector/postgres-cli including:
 * - 53+ SQL functions for vector/graph operations
 * - 39 attention mechanisms for neural processing
 * - GNN layers for graph-aware queries
 * - Hyperbolic embeddings for hierarchical data
 * - Self-learning query optimization
 *
 * @see ADR-027, ADR-028, ADR-029
 */
export declare const ruvectorPostgresPlugin: import("../../core/plugin-interface.js").IPlugin;
/**
 * Core collection - essential plugins for Claude Flow operation.
 */
export declare const coreCollection: PluginCollection;
/**
 * Development collection - plugins for software development workflows.
 */
export declare const developmentCollection: PluginCollection;
/**
 * Intelligence collection - AI/ML and learning plugins.
 */
export declare const intelligenceCollection: PluginCollection;
/**
 * Database collection - database and storage plugins.
 */
export declare const databaseCollection: PluginCollection;
/**
 * Swarm collection - multi-agent coordination plugins.
 */
export declare const swarmCollection: PluginCollection;
/**
 * Security collection - security and audit plugins.
 */
export declare const securityCollection: PluginCollection;
/**
 * Utility collection - general utility plugins.
 */
export declare const utilityCollection: PluginCollection;
/**
 * All official collections.
 */
export declare const officialCollections: PluginCollection[];
/**
 * Get all official plugins as a flat list.
 */
export declare function getAllOfficialPlugins(): PluginCollectionEntry[];
/**
 * Get an official collection by ID.
 */
export declare function getOfficialCollection(id: string): PluginCollection | undefined;
//# sourceMappingURL=index.d.ts.map