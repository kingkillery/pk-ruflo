/**
 * Vector Clock for federated claim aggregates.
 *
 * Replaces the per-aggregate integer `version` counter in
 * `InMemoryClaimEventStore` with a per-aggregate vector clock that captures
 * causal history across nodes. Two events with concurrent vector clocks
 * (neither is happens-before the other) signal a true concurrent-write
 * conflict that the application layer must resolve via the existing contest
 * mechanism.
 *
 * @module v3/claims/infrastructure/vector-clock
 * @see ADR-101 Component B
 */
/**
 * A vector clock — `{[nodeId]: integer}` representing the causal history
 * seen at the issuing node when an event was created.
 */
export interface VectorClock {
    readonly clocks: Readonly<Record<string, number>>;
}
/**
 * The all-zero vector clock. Used as the seed for new aggregates.
 */
export declare function zeroVectorClock(): VectorClock;
/**
 * Increment the entry for `nodeId` in `vc` by 1.
 * Used when a node generates a new local event.
 *
 * Pure function — does not mutate `vc`.
 */
export declare function tickVectorClock(vc: VectorClock, nodeId: string): VectorClock;
/**
 * Merge two vector clocks by taking the per-node maximum.
 * Used when a node receives a remote event — the merged clock represents
 * "everything I know about, plus everything the remote knows about."
 *
 * Pure function — returns a new VectorClock.
 */
export declare function mergeVectorClocks(a: VectorClock, b: VectorClock): VectorClock;
/**
 * Result of comparing two vector clocks. Unlike scalar clocks, vector
 * clocks form a partial order — two clocks can be EQUAL, BEFORE, AFTER,
 * or CONCURRENT (genuinely incomparable).
 */
export type VectorClockOrder = 'equal' | 'before' | 'after' | 'concurrent';
/**
 * Compare two vector clocks. Returns:
 *   - 'equal'      : a and b are identical
 *   - 'before'     : a happens-before b (a ⊑ b strict)
 *   - 'after'      : b happens-before a
 *   - 'concurrent' : neither dominates — true concurrent writes
 *
 * Reference: Lamport 1978, "Time, Clocks, and the Ordering of Events".
 */
export declare function compareVectorClocks(a: VectorClock, b: VectorClock): VectorClockOrder;
/**
 * `true` iff a and b are concurrent (neither happens-before the other).
 * The contest mechanism in `WorkStealingService` is invoked exactly when
 * this returns `true` for two writes against the same claim aggregate.
 */
export declare function areConcurrent(a: VectorClock, b: VectorClock): boolean;
/**
 * Serialize a vector clock to a stable string representation, suitable for
 * use as an idempotency key or log line. Sorted by nodeId for determinism.
 */
export declare function vectorClockToString(vc: VectorClock): string;
/**
 * Prune entries for nodes no longer in the federation.
 * Used during peer-eviction (per ADR-097) to keep clocks bounded.
 *
 * @param vc      Vector clock to prune
 * @param keepers Set of nodeIds that should remain
 */
export declare function pruneVectorClock(vc: VectorClock, keepers: ReadonlySet<string>): VectorClock;
//# sourceMappingURL=vector-clock.d.ts.map