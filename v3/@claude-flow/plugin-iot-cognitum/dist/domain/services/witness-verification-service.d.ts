export interface WitnessEntry {
    epoch: number;
    action?: string;
    signature?: string;
    timestamp?: string;
    hash?: string;
    previous_hash?: string;
}
export interface WitnessGap {
    deviceId: string;
    fromEpoch: number;
    toEpoch: number;
    missingCount: number;
}
export interface WitnessVerificationResult {
    deviceId: string;
    chainLength: number;
    verified: boolean;
    gaps: WitnessGap[];
    headEpoch: number;
    headHash: string;
    integrityScore: number;
}
export interface WitnessVerificationDeps {
    getWitnessChain: (deviceId: string) => Promise<{
        length?: number;
        head?: string;
        entries?: Array<{
            epoch: number;
            action?: string;
            signature?: string;
            timestamp?: string;
            hash?: string;
            previous_hash?: string;
        }>;
    }>;
}
export declare class WitnessVerificationService {
    private readonly deps;
    constructor(deps: WitnessVerificationDeps);
    verifyChain(deviceId: string): Promise<WitnessVerificationResult>;
    private detectGaps;
    private verifyHashChain;
}
//# sourceMappingURL=witness-verification-service.d.ts.map