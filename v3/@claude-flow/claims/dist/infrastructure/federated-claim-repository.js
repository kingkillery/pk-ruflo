/**
 * Federated claim repository — wraps `InMemoryClaimRepository` and is the
 * federation-aware face of the claim store.
 *
 * Read paths are local-first: the local replica is authoritative for queries.
 * Cross-node lookups are explicit (`findByClaimant(c, { includeRemote: true })`)
 * and currently no-op until the federation peer-query API lands — this
 * adapter is structured to absorb that capability later without breaking
 * callers.
 *
 * Writes delegate to the wrapped repository. Cross-node replication of
 * mutations is the responsibility of `FederatedClaimEventStore`, which
 * pairs with this repository in the application's DI graph (per ADR-101
 * Component B's "single seam" principle in federation-bridge.ts).
 *
 * @module v3/claims/infrastructure/federated-claim-repository
 * @see ADR-101 Component B
 */
/**
 * Federation-aware claim repository.
 *
 * Implements the existing `IClaimRepository` and `IIssueClaimRepository`
 * contracts unchanged so existing call sites compose without modification.
 */
export class FederatedClaimRepository {
    local;
    // Kept for future use (peer-aware queries) and for diagnostics.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    nodeId;
    constructor(opts) {
        if (!opts.nodeId)
            throw new Error('FederatedClaimRepository requires nodeId');
        this.local = opts.local;
        this.nodeId = opts.nodeId;
    }
    initialize() {
        return this.local.initialize();
    }
    shutdown() {
        return this.local.shutdown();
    }
    // ===========================================================================
    // Writes — delegate
    // ===========================================================================
    save(claim) {
        return this.local.save(claim);
    }
    update(claim) {
        return this.local.update(claim);
    }
    delete(claimId) {
        return this.local.delete(claimId);
    }
    // ===========================================================================
    // Reads — local-first, with `includeRemote` opt-in for forward compat
    // ===========================================================================
    findById(claimId) {
        return this.local.findById(claimId);
    }
    findByIssueId(issueId, repository) {
        return this.local.findByIssueId(issueId, repository);
    }
    /**
     * Find claims by claimant identity (matches IClaimRepository signature).
     * The optional `_opts` parameter is reserved for cross-node fan-out;
     * callers passing `includeRemote: true` today receive local results.
     */
    findByClaimant(claimant, 
    // Reserved; see FederatedQueryOptions docstring.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _opts = {}) {
        return this.local.findByClaimant(claimant);
    }
    findByAgentId(agentId) {
        return this.local.findByAgentId(agentId);
    }
    findByStatus(status) {
        return this.local.findByStatus(status);
    }
    findStealable(agentType) {
        return this.local.findStealable(agentType);
    }
    findContested() {
        return this.local.findContested();
    }
    findAll() {
        return this.local.findAll();
    }
    // ===========================================================================
    // Counts — match IClaimRepository / IIssueClaimRepository signatures
    // ===========================================================================
    /** IClaimRepository.countByClaimant takes a Claimant; we pass through its id. */
    countByClaimant(claimantId) {
        return this.local.countByClaimant(claimantId);
    }
    countByAgentId(agentId) {
        return this.local.countByAgentId(agentId);
    }
    // ===========================================================================
    // IClaimRepository extras — delegate
    // ===========================================================================
    findActiveClaims() {
        return this.local.findActiveClaims();
    }
    findStaleClaims(staleSince) {
        return this.local.findStaleClaims(staleSince);
    }
    findClaimsWithPendingHandoffs() {
        return this.local.findClaimsWithPendingHandoffs();
    }
}
//# sourceMappingURL=federated-claim-repository.js.map