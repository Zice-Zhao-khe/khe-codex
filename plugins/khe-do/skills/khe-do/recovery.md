## Backfill, recovery and handoff (S08, S11)

- backfill uses sheet inputs with header PORT PRO#, confirmed:true and the
  verified full load instead of value. Supply a prefix before the M and digits
  with only letters, digits, underscores or hyphens. Review the suffix as text.
  Recheck scope, conflicts and receipts. Never report a plan as applied.
- stopped:true pauses processing. recovery takes stage, reason, confirmed and
  receipt per record. Report failed steps and reconcile unknown results first.
- handoff takes one row per work item with boolean created, skipped, compared,
  corrected, backfilled, drafted, sent and corresponding receipts keyed by stage.
  Use verified nonempty string receipt IDs or links for handoff and recovery.
  A false stage means confirmed absent. Run separately for order and group populations.
  Include pending rows, blank reasons, actual ranges, group counts and delivery
  evidence in the handoff. Never treat missing receipts as success.
