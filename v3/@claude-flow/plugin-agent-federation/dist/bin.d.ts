#!/usr/bin/env node
/**
 * Standalone CLI shim for @claude-flow/plugin-agent-federation.
 * Maps `ruflo-federation <subcommand> [args]` -> CLICommandDefinition handlers.
 *
 * Auth/config via .env (loaded from CWD or any parent):
 *   FEDERATION_NODE_NAME      - this node's identity (default: hostname)
 *   FEDERATION_BIND_HOST      - bind address (default: 0.0.0.0)
 *   FEDERATION_BIND_PORT      - bind port (default: 8443)
 *   FEDERATION_TRUST_LEVEL    - default trust tier (default: untrusted)
 */
export {};
//# sourceMappingURL=bin.d.ts.map