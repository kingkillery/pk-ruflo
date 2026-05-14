/**
 * IoT-adapted trust levels for Cognitum Seed devices.
 * Mirrors Ruflo agent trust but adds hardware-specific stages.
 */
export declare enum DeviceTrustLevel {
    /** Seen on the network but not paired. */
    UNKNOWN = 0,
    /** Paired, identity verified via Ed25519. */
    REGISTERED = 1,
    /** Firmware verified, policies applied, security zone assigned. */
    PROVISIONED = 2,
    /** Extended uptime, clean witness chain, anomaly-free history. */
    CERTIFIED = 3,
    /** Fleet-level attestation across multiple devices. */
    FLEET_TRUSTED = 4
}
export declare function getDeviceTrustLabel(level: DeviceTrustLevel): string;
//# sourceMappingURL=device-trust-level.d.ts.map