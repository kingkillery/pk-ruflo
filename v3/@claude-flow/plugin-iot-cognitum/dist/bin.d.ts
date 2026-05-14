#!/usr/bin/env node
/**
 * Standalone CLI shim for @claude-flow/plugin-iot-cognitum.
 * Maps `cognitum-iot <subcommand> [args]` -> CLICommandDefinition handlers.
 *
 * Endpoint defaults:
 *   - http://169.254.42.1 (USB-C link-local, no auth — read-only paths)
 *   - https://169.254.42.1:8443 (LAN/HTTPS + bearer — full access including writes)
 *
 * Auth: COGNITUM_SEED_TOKEN is read from process.env (loaded from .env in CWD
 * if present) and passed to register as the pairing/bearer token. When set,
 * the default endpoint switches to the HTTPS LAN address.
 */
export {};
//# sourceMappingURL=bin.d.ts.map