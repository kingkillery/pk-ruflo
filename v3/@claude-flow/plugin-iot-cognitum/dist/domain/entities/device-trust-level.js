/**
 * IoT-adapted trust levels for Cognitum Seed devices.
 * Mirrors Ruflo agent trust but adds hardware-specific stages.
 */
export var DeviceTrustLevel;
(function (DeviceTrustLevel) {
    /** Seen on the network but not paired. */
    DeviceTrustLevel[DeviceTrustLevel["UNKNOWN"] = 0] = "UNKNOWN";
    /** Paired, identity verified via Ed25519. */
    DeviceTrustLevel[DeviceTrustLevel["REGISTERED"] = 1] = "REGISTERED";
    /** Firmware verified, policies applied, security zone assigned. */
    DeviceTrustLevel[DeviceTrustLevel["PROVISIONED"] = 2] = "PROVISIONED";
    /** Extended uptime, clean witness chain, anomaly-free history. */
    DeviceTrustLevel[DeviceTrustLevel["CERTIFIED"] = 3] = "CERTIFIED";
    /** Fleet-level attestation across multiple devices. */
    DeviceTrustLevel[DeviceTrustLevel["FLEET_TRUSTED"] = 4] = "FLEET_TRUSTED";
})(DeviceTrustLevel || (DeviceTrustLevel = {}));
const LABELS = {
    [DeviceTrustLevel.UNKNOWN]: 'unknown',
    [DeviceTrustLevel.REGISTERED]: 'registered',
    [DeviceTrustLevel.PROVISIONED]: 'provisioned',
    [DeviceTrustLevel.CERTIFIED]: 'certified',
    [DeviceTrustLevel.FLEET_TRUSTED]: 'fleet-trusted',
};
export function getDeviceTrustLabel(level) {
    return LABELS[level] ?? 'unknown';
}
//# sourceMappingURL=device-trust-level.js.map