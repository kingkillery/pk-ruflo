import { FederationNode } from '../entities/federation-node.js';
import { FederationSession } from '../entities/federation-session.js';
export interface HandshakeChallenge {
    readonly challengeId: string;
    readonly nonce: string;
    readonly timestamp: string;
    readonly sourceNodeId: string;
    readonly targetNodeId: string;
}
export interface HandshakeChallengeResponse {
    readonly challengeId: string;
    readonly signedNonce: string;
    readonly publicKey: string;
    readonly capabilities: readonly string[];
}
export interface HandshakeResult {
    readonly success: boolean;
    readonly session?: FederationSession;
    readonly error?: string;
}
export interface HandshakeServiceDeps {
    generateSessionId: () => string;
    generateSessionToken: () => string;
    generateNonce: () => string;
    signChallenge: (nonce: string) => Promise<string>;
    verifySignature: (nonce: string, signature: string, publicKey: string) => Promise<boolean>;
    getLocalNodeId: () => string;
    getLocalPublicKey: () => string;
    getLocalCapabilities: () => readonly string[];
}
export interface HandshakeConfig {
    readonly sessionTtlMs: number;
    readonly maxSessionTtlMs: number;
    readonly heartbeatIntervalMs: number;
    readonly challengeTimeoutMs: number;
}
export declare class HandshakeService {
    private readonly deps;
    private readonly config;
    private readonly pendingChallenges;
    constructor(deps: HandshakeServiceDeps, config?: Partial<HandshakeConfig>);
    initiateHandshake(remoteNode: FederationNode): Promise<HandshakeChallenge>;
    respondToHandshake(challenge: HandshakeChallenge): Promise<HandshakeChallengeResponse>;
    verifyChallenge(response: HandshakeChallengeResponse, remoteNode: FederationNode): Promise<HandshakeResult>;
    renewSession(session: FederationSession): FederationSession;
    private cleanExpiredChallenges;
}
//# sourceMappingURL=handshake-service.d.ts.map