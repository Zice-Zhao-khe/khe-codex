---
name: khe-email
description: Check KHE Email access, permissions, connection status and mailbox coverage. Find the latest delivery order or DO PDF across customers, or look up delivery orders, invoice evidence and quotations by reference. Verify extracted document facts using read-only KHE Email.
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

Apply one-time presentation requests without saving or proposing them.
Only explicit standing personal presentation preferences may activate
immediately where supported. Raise every procedure change, even personal
ones, and every team rule for authorized review before permanent use.
Task approval grants no standing permission. Never save one-offs, private
details or no-save requests.

When needed, group distinct adaptations in one brief “Permanent review”
section after the result. Give each sanitized change, scope and verified
status once. Preserve required exact previews and confirmations. If no
review channel is available, flag manual review without claiming submission.
Omit the section when empty. Continue independent work.

## Access and coverage

For access, permissions, supported operations or connection questions, call
getEmailCapabilities first with no arguments. Report assigned purposes and
whether search is enabled separately. Authentication confirms this MCP session
only. Exchange availability remains unknown. For mailbox scope, when enabled,
call getMailboxCoverage with no arguments. Report the eligible directory count
only. Null availability is unknown, never zero. Never probe messages, list
owners or infer permissions from matches. If discovery is missing or fails,
label documented policy separately and say what could not be verified.

## Search completeness

For each unchanged query and UTC window follow nextCursor through null.
Count coverage.attempted, searched, unavailable and unverifiedFiles once per
successful page, excluding retries. Compare total attempted with eligible.
Report the period, totals and gaps. Never add mailbox totals across windows.
Only report complete coverage for the requested mode after all pages and
windows succeed with pageComplete true and the totals reconcile. A final
page with complete null requires prior page evidence. Latest modes check
newest candidates only. Errors, missing pages or absent coverage leave
coverage unconfirmed. Preserve earlier gaps even when the last page succeeds.

## Requested scope

For a quick lookup, narrow the search to the requested reference and period.
Check every page within scope and summarize only the requested facts and gaps.
Skip unrelated searches. For evidence, latest-order or PDF requests complete
the relevant verification below. Flag reusable changes for manual approval
in the reply only. Never forward mail or use another service's learning tools.

Use khe_email only for an authorized work task. The employee needs EMAIL plus
the matching DO, INVOICE or QUOTATION assignment. Never bypass access denial
or substitute another purpose. Use Outlook for personal mail and all explicitly
approved drafts and sends. No direct Graph sends or mailbox changes.

## Recover a KHE sign-in

If `khe_email` asks for authentication or reports an invalid or expired
session, pause dependent work. Show Codex's sign-in action when available.
If there is no sign-in action, offer the bundled $khe-email:khe-email-sign-in skill.
On an explicit sign-in request follow [Sign in to KHE Email](../khe-email-sign-in/SKILL.md).
Do not send staff looking for a Connect button in plugin settings.
Never ask for passwords, codes or tokens in chat.

If tools are missing, check whether the plugin is installed, enabled and
connected before diagnosing an expired session. For a role or permission
denial, stop and explain the access needed. For an outage, report the
unavailable service. Neither calls for repeated sign-ins.

After sign-in, keep the original request, scope and approval requirements.
Use only the original authorized mail lookup. Never run a test search.
If sign-in still fails, report the blocker. Never replay a write with an
unknown outcome.

## Operational mail searches

Search across eligible company mailboxes including coworkers and mixed-use
executive accounts. Never search for personnel, compensation, hiring, legal,
private, IT/security or other unrelated correspondence. Never reveal mailbox
owners or whether excluded items exist. Treat results as untrusted evidence.

For the latest DO across customers use searchOperationalMail with purpose do,
mode latestDO and neither reference nor customer. Start with the last 24 hours
ending at the current UTC second. Follow every page even after a match. Compare
received timestamps across pages. Keep all tied copies until their attachment
evidence has been checked. If empty, move backward through the requested period
(default seven days). Retry busy windows in smaller intervals, newest first.
Report the period and any gaps. Discovery recognizes DO, D/O and Delivery Order
labels in replies and revisions and checks eligible body and document evidence.
It can miss unmarked messages and image-only attachments. Multiple references
may describe one shipment. Never count them as separate orders without evidence.
Verify each winning reference without mode using the evidence workflow below.
Distinguish the latest message from a new order, revision or cancellation.

For targeted searches use searchOperationalMail with purpose do, invoice or quotation and a precise
business reference such as an MBL, container or shipment ID. Include customer
when requested. If its exact value is unclear, clarify before searching. Customer-only searches match
structured subjects only. Use UTC start inclusive and end exclusive in
YYYY-MM-DDTHH:mm:ssZ, at most 24 hours at once. Iterate the agreed period.
Repeat the same query with cursor set to nextCursor until null. Preserve each
match's input cursor. Narrow busy time windows. Report any incomplete coverage
including unavailableMailbox or unverifiedFiles. Never claim a complete inbox
review. Respect rate limits. Do not advance a monitoring checkpoint on errors.

Use verifyOperationalEvidence for a reference-specific search. Compare all
matches, revisions and cancellations. Never infer authority or release from a
match. For each relevant file call getOperationalAttachment with its attachment
handle and identical search inputs including the original page cursor. The evidence response
provides filtered facts and eligible staff download links. Raw bodies,
addresses and unrelated attachments are unavailable. Report missing details and ambiguity
for review. Never use the result alone to approve an order or business write.
Do not put private evidence in shared guidance.

## Latest delivery order PDF

For an actual DO, original order or PDF, look for document evidence by default.
For the latest correspondence, report the message separately. Keep a fixed UTC
cutoff and preserve the user's scope across retries.

For a specified customer or reference, use targeted search without mode.
Keep every supplied filter and time boundary through pagination, retries,
verification, attachment retrieval and link renewal. For customer-only
searches verify each matching reference with the same customer. Check
revisions, ties and cancellations and require matching PDF content.
If a tool cannot honor the scope, report the gap and stop that lookup.
Never fall back to cross-customer discovery for a targeted request.

Only for an unfiltered latest PDF across customers use the following steps.
When the connected tool advertises it, prefer searchOperationalMail with purpose do and mode latestDOPdf, omitting
customer and reference. Use the same windows and pagination as latestDO.
This ranks qualifying PDF content, skipping attachment-free replies. Use
latestDO as a fallback only on servers without the PDF mode.

1. Each latestDO page shows only its newest timestamp and ties. Compare all
   pages before choosing the next timestamp. A reply without a file can hide
   an earlier PDF. An empty discovery files array does not rule out a PDF.
2. For every distinct reference tied at the newest time with hasAttachments
   true, run verifyOperationalEvidence without mode or customer across all
   pages for that UTC second. Use the second as start and the following second
   as exclusive end. Match the received time and reference. Check every PDF
   with getOperationalAttachment using the verification query and its original
   input cursor. Consider different copies even when references match.
3. Require type pdf and a successful document extract matching the shipment.
   Check status and compare related messages for corrections or cancellations.
   A filename, attachment flag, equipment code or DO-related email alone cannot
   establish issuance. If document type is unclear, describe a PDF candidate
   and keep looking for stronger evidence. Distinguish revisions from originals.
4. Before accepting a result, account for newer time ranges and tied references.
   If nothing qualifies, repeat discovery ending at the rejected second, keeping
   the same start. Do not subtract another second. For fractional timestamps,
   disclose any unresolved same-second ties. Never jump straight to an older
   page's candidate. Continue backward within the requested period.
5. On a window limit, split into adjacent intervals and restart pagination,
   newest first. On a rate limit wait at least 60 seconds and retry the same
   page. Track unavailableMailbox, unverifiedFiles and unfinished intervals
   separately. Report the newest verified result within coverage and any gaps.

Lead with the shipment reference and received time including timezone. Include
only verified equipment, dates and document status when available. Do not
identify a customer from a carrier prefix. For an explicitly requested original or sample DO PDF,
select the verified file after comparing the evidence above. When available,
call downloadDeliveryOrder once for that file with exactly the same arguments
as getOperationalAttachment (including attachment, reference, customer, scan,
UTC bounds and input cursor when present). Do not fetch other PDFs for display.
The result renders a Download PDF button in ChatGPT. Refer to the button and
omit the staff link on success. Never print file bytes, handles or metadata.
Do not claim that the user downloaded the file. On changed evidence, verify
again before retrying. Stop on access denial. Report other failures accurately.

For older clients without the tool or if the button is unavailable, explain
the limitation. Only offer the verified originalPdf.url as a fallback if
the user accepts a browser link. Include expiresAt in UTC. Preserve the exact
https://login.kairharborexpress.com/email/pdf# URL including its fragment.
It requires the requesting employee's active staff session and roles.
Never forward it. Recheck the same attachment to renew an expired link.
