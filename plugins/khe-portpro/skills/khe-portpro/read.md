## Read and verify

Use portpro_read for GET only. These examples use fictional values.

1. To find candidate loads, pass
   `{"path":"loads","query":{"searchTerm":"EXAMPLE123","skip":"0","limit":"10"}}`.
   A search hit alone does not establish identity.
2. For GET loads/{reference_number}, use the full returned reference, for
   example `{"path":"loads/EXAMPLE-123"}`. Do not substitute an internal _id.

Keep filters narrow and JSON responses under 500000 bytes. For skip/limit
advance skip by the number of returned records. Use pageToken only where
mapped and in the specified query or body location. Keep filters fixed.
Check all permitted pages. Report truncation, repeated pages, failed reads
or uncertain coverage as incomplete. Only report no matches after a
successful, exhaustive check within the stated scope.

Match container, bill, customer and full saved load ID independently. Verify
stop order, service type, selected carrier and persisted dates from fresh
detail reads where authorized. Preserve competing matches and flag duplicates.
Never infer a load ID from an adjacent number or use a display suffix as an ID.
