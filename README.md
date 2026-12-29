# KHE Marketplace for Codex

The five KHE plugins are Quotation, Invoice, DO, PortPro and Extensiv. The catalog is public. Services require your own KHE staff login and existing permissions.

## Add KHE Marketplace in Codex

KHE Email 1.0.0-rc.1 is staged separately and not listed until provisioning.
After the Email-specific OAuth client is registered with the exact audience
and loopback callback, run `node scripts/register-email.mjs CLIENT_UUID CALLBACK_URL`
from this checkout using the registered public values. Verify the generated
connector and listing together before publishing. Never supply the Microsoft
enterprise application ID, secrets or an existing plugin client. Staff need
EMAIL and a private customer, purpose and mailbox grant. Outlook handles
all drafts and sending. The two-hour Outlook intake is independent.

1. Open **Plugins** and select **Add marketplace**.
2. Paste `https://github.com/Zice-Zhao-khe/khe-codex` and confirm.
3. Open **KHE Marketplace** and install the plugins you need. Follow the upgrade steps below before switching versions.
4. Sign in to connected services with your KHE account. KHE DO runs comparisons locally with Node.js and uses existing read connections for evidence. Use khe_do for DO guidance.

## Integration setup

Use PortPro and Extensiv independently with their own API skills, tools and
permissions. DO, Invoice and Quotation each handle their own Sheets procedures
through the existing authorized connector. Only these three apps use learning
Workers. Each requires its own app role check, separate from provider access.

### Required application roles

| Plugin | Role key | MCP connection |
| --- | --- | --- |
| DO | `DO` | `khe_do` |
| Invoice | `INVOICE` | `khe_invoice` |
| Quotation | `QUOTATION` | `khe_quotation` |
| PortPro | `PORTPRO` | `khe_portpro` |
| Extensiv | `EXTENSIV` | `khe_extensiv` |

Before rollout, verify these role keys on the servers. Installation grants no
access. Keep existing OAuth audiences and client bindings, including the
Invoice resource at `/mcp/billing`. Check each provider separately.

## Shared guidance

DO, Invoice and Quotation each share their own rules among authorized staff.
Clear recurring corrections are recorded automatically, even for a single
series with an end condition. A new uncontested rule takes effect directly.
Fresh chats apply matching active formats silently within those limits. Inferred or conflicting changes
stay pending for staff confirmation or dismissal. Ask for the service’s rule
history to review replacements. DO intake and monitoring remain read-only.
For interactive approved actions update KHE DO and KHE PortPro together.
Use KHE PortPro for new loads, Google Sheets for approved cell changes and
the Outlook/Exchange plugin for email. Each action requires the relevant
connection, provider permissions and explicit approval of the preview.
Messages requiring unsupported formatting or receipt options stay on hold.

## Upgrading existing installations

1. Finish any pending writes. Disable old copies, including KHE Billing,
   standalone Quotation Learning and manual entries for the same services.
   Keep the current KHE Marketplace plugin if updating it in place.
2. Refresh the marketplace and update DO, Quotation and Invoice. Restart Codex
   and open a new chat. If cached entries remain, uninstall the old plugin
   and reinstall the current one. Check enabled connections before working.
3. Expect only `khe_quotation` for quotation work and learning, and
   `khe_invoice` for Invoice. Disable leftover `khe_quotation_learning`
   or `khe_billing` entries. Sign in again if prompted, especially after
   the Invoice key change. Keep your own account and existing permissions.
4. Verify get_skill_learning and get_skill_history on each app. Check that
   record_skill_learning and resolve_skill_learning appear without making
   test writes. On failure report the gap and avoid retrying uncertain writes.

Each application owns one staff MCP, including future features. Extend that
connection and keep provider permissions independent. Existing clients can
continue using their original routes during the transition. The separate
Quotation learning route remains available for older clients. For rollback,
disable the new copy before restoring the previous version. Keep the same
clients, callbacks, role assignments and learning history.
