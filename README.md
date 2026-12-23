# KHE Marketplace for Codex

The four KHE apps are Quotation, Invoice, DO and Core. The catalog is public. Services require your own KHE staff login and existing permissions.

## Windows setup and updates

1. Install Git and the Codex CLI. No GitHub account is required.
2. [Download the marketplace ZIP](https://github.com/Zice-Zhao-khe/khe-codex/archive/refs/heads/main.zip), extract it and run **Add KHE Marketplace.cmd**. Confirm the prompt to register the public source and check for updates at each Windows sign-in. Run this once even if you previously used a local ZIP or the private Git source.
3. Open Plugins in Codex and select KHE Marketplace. Install only the plugins you need. KHE DO runs comparisons locally with Node.js and uses existing read connections for evidence. Sign in separately for shared guidance. Sign in to connected services using KHE. Disable older copies first, including KHE Billing before enabling KHE Invoice. Both use the same khe_billing connection. Verify the current application role before rollout.

The installer uses the current Windows account. You can discard the extracted installer folder after a successful setup. To stop automatic updates, press Win+R, enter shell:startup and remove KHE Marketplace Update. If offline, retry the upgrade command below when connected. Restart Codex to load changes.

## Integration setup

Install KHE Core for cross-app guidance and Google Sheets workflows.
Quotation, Invoice and DO retain their own business rules. Use standalone
KHE PortPro and KHE Extensiv directly for their API skills, tools and
permissions. Existing installations
continue to work independently. Sheets uses only your existing authorized
connector. Core registers no provider tools and grants no provider access.

Each learning resource requires its own app role check. Check provider
permissions separately. Each app has a dedicated learning Worker behind the
Operations gateway in the proposed rollout. Keep the gateway URLs below.

## Shared guidance

DO, Invoice, Quotation and Core each share their own rules among authorized staff.
Clear standing rules take effect directly. Inferred or conflicting changes
stay pending for staff confirmation or dismissal. Ask for the service’s rule
history to review replacements. DO business operations remain read-only.

Before enabling these RCs, verify the four learning tools for each resource.
Invoice uses khe_billing. The new khe_do (/mcp/do), khe_core (/mcp/core) and khe_quotation_learning
(/mcp/quotation-learning) connections target separate Operations resources.
The existing khe_quotation connection remains for the quotation workflow.
The three new entries specify endpoints only. Registration is unverified.
Proposed callback bases (pending registration) are

- DO `http://127.0.0.1:18769/callback`
- Quotation learning `http://127.0.0.1:18770/callback`
- Core `http://127.0.0.1:18771/callback`

Before release, provision distinct Supabase public clients and configure
each oauth.clientId, callbackPort and callbackUrl. Register the exact callback Codex emits, including any appended
path, in Workspace and Supabase. Verify resource and role bindings separately.
Never reuse Invoice or quotation workflow credentials.

## Manual installation on any platform

With Git and Codex CLI available, run

    codex plugin marketplace add https://github.com/Zice-Zhao-khe/khe-codex.git

To refresh manually, run

    codex plugin marketplace upgrade khe-marketplace

Manual setup does not create a Windows sign-in shortcut.
