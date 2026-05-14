/**
 * Plugin Collections
 *
 * Re-exports for the collection management system.
 */
export { PluginCollectionManager, getDefaultCollectionManager, setDefaultCollectionManager, type PluginCollection, type PluginCollectionEntry, type PluginCategory, type PluginCapability, type CollectionManagerState, type CollectionManagerConfig, type CollectionStats, } from './collection-manager.js';
export { sessionPlugin, memoryCoordinatorPlugin, eventBusPlugin, coderAgentPlugin, testerAgentPlugin, reviewerAgentPlugin, gitIntegrationPlugin, linterPlugin, sonaPlugin, reasoningBankPlugin, patternLearningPlugin, hiveMindPlugin, maestroPlugin, consensusPlugin, coordinatorAgentPlugin, inputValidationPlugin, pathSecurityPlugin, auditLogPlugin, securityScanPlugin, metricsPlugin, cachePlugin, coreCollection, developmentCollection, intelligenceCollection, swarmCollection, securityCollection, utilityCollection, officialCollections, getAllOfficialPlugins, getOfficialCollection, } from './official/index.js';
//# sourceMappingURL=index.d.ts.map