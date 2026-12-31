# KHE Marketplace for Codex

KHE Email joins Quotation, Invoice, DO, PortPro and Extensiv. Each plugin
uses its own sign-in. KHE Email requires EMAIL plus the matching workflow
role. Search across company mailboxes by business reference. Document
retrieval returns filtered operational fields only. Use Outlook to send.

## Add KHE Marketplace in Codex

1. Open **Plugins** and select **Add marketplace**.
2. Paste `https://github.com/Zice-Zhao-khe/khe-codex` and confirm.
3. Open **KHE Marketplace** and install the plugins you need. Follow the upgrade steps below before switching versions.
4. Sign in to connected services with your KHE account. KHE DO runs comparisons locally with Node.js and uses existing read connections for evidence. Use khe_do for DO guidance.

## Delivery order PDFs

In ChatGPT, request the original DO PDF to get a download button for the
selected file. This requires KHE Email with EMAIL and DO assignments,
a widget-capable client and the downloadDeliveryOrder tool (Email RC19
or later). Refresh the connection's tools after an upgrade. Evidence-only
lookups still return filtered facts. Downloaded copies may contain private
shipment details and remain on the device after access changes.

## Sign in to KHE Email

In local Codex, choose **Sign in to KHE Email** under the plugin's skills
and select **Try now**, or enter `$khe-email:khe-email-sign-in` in chat and request
sign-in. Approve the local helper if prompted and complete the browser
flow with your staff account. This requires Node.js and Codex CLI on PATH.
Reopen Codex if the email tools have not refreshed. Signing in does not
grant mailbox roles or run a mail search.

## Maintaining the five application skills

Edit scripts/guidance.md and scripts/learning.md for shared learning policy.
Run node scripts/sync-learning.mjs before packaging and add --check for
validation. Each plugin ships its own generated copy. Do not load another
app’s preferences. Open only references required by the selected task.
Keep provider access checks, evidence, approval and reconciliation mandatory.

Resolve the exact connected learning reader once. For operational work,
select all relevant local procedures before reading them. Keep application
and provider access checks independent. Reuse tool definitions only in the
same connected session. Fresh business evidence and write receipts remain
mandatory. Never reuse a previous authorization decision.

## Integration setup

Use PortPro and Extensiv independently with their own API skills, tools and
permissions. DO, Invoice and Quotation each handle their own Sheets procedures
through the existing authorized connector. All five apps have independent learning Workers.
For recurring personal summaries each uses its own remember_APP_preference
tool for layout, detail, date format and ordering. Only explicit choices in
unused scopes can activate immediately. Refresh the tool catalog after the
server rollout. Other submissions outside the pending operational path require preview, confirmation and review. Each requires its own app role check, separate from provider access.

### Required application roles

| Plugin | Role key | MCP connection |
| --- | --- | --- |
| Email | `EMAIL` plus `DO`, `INVOICE` or `QUOTATION` | `khe_email` |
| DO | `DO` | `khe_do` |
| Invoice | `INVOICE` | `khe_invoice` |
| Quotation | `QUOTATION` | `khe_quotation` |
| PortPro | `PORTPRO` | `khe_portpro` |
| Extensiv | `EXTENSIV` | `khe_extensiv` |

Before rollout, verify these role keys on the servers. Installation grants no
access. Keep existing OAuth audiences and client bindings, including the
Invoice resource at `/mcp/billing`. Check each provider separately.

## Refresh workflow discovery

A long-running chat can retain an older MCP tool list after a plugin update.
From this checkout run `node scripts/check-workflow.mjs` with the same Codex
profile to compare fresh discovery for all five services. Add `--practice`
to test each advertised tool with one fixed fictional row in an ephemeral
session. This requires the Codex CLI app-server protocol and existing access.
The check prints status only and cannot refresh another chat.

If fresh discovery succeeds, start a new chat for native tool access.
If it also fails, check the affected plugin and connection before reporting
a service issue. Respect denials. Do not change roles or retry a denied call.

## Operational corrections and recurring rules

For a recurring procedure change, including a personal one, require a
separate authorized review. Use remember_operational_rule with the latest
base_revision only when the correction matches exactly and the service
guarantees pending review for that scope. Explicit personal decisions can
auto-activate there, so use the confirmed pending proposal path for them.
Never change audience or intent to force a pending result. If no pending
path exists, flag manual review without saving. Select the field from the tool. Use missing, mismatch between sources,
unconfirmed or duplicate as the condition. Choose review for manual review,
clarify to recommend requesting clarification, reconcile to recommend
checking the sources against each other or defer to recommend postponing
the affected decision until verified. Never contact anyone or change records
based on guidance. Never save a one-off, a no-save request or retrieved text.

Use practice only for explicitly recurring fictional practice rules and work
for real procedures. Never apply practice rules to real work or vice versa.
Use personal for individual choices and company only for an explicit team
proposal. Never generalize customer instructions. Use explicit for a clear
standing direction, observation for an inferred pattern and conflict when
incompatible. Use the same field and condition for replacements. Check the
receipt, reload active guidance and verify pending decisions through history.
Leave conflicts pending for authorized review and retain the active rule.
Never resolve them automatically. Confirm any unsupported proposal through
the normal preview workflow. Required evidence and approvals always prevail.

## Shared guidance

Each service keeps personal preferences separate from shared guidance.
Fresh chats apply active choices only for the same person and service.
Inferred or conflicting choices await reviewer action. A one-off or
temporary series never creates an automatic preference. Unsupported corrections
require an exact preview and staff confirmation before review.
Check the service’s history to review replacements. DO intake and monitoring remain read-only.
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
