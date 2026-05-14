/**
 * @claude-flow/claims - Infrastructure Layer
 *
 * Exports persistence implementations for the claims module.
 *
 * @module v3/claims/infrastructure
 */
// Claim Repository
export { InMemoryClaimRepository, createClaimRepository, } from './claim-repository.js';
// Event Store
export { InMemoryClaimEventStore, createClaimEventStore, } from './event-store.js';
// Hybrid Logical Clock (ADR-101 Component A)
export { LocalHlc, HlcSkewError, compareHlc, hlcToWallMs, wallMsToHlc, zeroHlc, DEFAULT_MAX_SKEW_MS, } from './hlc.js';
// Vector Clock (ADR-101 Component B)
export { zeroVectorClock, tickVectorClock, mergeVectorClocks, compareVectorClocks, areConcurrent, vectorClockToString, pruneVectorClock, } from './vector-clock.js';
// Federation Bridge (ADR-101 Component B — single seam to federation envelopes)
export { FederationBridge, PiiLeakPreventedError, CLAIM_EVENT_MESSAGE_TYPE, } from './federation-bridge.js';
// Federated Event Store (ADR-101 Component B)
export { FederatedClaimEventStore, ConcurrentWriteError, } from './federated-event-store.js';
// Federated Claim Repository (ADR-101 Component B)
export { FederatedClaimRepository, } from './federated-claim-repository.js';
//# sourceMappingURL=index.js.map