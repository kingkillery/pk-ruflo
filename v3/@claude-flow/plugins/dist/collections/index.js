/**
 * Plugin Collections
 *
 * Re-exports for the collection management system.
 */
export { PluginCollectionManager, getDefaultCollectionManager, setDefaultCollectionManager, } from './collection-manager.js';
export { 
// Individual plugins
sessionPlugin, memoryCoordinatorPlugin, eventBusPlugin, coderAgentPlugin, testerAgentPlugin, reviewerAgentPlugin, gitIntegrationPlugin, linterPlugin, sonaPlugin, reasoningBankPlugin, patternLearningPlugin, hiveMindPlugin, maestroPlugin, consensusPlugin, coordinatorAgentPlugin, inputValidationPlugin, pathSecurityPlugin, auditLogPlugin, securityScanPlugin, metricsPlugin, cachePlugin, 
// Collections
coreCollection, developmentCollection, intelligenceCollection, swarmCollection, securityCollection, utilityCollection, officialCollections, 
// Helpers
getAllOfficialPlugins, getOfficialCollection, } from './official/index.js';
//# sourceMappingURL=index.js.map