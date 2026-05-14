/**
 * Federated event store — vector-clock-versioned wrapper around the local
 * `InMemoryClaimEventStore`.
 *
 * Each appended event carries a `vclock` (vector clock) and an `hlc` (hybrid
 * logical clock) attached as additional metadata. On append the store:
 *
 *   1. Detects concurrent writes by comparing the new event's vclock with
 *      the latest accepted vclock for the aggregate. If they're concurrent
 *      (neither happens-before the other), the append is REJECTED with
 *      `ConcurrentWriteError` — the application layer (claim service /
 *      work-stealing service) is expected to surface this as a contest
 *      and resolve it via the existing contest mechanism.
 *
 *   2. Publishes the event to the federation via the bridge after the local
 *      append succeeds. PII detected during the publish causes the local
 *      append to be rolled back via the bridge throwing.
 *
 *   3. Accepts inbound events from federation peers via `applyRemoteEvent`.
 *      Remote events are merged into the local clock and appended to the
 *      local store with a flag distinguishing them from local writes.
 *
 * Backwards compatibility: the wrapper is opt-in. Callers that don't need
 * federation continue to use `InMemoryClaimEventStore` directly. The
 * IClaimEventStore interface contract is preserved so existing code paths
 * see a vector-clock-aware store as just an event store.
 *
 * @module v3/claims/infrastructure/federated-event-store
 * @see ADR-101 Component B
 */
import type { ClaimDomainEvent, AllExtendedClaimEvents, ClaimEventType, ExtendedClaimEventType } from '../domain/events.js';
import type { IClaimEventStore } from '../domain/repositories.js';
import type { ClaimId, IssueId } from '../domain/types.js';
import type { InMemoryClaimEventStore } from './event-store.js';
import type { IHlc, HlcTimestamp } from './hlc.js';
import { type VectorClock } from './vector-clock.js';
import type { FederationBridge } from './federation-bridge.js';
/**
 * Thrown when an append would cause a concurrent-write conflict against
 * an existing remote-accepted event for the same aggregate. The caller
 * should surface this as a steal contest.
 */
export declare class ConcurrentWriteError extends Error {
    readonly aggregateId: string;
    readonly localVclock: VectorClock;
    readonly remoteVclock: VectorClock;
    constructor(aggregateId: string, localVclock: VectorClock, remoteVclock: VectorClock);
}
/**
 * The additional metadata fields a federated event carries.
 * Stored in `event.metadata.federation` so they don't perturb the existing
 * event shape that older readers expect.
 */
export interface FederationMetadata {
    readonly hlc: HlcTimestamp;
    readonly vclock: VectorClock;
    readonly originNodeId: string;
    readonly arrivedFromFederation?: boolean;
    readonly envelopeSignature?: string;
}
export interface FederatedClaimEventStoreOptions {
    /** The underlying local event store this wraps. */
    readonly local: InMemoryClaimEventStore;
    /** This node's HLC. */
    readonly hlc: IHlc;
    /** Stable identifier for this federation node. */
    readonly nodeId: string;
    /** Bridge for cross-node publish. Optional — single-node mode skips publish. */
    readonly bridge?: FederationBridge;
}
export declare class FederatedClaimEventStore implements IClaimEventStore {
    private readonly local;
    private readonly hlc;
    private readonly nodeId;
    private readonly bridge?;
    private readonly aggregates;
    constructor(opts: FederatedClaimEventStoreOptions);
    initialize(): Promise<void>;
    shutdown(): Promise<void>;
    append(event: ClaimDomainEvent): Promise<void>;
    appendBatch(events: ClaimDomainEvent[]): Promise<void>;
    /**
     * Apply an event received from a federation peer.
     * Throws `ConcurrentWriteError` if the remote event is concurrent with our
     * latest known state for the aggregate; the caller should surface this as
     * a contest.
     */
    applyRemoteEvent(event: ClaimDomainEvent, remoteVclock: VectorClock, remoteHlc: HlcTimestamp, envelopeSignature?: string): Promise<void>;
    getEvents(claimId: ClaimId, fromVersion?: number): Promise<ClaimDomainEvent[]>;
    getEventsByType(type: string): Promise<ClaimDomainEvent[]>;
    getEventsByIssueId(issueId: IssueId): Promise<ClaimDomainEvent[]>;
    subscribe(eventTypes: (ClaimEventType | ExtendedClaimEventType)[], handler: (event: AllExtendedClaimEvents) => void | Promise<void>): () => void;
    /** Read-only snapshot of the per-aggregate vclock state. */
    getAggregateVclock(aggregateId: string): VectorClock;
    /**
     * Detects if a remote vclock would cause a concurrent-write conflict
     * against current local state. Read-only — safe to call before applyRemoteEvent.
     */
    wouldConflict(aggregateId: string, remoteVclock: VectorClock): boolean;
    private rollbackLastAppend;
}
//# sourceMappingURL=federated-event-store.d.ts.map