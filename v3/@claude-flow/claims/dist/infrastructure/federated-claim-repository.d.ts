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
import type { ClaimId, IssueId, Claimant, ClaimStatus, IssueClaim, IssueClaimWithStealing, AgentType } from '../domain/types.js';
import type { IClaimRepository } from '../domain/repositories.js';
import type { IIssueClaimRepository } from '../domain/types.js';
import type { InMemoryClaimRepository } from './claim-repository.js';
/**
 * Options for cross-node-aware queries.
 */
export interface FederatedQueryOptions {
    /**
     * If true, query reaches into the federation to discover claims that
     * exist on remote peers but have not yet replicated locally. Currently
     * a no-op (returns local results only); reserved for the next iteration
     * where peer querying lands.
     */
    includeRemote?: boolean;
}
export interface FederatedClaimRepositoryOptions {
    /** The underlying local repository this wraps. */
    readonly local: InMemoryClaimRepository;
    /** Stable identifier for this federation node (kept for diagnostics). */
    readonly nodeId: string;
}
/**
 * Federation-aware claim repository.
 *
 * Implements the existing `IClaimRepository` and `IIssueClaimRepository`
 * contracts unchanged so existing call sites compose without modification.
 */
export declare class FederatedClaimRepository implements IClaimRepository, IIssueClaimRepository {
    private readonly local;
    private readonly nodeId;
    constructor(opts: FederatedClaimRepositoryOptions);
    initialize(): Promise<void>;
    shutdown(): Promise<void>;
    save(claim: IssueClaim | IssueClaimWithStealing): Promise<void>;
    update(claim: IssueClaimWithStealing): Promise<void>;
    delete(claimId: ClaimId): Promise<void>;
    findById(claimId: ClaimId): Promise<IssueClaimWithStealing | null>;
    findByIssueId(issueId: IssueId, repository?: string): Promise<IssueClaimWithStealing | null>;
    /**
     * Find claims by claimant identity (matches IClaimRepository signature).
     * The optional `_opts` parameter is reserved for cross-node fan-out;
     * callers passing `includeRemote: true` today receive local results.
     */
    findByClaimant(claimant: Claimant, _opts?: FederatedQueryOptions): Promise<IssueClaim[]>;
    findByAgentId(agentId: string): Promise<IssueClaimWithStealing[]>;
    findByStatus(status: ClaimStatus): Promise<IssueClaim[]>;
    findStealable(agentType?: AgentType): Promise<IssueClaimWithStealing[]>;
    findContested(): Promise<IssueClaimWithStealing[]>;
    findAll(): Promise<IssueClaimWithStealing[]>;
    /** IClaimRepository.countByClaimant takes a Claimant; we pass through its id. */
    countByClaimant(claimantId: string): Promise<number>;
    countByAgentId(agentId: string): Promise<number>;
    findActiveClaims(): Promise<IssueClaim[]>;
    findStaleClaims(staleSince: Date): Promise<IssueClaim[]>;
    findClaimsWithPendingHandoffs(): Promise<IssueClaim[]>;
}
//# sourceMappingURL=federated-claim-repository.d.ts.map