/**
 * @claude-flow/browser - Browser Service
 * Core application service integrating agent-browser with agentic-flow
 */
import { AgentBrowserAdapter } from '../infrastructure/agent-browser-adapter.js';
import { type BrowserMemoryManager } from '../infrastructure/memory-integration.js';
import { type BrowserSecurityScanner, type ThreatScanResult } from '../infrastructure/security-integration.js';
import type { Snapshot, SnapshotOptions, ActionResult, BrowserTrajectory, BrowserTrajectoryStep, BrowserSwarmConfig, BrowserAgentConfig } from '../domain/types.js';
interface TrajectoryTracker {
    id: string;
    sessionId: string;
    goal: string;
    steps: BrowserTrajectoryStep[];
    startedAt: string;
    lastSnapshot?: Snapshot;
}
export interface BrowserServiceConfig extends Partial<BrowserAgentConfig> {
    enableMemory?: boolean;
    enableSecurity?: boolean;
    requireHttps?: boolean;
    blockedDomains?: string[];
    allowedDomains?: string[];
}
export declare class BrowserService {
    private adapter;
    private sessionId;
    private currentTrajectory?;
    private snapshots;
    private memoryManager?;
    private securityScanner?;
    private config;
    constructor(config?: BrowserServiceConfig);
    /**
     * Start a new trajectory for learning
     */
    startTrajectory(goal: string): string;
    /**
     * Record a step in the current trajectory
     */
    private recordStep;
    /**
     * End trajectory and return for learning (also stores in memory)
     */
    endTrajectory(success: boolean, verdict?: string): Promise<BrowserTrajectory | null>;
    /**
     * Get current trajectory for inspection
     */
    getCurrentTrajectory(): TrajectoryTracker | null;
    /**
     * Navigate to URL with trajectory tracking and security scanning
     */
    open(url: string, options?: {
        waitUntil?: 'load' | 'domcontentloaded' | 'networkidle';
        headers?: Record<string, string>;
        skipSecurityCheck?: boolean;
    }): Promise<ActionResult>;
    /**
     * Scan URL for security threats without navigating
     */
    scanUrl(url: string): Promise<ThreatScanResult>;
    /**
     * Get snapshot with automatic caching
     */
    snapshot(options?: SnapshotOptions): Promise<ActionResult<Snapshot>>;
    /**
     * Click with trajectory tracking
     */
    click(target: string, options?: {
        button?: 'left' | 'right' | 'middle';
        force?: boolean;
    }): Promise<ActionResult>;
    /**
     * Fill input with trajectory tracking and PII scanning
     */
    fill(target: string, value: string, options?: {
        force?: boolean;
        skipPIICheck?: boolean;
    }): Promise<ActionResult>;
    /**
     * Check if content contains PII
     */
    scanForPII(content: string, context?: string): ThreatScanResult;
    /**
     * Type text with trajectory tracking
     */
    type(target: string, text: string, options?: {
        delay?: number;
    }): Promise<ActionResult>;
    /**
     * Press key with trajectory tracking
     */
    press(key: string, delay?: number): Promise<ActionResult>;
    /**
     * Wait for condition
     */
    wait(options: {
        selector?: string;
        timeout?: number;
        text?: string;
        url?: string;
        load?: 'load' | 'domcontentloaded' | 'networkidle';
        fn?: string;
    }): Promise<ActionResult>;
    /**
     * Get element text
     */
    getText(target: string): Promise<ActionResult<string>>;
    /**
     * Execute JavaScript
     */
    eval<T = unknown>(script: string): Promise<ActionResult<T>>;
    /**
     * Take screenshot
     */
    screenshot(options?: {
        path?: string;
        fullPage?: boolean;
    }): Promise<ActionResult<string>>;
    /**
     * Close browser
     */
    close(): Promise<ActionResult>;
    /**
     * Authenticate using header injection (skips login UI)
     */
    authenticateWithHeaders(url: string, headers: Record<string, string>): Promise<ActionResult>;
    /**
     * Fill and submit a form
     */
    submitForm(fields: Array<{
        target: string;
        value: string;
    }>, submitButton: string): Promise<ActionResult>;
    /**
     * Extract data using snapshot refs
     */
    extractData(refs: string[]): Promise<Record<string, string>>;
    /**
     * Navigate and wait for specific element
     */
    navigateAndWait(url: string, selector: string, timeout?: number): Promise<ActionResult>;
    /**
     * Get cached snapshot
     */
    getLatestSnapshot(): Snapshot | null;
    /**
     * Get session ID
     */
    getSessionId(): string;
    /**
     * Get underlying adapter for advanced operations
     */
    getAdapter(): AgentBrowserAdapter;
    /**
     * Get memory manager for direct memory operations
     */
    getMemoryManager(): BrowserMemoryManager | undefined;
    /**
     * Get security scanner for direct security operations
     */
    getSecurityScanner(): BrowserSecurityScanner | undefined;
    /**
     * Find similar trajectories for a goal (uses HNSW search)
     */
    findSimilarTrajectories(goal: string, topK?: number): Promise<BrowserTrajectory[]>;
    /**
     * Get session memory statistics
     */
    getMemoryStats(): Promise<{
        trajectories: number;
        patterns: number;
        snapshots: number;
        errors: number;
        successRate: number;
    } | null>;
}
export declare class BrowserSwarmCoordinator {
    private config;
    private services;
    private sharedData;
    constructor(config: BrowserSwarmConfig);
    /**
     * Spawn a new browser agent in the swarm
     */
    spawnAgent(role: 'navigator' | 'scraper' | 'validator' | 'tester' | 'monitor'): Promise<BrowserService>;
    /**
     * Get capabilities for a role
     */
    private getCapabilitiesForRole;
    /**
     * Share data between agents
     */
    shareData(key: string, value: unknown): void;
    /**
     * Get shared data
     */
    getSharedData<T>(key: string): T | undefined;
    /**
     * Get all active sessions
     */
    getSessions(): string[];
    /**
     * Get a specific service
     */
    getService(sessionId: string): BrowserService | undefined;
    /**
     * Close all sessions
     */
    closeAll(): Promise<void>;
    /**
     * Get coordinator stats
     */
    getStats(): {
        activeSessions: number;
        maxSessions: number;
        topology: string;
    };
}
/**
 * Create a standalone browser service
 */
export declare function createBrowserService(options?: Partial<BrowserAgentConfig>): BrowserService;
/**
 * Create a browser swarm coordinator
 */
export declare function createBrowserSwarm(config?: Partial<BrowserSwarmConfig>): BrowserSwarmCoordinator;
export default BrowserService;
//# sourceMappingURL=browser-service.d.ts.map