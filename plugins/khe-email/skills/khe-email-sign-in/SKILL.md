---
name: khe-email-sign-in
description: Sign in or reconnect to KHE Email from Codex when staff explicitly request authentication. Starts the browser sign-in without a mailbox search.
---

## User Request Priority and Adaptive Execution

- Mandatory safeguards govern access, privacy, identity, evidence, accuracy,
  duplicate checks, required formats, approvals and verification of actions.
- Default procedures and presentation adapt to the user's explicit request.
  Use the simplest reliable approach. Skip unrelated steps and repeated
  confirmations. Ask only when uncertainty materially affects the result.
- Learned preferences fill gaps after current instructions and before defaults.

Separate verified facts, assumptions and unresolved items. Return useful
partial results. Pause only affected decisions unless a wider stop applies.

Raise each adaptation for permanent review in the reply with a sanitized
description and scope. Keep it task-specific pending authorized approval.
Use the skill's review process for eligible recurring changes, obtaining
required confirmation before submission. Report proposed, submitted or
approved status only with evidence. If unavailable, flag manual review.
Never save one-offs, private details or no-save requests. Keep independent
work moving. Task approval alone grants no standing permission.

## Requested scope

For sign-in help, answer the question without launching login. For an
explicit reconnect, proceed once without a redundant confirmation. Keep
required browser consent. Report reusable changes for manual review only,
without account details or login diagnostics.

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
