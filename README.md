# KHE Marketplace for Codex

Install KHE DO, KHE Quotation, KHE Invoice, KHE PortPro and KHE Extensiv. The catalog is public. Services require your own KHE staff login and existing permissions.

## Windows setup and updates

1. Install Git and the Codex CLI. No GitHub account is required.
2. [Download the marketplace ZIP](https://github.com/Zice-Zhao-khe/khe-codex/archive/refs/heads/main.zip), extract it and run **Add KHE Marketplace.cmd**. Confirm the prompt to register the public source and check for updates at each Windows sign-in. Run this once even if you previously used a local ZIP or the private Git source.
3. Open Plugins in Codex and select KHE Marketplace. Install only the plugins you need. KHE DO runs locally with Node.js and uses existing read connections for evidence. Sign in to connected services using KHE. Disable older copies first, including KHE Billing before enabling KHE Invoice. Both use the same khe_billing connection and BILLING role.

The installer uses the current Windows account. You can discard the extracted installer folder after a successful setup. To stop automatic updates, press Win+R, enter shell:startup and remove KHE Marketplace Update. If offline, retry the upgrade command below when connected. Restart Codex to load changes.

## Manual installation on any platform

With Git and Codex CLI available, run

    codex plugin marketplace add https://github.com/Zice-Zhao-khe/khe-codex.git

To refresh manually, run

    codex plugin marketplace upgrade khe-marketplace

Manual setup does not create a Windows sign-in shortcut.
