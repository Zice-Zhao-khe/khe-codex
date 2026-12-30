---
name: khe-email-sign-in
description: Sign in or reconnect to KHE Email from Codex when staff explicitly request authentication. Starts the browser sign-in without a mailbox search.
---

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
