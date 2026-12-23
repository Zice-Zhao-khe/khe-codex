# KHE Marketplace for Codex

The five KHE plugins are Quotation, Invoice, DO, PortPro and Extensiv. The catalog is public. Services require your own KHE staff login and existing permissions.

## Add KHE Marketplace in Codex

1. Open **Plugins** and select **Add marketplace**.
2. Paste `https://github.com/Zice-Zhao-khe/khe-codex` and confirm.
3. Open **KHE Marketplace** and install the plugins you need. Disable older copies first, including KHE Billing before enabling KHE Invoice. Both use the same khe_billing connection.
4. Sign in to connected services with your KHE account. KHE DO runs comparisons locally with Node.js and uses existing read connections for evidence. Sign in separately for shared guidance.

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
Before integration, verify that Workspace and Supabase accept the exact
callbacks configured for the two dedicated public client IDs in the plugin
MCP files. Preserve each full suffix.

- DO `http://127.0.0.1:18769/callback/dbd127fa37774d90`
- Quotation learning `http://127.0.0.1:18770/callback/55e56652495647aa`

Issuer discovery or dynamic registration alone cannot bind a client to its
KHE resource. Verify the Operations mappings DO for /mcp/do and
QUOTATION-LEARNING for /mcp/quotation-learning separately from staff roles.
Keep the existing Invoice binding. Do not repeat the role migration or
change staff assignments when configuring clients.
Never reuse Invoice or quotation workflow credentials. Verify the Quotation
workflow no longer directs staff rules into legacy Markdown publication
before enabling proactive learning. Keep the workflow revision separate.
