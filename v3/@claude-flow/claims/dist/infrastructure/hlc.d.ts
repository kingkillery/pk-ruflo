/**
 * Hybrid Logical Clock (HLC).
 *
 * Implements Kulkarni et al. 2014 — 64-bit-ish timestamps that:
 *   - monotonically advance on every event, even when wall clock goes backward,
 *   - track causality across nodes the way Lamport clocks do,
 *   - stay within a small bounded skew of physical time so they remain
 *     human-readable for debugging.
 *
 * In single-node mode the HLC degenerates: `physicalMs` tracks the wall clock
 * exactly and `logical` stays at 0, so HLC values are pairwise-comparable to
 * plain Unix timestamps. This is the property that lets ADR-101 wire HLC into
 * existing Date-based callsites without breaking single-node deployments.
 *
 * @module v3/claims/infrastructure/hlc
 * @see ADR-101 Component A
 */
/**
 * Maximum skew (ms) we will accept from a remote HLC before clamping.
 * Default 30 s. Configurable per federation.
 */
export declare const DEFAULT_MAX_SKEW_MS = 30000;
/**
 * A point in HLC time.
 *
 * Encoding choice: a plain object rather than a packed bigint. We store these
 * in JSON-serialized federation envelopes and in event logs that are read by
 * humans during postmortems. Readability beats 8-byte packing at this scale.
 */
export interface HlcTimestamp {
    /** Wall-clock millis at issuance, possibly bumped forward by causal events. */
    readonly physicalMs: number;
    /** Tie-breaker: monotonic counter incremented when two HLCs share a physicalMs. */
    readonly logical: number;
    /** Issuing node identifier. Lets `compare` deterministically order HLCs from different nodes that share (physicalMs, logical). */
    readonly nodeId: string;
}
/**
 * The all-zero HLC. Used to represent "no clock seen yet" — e.g., events
 * loaded from a pre-HLC store that need an HLC field for the new code paths.
 * Always sorts before any real HLC.
 */
export declare function zeroHlc(nodeId?: string): HlcTimestamp;
/**
 * Pluggable physical-time source. Tests inject a mock; production uses Date.now.
 */
export type PhysicalClock = () => number;
/**
 * The clock errors we throw on policy violations. Callers can catch these
 * specifically rather than relying on string matching.
 */
export declare class HlcSkewError extends Error {
    readonly receivedPhysicalMs: number;
    readonly localPhysicalMs: number;
    readonly maxSkewMs: number;
    constructor(receivedPhysicalMs: number, localPhysicalMs: number, maxSkewMs: number);
}
/**
 * The clock interface that ClaimService and WorkStealingService depend on.
 * Pure interface so single-node deployments can pass a `LocalHlc` and
 * federated deployments can pass an instance backed by federation gossip.
 */
export interface IHlc {
    /** Generate a new HLC timestamp for a local event. */
    now(): HlcTimestamp;
    /** Update the clock from a received HLC. Returns the updated local time. */
    update(received: HlcTimestamp): HlcTimestamp;
    /** Read-only access to the most recently observed HLC. */
    peek(): HlcTimestamp;
}
/**
 * Local HLC implementation.
 *
 * Construction notes:
 *   - `nodeId` should be stable for the lifetime of a process. For federation
 *     it must be unique across the trust circle; in single-node mode any
 *     constant works.
 *   - The clock is mutable; treat the instance as a process-wide singleton.
 */
export declare class LocalHlc implements IHlc {
    readonly nodeId: string;
    private readonly physicalClock;
    readonly maxSkewMs: number;
    private last;
    constructor(nodeId: string, physicalClock?: PhysicalClock, maxSkewMs?: number);
    now(): HlcTimestamp;
    update(received: HlcTimestamp): HlcTimestamp;
    peek(): HlcTimestamp;
}
/**
 * Compare two HLC timestamps. Returns -1, 0, or +1 like Date comparison.
 *
 * Order: physicalMs, then logical, then nodeId (lexicographic). The nodeId
 * tiebreaker is what makes this a total order across the federation.
 */
export declare function compareHlc(a: HlcTimestamp, b: HlcTimestamp): -1 | 0 | 1;
/**
 * Convert HLC to a plain millisecond timestamp for legacy comparisons.
 * Lossy by design — the logical bits are dropped. Only use this on the
 * boundary with code that can't be HLC-ified yet.
 */
export declare function hlcToWallMs(t: HlcTimestamp): number;
/**
 * Lift a wall-clock millisecond into HLC space at logical=0. Useful for
 * upgrading legacy events on read.
 */
export declare function wallMsToHlc(ms: number, nodeId: string): HlcTimestamp;
//# sourceMappingURL=hlc.d.ts.map