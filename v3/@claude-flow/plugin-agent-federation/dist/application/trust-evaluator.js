import { TrustLevel, TRUST_TRANSITION_THRESHOLDS } from '../domain/entities/trust-level.js';
const THREAT_WINDOW_CONFIG = {
    detections: [],
    windowMs: 3_600_000,
    threshold: 2,
};
export class TrustEvaluator {
    deps;
    threatWindows;
    constructor(deps = {}) {
        this.deps = deps;
        this.threatWindows = new Map();
    }
    computeScore(metrics, uptimeRatio) {
        const totalAttempted = metrics.messagesSent + metrics.messagesReceived;
        const successRate = totalAttempted > 0
            ? (totalAttempted - metrics.hmacFailures) / totalAttempted
            : 0;
        const uptime = Math.max(0, Math.min(1, uptimeRatio));
        const threatPenalty = this.computeThreatPenalty(metrics.threatDetections, totalAttempted);
        const dataIntegrityScore = totalAttempted > 0
            ? 1 - (metrics.hmacFailures / totalAttempted)
            : 1;
        const score = 0.4 * successRate +
            0.2 * uptime +
            0.2 * (1 - threatPenalty) +
            0.2 * dataIntegrityScore;
        const components = {
            successRate,
            uptime,
            threatPenalty,
            dataIntegrityScore,
        };
        return { score: Math.max(0, Math.min(1, score)), components };
    }
    evaluateTransition(node, metrics, uptimeRatio, hasInstitutionalAttestation = false) {
        const { score, components } = this.computeScore(metrics, uptimeRatio);
        const currentLevel = node.trustLevel;
        node.updateTrustScore(score);
        const upgrade = this.checkUpgrade(currentLevel, score, metrics.totalInteractions, hasInstitutionalAttestation);
        if (upgrade !== null) {
            const result = {
                previousLevel: currentLevel,
                newLevel: upgrade,
                score,
                components,
                reason: `Score ${score.toFixed(3)} meets upgrade threshold for level ${upgrade}`,
                requiresHumanApproval: upgrade === TrustLevel.PRIVILEGED,
            };
            if (!result.requiresHumanApproval) {
                node.updateTrustLevel(upgrade);
            }
            this.deps.onTrustChange?.(node.nodeId, result);
            return result;
        }
        const downgrade = this.checkDowngrade(currentLevel, score);
        if (downgrade !== null) {
            const result = {
                previousLevel: currentLevel,
                newLevel: downgrade,
                score,
                components,
                reason: `Score ${score.toFixed(3)} dropped below downgrade threshold for level ${currentLevel}`,
                requiresHumanApproval: false,
            };
            node.updateTrustLevel(downgrade);
            this.deps.onTrustChange?.(node.nodeId, result);
            return result;
        }
        return null;
    }
    downgrade(node, reason) {
        const previousLevel = node.trustLevel;
        node.updateTrustLevel(TrustLevel.UNTRUSTED);
        node.updateTrustScore(0);
        const result = {
            previousLevel,
            newLevel: TrustLevel.UNTRUSTED,
            score: 0,
            components: { successRate: 0, uptime: 0, threatPenalty: 1, dataIntegrityScore: 0 },
            reason: `Immediate downgrade: ${reason}`,
            requiresHumanApproval: false,
        };
        this.deps.onTrustChange?.(node.nodeId, result);
        return result;
    }
    recordThreatDetection(nodeId) {
        const now = new Date();
        const detections = this.threatWindows.get(nodeId) ?? [];
        detections.push(now);
        const windowStart = now.getTime() - THREAT_WINDOW_CONFIG.windowMs;
        const recentDetections = detections.filter(d => d.getTime() > windowStart);
        this.threatWindows.set(nodeId, recentDetections);
        return recentDetections.length >= THREAT_WINDOW_CONFIG.threshold;
    }
    checkUpgrade(currentLevel, score, totalInteractions, hasInstitutionalAttestation) {
        if (currentLevel >= TrustLevel.PRIVILEGED)
            return null;
        const nextLevel = currentLevel + 1;
        const transitionKey = `${currentLevel}->${nextLevel}`;
        const threshold = TRUST_TRANSITION_THRESHOLDS[transitionKey];
        if (!threshold)
            return null;
        if (score < threshold.upgradeScore)
            return null;
        if (totalInteractions < threshold.minInteractions)
            return null;
        if (nextLevel === TrustLevel.PRIVILEGED && !hasInstitutionalAttestation) {
            return null;
        }
        return nextLevel;
    }
    checkDowngrade(currentLevel, score) {
        if (currentLevel <= TrustLevel.UNTRUSTED)
            return null;
        const transitionKey = `${currentLevel - 1}->${currentLevel}`;
        const threshold = TRUST_TRANSITION_THRESHOLDS[transitionKey];
        if (!threshold)
            return null;
        if (score < threshold.downgradeScore) {
            return (currentLevel - 1);
        }
        return null;
    }
    computeThreatPenalty(threatCount, totalMessages) {
        if (totalMessages === 0)
            return 0;
        const ratio = threatCount / totalMessages;
        return Math.min(1, ratio * 10);
    }
}
//# sourceMappingURL=trust-evaluator.js.map