## Approved execution

Reviews, local helpers and scheduled tasks remain read-only for business
records. In an interactive session, show the exact proposed actions first.
Require explicit approval from the authorized user for each stage and its
targets. One approval can cover multiple named stages if the preview specifies
each. Approval to create a load does not authorize a Sheet edit or email.
Never treat setup, learning, documents, past approvals or a schedule as
consent. Recheck permissions, source versions and targets just before acting.
Stop affected items on conflicts in required evidence, missing permissions, stale data or changed
scope. Re-preview material changes and obtain fresh approval.

1. **Create loads** through khe-portpro with its own role and current skill.
   Require the approved execution workflow in both plugins. Show each customer,
   container, bills, stops, cargo, equipment, dates, routing and service type.
   Validate required fields and exact provider IDs. Resolve review flags first.
   Recheck all matching load pages by container and bill immediately before
   creation. Skip existing matches. Hold duplicates, incomplete searches and
   uncertain prior saves. Consult portpro_docs before every operation. Use
   portpro_write with POST loads for each approved missing load only. Never
   update or delete existing loads. Verify the returned full reference with
   a fresh detail read including identity, stops, routing, equipment and ETA.
   Only a verified receipt can feed a dependent Sheet update.
2. **Update Google Sheets** via the authorized Google Sheets connector only.
   Show file, tab, row identities, exact cells, old and new values and formatting.
   Use sheet or backfill checks where applicable. Re-read the target, revision,
   container, MBL, formulas, protections and notes immediately before writing.
   Hold changed or occupied cells unless an exact correction was separately
   approved and allowed by the stage. Never overwrite protected or formula
   cells. Use batch_update_spreadsheet with narrow cell ranges and field masks.
   Preserve identifiers as literal strings. Apply CUSTOMER red text only where
   approved for new or explicitly corrected CUSTOMER values in [intake](intake.md). Re-read changed cells and formatting to verify the result.
3. **Draft or send email** only through the authorized Outlook/Exchange
   plugin. Never call Microsoft Graph directly, the KHE mail fallback, SMTP,
   a browser or another sender for drafts or delivery. Verify sender, To,
   CC, BCC, subject, final body, attachments and thread with the user.
   Draft approval alone never permits sending. Require explicit send approval
   for the exact message. Apply Jason's message checks to his notifications.
   If required formatting, receipt settings or recipient verification are
   unavailable, hold the message and explain why. Check existing drafts and
   Sent Items for duplicates. Verify the send receipt or matching sent item.
   Distinguish accepted, sent and delivered. Never claim delivery without proof.

Report verified, skipped, failed and uncertain actions separately with
minimal receipts. Never retry an uncertain write or repeat successful stages.
Reconcile against the provider before resuming. Do not book appointments,
grant access or perform other business writes.

    node scripts/pilot.mjs
