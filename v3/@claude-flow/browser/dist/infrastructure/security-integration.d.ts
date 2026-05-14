/**
 * @claude-flow/browser - Security Integration
 * AIDefence integration for URL validation, PII detection, and threat scanning
 */
import { z } from 'zod';
export interface ThreatScanResult {
    safe: boolean;
    threats: Threat[];
    pii: PIIMatch[];
    score: number;
    scanDuration: number;
}
export interface Threat {
    type: ThreatType;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    location?: string;
    mitigation?: string;
}
export type ThreatType = 'xss' | 'injection' | 'phishing' | 'malware' | 'data-exfiltration' | 'credential-theft' | 'insecure-protocol' | 'suspicious-redirect' | 'blocked-domain';
export interface PIIMatch {
    type: PIIType;
    value: string;
    masked: string;
    location: string;
    confidence: number;
}
export type PIIType = 'email' | 'phone' | 'ssn' | 'credit-card' | 'api-key' | 'password' | 'address' | 'name';
export interface SecurityConfig {
    enableUrlValidation: boolean;
    enablePIIDetection: boolean;
    enableThreatScanning: boolean;
    blockedDomains: string[];
    allowedDomains: string[];
    maxRedirects: number;
    requireHttps: boolean;
    piiMaskingEnabled: boolean;
}
export declare const URLValidationSchema: z.ZodEffects<z.ZodString, string, string>;
export declare class BrowserSecurityScanner {
    private config;
    constructor(config?: Partial<SecurityConfig>);
    /**
     * Full security scan of a URL before navigation
     */
    scanUrl(url: string): Promise<ThreatScanResult>;
    /**
     * Scan content for PII before filling forms
     */
    scanContent(content: string, context?: string): ThreatScanResult;
    /**
     * Validate input before filling a form field
     */
    validateInput(value: string, fieldType: string): ThreatScanResult;
    /**
     * Sanitize input by removing detected threats
     */
    sanitizeInput(value: string): string;
    /**
     * Mask PII for safe logging/display
     */
    maskPII(value: string, type: PIIType): string;
    private validateUrl;
    private isBlockedDomain;
    private detectPhishing;
    private containsInjection;
    private containsXSS;
    private calculateSafetyScore;
    private calculatePIIConfidence;
}
export declare function getSecurityScanner(config?: Partial<SecurityConfig>): BrowserSecurityScanner;
/**
 * Quick check if a URL is safe to navigate
 */
export declare function isUrlSafe(url: string): Promise<boolean>;
/**
 * Quick check if content contains PII
 */
export declare function containsPII(content: string): boolean;
//# sourceMappingURL=security-integration.d.ts.map