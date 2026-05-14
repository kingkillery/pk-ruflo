/**
 * @claude-flow/claims - Infrastructure Layer
 *
 * Exports persistence implementations for the claims module.
 *
 * @module v3/claims/infrastructure
 */
export { InMemoryClaimRepository, createClaimRepository, } from './claim-repository.js';
export { InMemoryClaimEventStore, createClaimEventStore, type EventFilter, type EventSubscription, } from './event-store.js';
export { LocalHlc, HlcSkewError, compareHlc, hlcToWallMs, wallMsToHlc, zeroHlc, DEFAULT_MAX_SKEW_MS, type HlcTimestamp, type IHlc, type PhysicalClock, } from './hlc.js';
export { zeroVectorClock, tickVectorClock, mergeVectorClocks, compareVectorClocks, areConcurrent, vectorClockToString, pruneVectorClock, type VectorClock, type VectorClockOrder, } from './vector-clock.js';
export { FederationBridge, PiiLeakPreventedError, CLAIM_EVENT_MESSAGE_TYPE, type FederationEnvelope, type IFederationTransport, type ClaimEventEnvelopePayload, type FederationBridgeOptions, } from './federation-bridge.js';
export { FederatedClaimEventStore, ConcurrentWriteError, type FederatedClaimEventStoreOptions, type FederationMetadata, } from './federated-event-store.js';
export { FederatedClaimRepository, type FederatedClaimRepositoryOptions, type FederatedQueryOptions, } from './federated-claim-repository.js';
//# sourceMappingURL=index.d.ts.map