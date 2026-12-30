## Write and reconcile

Only use portpro_write for explicitly authorized mapped POST or PUT operations.
This includes POST searches, which are unavailable in read-only workflows.
Pass method and path separately, with query, JSON body and ifMatch only
as applicable. Sample bodyFields do not specify nesting or required fields.
Use a verified internal workflow payload matching the map. Stop if required
fields, types or structure are unknown. No multipart, CSV or binary transfers.
Check exact target IDs and current state before changes. For replacements
verify the full required representation and preserve unrelated fields.

Never retry ambiguous writes. After a receipt, map and perform an authorized
fresh GET using the returned reference and compare with the approved changes.
Report the receipt and verified result separately. If verification is blocked,
mark the outcome unverified and escalate for reconciliation.
Stop on denied access, conflicting identity or uncertain outcome.
