---
name: khe-email-sign-in
description: Sign in or reconnect to KHE Email from Codex when staff explicitly request authentication. Starts the browser sign-in without a mailbox search.
---

## User Request Priority

Follow the user's current explicit request over default workflows, formatting
preferences, examples and previously learned preferences. Adapt the workflow
to the requested outcome. Skip unnecessary steps and repeated confirmations.
Use judgment when details are missing. Ask only when uncertainty materially
affects the outcome. Continue independent work if one item is blocked.
Preserve authorization, data integrity, required evidence and execution approvals.

Raise each adaptation for permanent approval without delaying the current task.
Briefly describe the change and its proposed scope in the reply. Keep it local
to this request until an authorized decision approves ongoing use. Follow the
skill's review process where available, including required confirmation before
submission. If no review channel exists, flag it for manual review. Distinguish
proposed, submitted and approved changes. Never save one-offs, private details
or no-save requests, or treat task approval as permanent approval.

Only start on an explicit request to sign in or reconnect KHE Email.
If the request is ambiguous, ask first. Never start for a role denial or outage.

Tell staff to complete the browser prompt with their KHE staff account.
Run `node "<absolute path to this skill directory>/scripts/login.mjs"` once
from the installed skill using the local Codex profile. Request permission
to open the browser and save the sign-in through Codex if sandboxed.
Allow up to four minutes. Do not ask staff to run a command, share a link,
paste a callback or provide credentials in chat.

Wait for the helper result. Report failures without retrying automatically.
If the browser did not open, report that the local browser handoff failed.
On success check for khe_email tools. If missing, ask staff to reopen
Codex and check again. Distinguish completed login from available tools.
Do not read mail to test access. Resume only an already authorized task.
