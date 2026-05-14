import { TrustLevel } from '../domain/entities/trust-level.js';
import { FederationNode } from '../domain/entities/federation-node.js';
import { type SessionMetrics } from '../domain/entities/federation-session.js';
export interface TrustScoreComponents {
    readonly successRate: number;
    readonly uptime: number;
    readonly threatPenalty: number;
    readonly dataIntegrityScore: number;
}
export interface TrustTransitionResult {
    readonly previousLevel: TrustLevel;
    readonly newLevel: TrustLevel;
    readonly score: number;
    readonly components: TrustScoreComponents;
    readonly reason: string;
    readonly requiresHumanApproval: boolean;
}
export type ImmediateDowngradeReason = 'repeated-threat-detection' | 'hmac-verification-failure' | 'session-hijack-attempt';
export interface TrustEvaluatorDeps {
    onTrustChange?: (nodeId: string, result: TrustTransitionResult) => void;
}
export interface ThreatWindow {
    readonly detections: Date[];
    readonly windowMs: number;
    readonly threshold: number;
}
export declare class TrustEvaluator {
    private readonly deps;
    private readonly threatWindows;
    constructor(deps?: TrustEvaluatorDeps);
    computeScore(metrics: SessionMetrics, uptimeRatio: number): {
        score: number;
        components: TrustScoreComponents;
    };
    evaluateTransition(node: FederationNode, metrics: SessionMetrics, uptimeRatio: number, hasInstitutionalAttestation?: boolean): TrustTransitionResult | null;
    downgrade(node: FederationNode, reason: ImmediateDowngradeReason): TrustTransitionResult;
    recordThreatDetection(nodeId: string): boolean;
    private checkUpgrade;
    private checkDowngrade;
    private computeThreatPenalty;
}
//# sourceMappingURL=trust-evaluator.d.ts.map