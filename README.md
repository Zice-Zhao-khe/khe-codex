# KHE Marketplace for Codex

The five KHE plugins are Quotation, Invoice, DO, PortPro and Extensiv. The catalog is public. Services require your own KHE staff login and existing permissions.

## Windows setup and updates

1. Install Git and the Codex CLI. No GitHub account is required.
2. [Download the marketplace ZIP](https://github.com/Zice-Zhao-khe/khe-codex/archive/refs/heads/main.zip), extract it and run **Add KHE Marketplace.cmd**. Confirm the prompt to register the public source and check for updates at each Windows sign-in. Run this once even if you previously used a local ZIP or the private Git source.
3. Open Plugins in Codex and select KHE Marketplace. Install only the plugins you need. KHE DO runs comparisons locally with Node.js and uses existing read connections for evidence. Sign in separately for shared guidance. Sign in to connected services using KHE. Disable older copies first, including KHE Billing before enabling KHE Invoice. Both use the same khe_billing connection. Invoice requires the `INVOICE` role.

The installer uses the current Windows account. You can discard the extracted installer folder after a successful setup. To stop automatic updates, press Win+R, enter shell:startup and remove KHE Marketplace Update. If offline, retry the upgrade command below when connected. Restart Codex to load changes.

## Integration setup

Use PortPro and Extensiv independently with their own API skills, tools and
permissions. DO, Invoice and Quotation each handle their own Sheets procedures
through the existing authorized connector. Only these three apps use learning
Workers. Each requires its own app role check, separate from provider access.

### Required application roles

| Plugin | Role key | MCP connection |
| --- | --- | --- |
| DO | `DO` | `khe_do` |
| Invoice | `INVOICE` | `khe_billing` |
| Quotation | `QUOTATION` | `khe_quotation` and `khe_quotation_learning` |
| PortPro | `PORTPRO` | `khe_portpro` |
| Extensiv | `EXTENSIV` | `khe_extensiv` |

Before rollout, verify these role keys on the servers. Installation grants no
access. Keep existing OAuth audiences and client bindings, including the
Invoice resource at `/mcp/billing`. Check each provider separately.

## Shared guidance

DO, Invoice and Quotation each share their own rules among authorized staff.
Clear standing rules take effect directly. Inferred or conflicting changes
stay pending for staff confirmation or dismissal. Ask for the service’s rule
history to review replacements. DO business operations remain read-only.

Before enabling these RCs, verify the four learning tools for each resource.
Invoice uses khe_billing. The new khe_do (/mcp/do) and khe_quotation_learning
(/mcp/quotation-learning) connections target separate Operations resources.
The existing khe_quotation connection remains for the quotation workflow.
The two new entries specify endpoints only. Hold marketplace integration
until the registered public client IDs and exact callbacks are configured.
Issuer discovery or dynamic registration alone cannot bind a client to its
KHE resource. Verify the Operations mappings DO for /mcp/do and
QUOTATION-LEARNING for /mcp/quotation-learning separately from staff roles.
Keep the existing Invoice binding. Do not repeat the role migration or
change staff assignments when configuring clients.
Proposed callback bases (pending registration) are

- DO `http://127.0.0.1:18769/callback`
- Quotation learning `http://127.0.0.1:18770/callback`

Before release, provision distinct Supabase public clients and configure
each oauth.clientId, callbackPort and callbackUrl. Register the exact callback Codex emits, including any appended
path, in Workspace and Supabase. Verify resource and role bindings separately.
Never reuse Invoice or quotation workflow credentials. Verify the Quotation
workflow no longer directs staff rules into legacy Markdown publication
before enabling proactive learning. Keep the workflow revision separate.

## Manual installation on any platform

With Git and Codex CLI available, run

    codex plugin marketplace add https://github.com/Zice-Zhao-khe/khe-codex.git

To refresh manually, run

    codex plugin marketplace upgrade khe-marketplace

Manual setup does not create a Windows sign-in shortcut.
