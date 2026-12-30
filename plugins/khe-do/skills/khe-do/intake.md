## Jason’s intake and preparation (S01–S06)

Read [Jason's review requirements](jason-review.md) for status checks
and all business message previews. For new or corrected CUSTOMER names
preview red text (#FF0000) on those cells only. Preserve background and
other formatting. Require color verification after any authorized change.

Pass {tsv:string} for lossless records or add mode "intake" and firstRow
(the first data row number) for a header-led Sheet. Verify the source version,
headers, first and last row, widths, order and count. Resolve flagged rows
before using them. Retain original cells, quoted lines, zeros and blank columns.
Map unusual headers manually. Use terminal ETA only, preserving the source date
without adding time. Never infer pieces from date-like cells or units from weight.

For independent helpers pass {mode,rows,config?}. Work on one approved tab and
range at a time. Each row carries row, container and mbl. Pass private config
as an object through stdin. It holds uppercase exact-key dictionaries customers,
branches, locations, labels, customerLocations (CUSTOMER|LOCATION), commodities,
lists live, direct, ambiguous, a pending address, routes and cc. Verify mappings
against authorized choices. Never derive recipients from historical email.

- For document preparation, supply private config.warehouseAddresses mapping
  verified full delivery addresses (uppercase, single spaces) to string codes
  250, 20250, 851 or 2200. Match the entire address against the approved site
  directory. Never use a street number alone. Preserve the original address.
  Keep handling notes in row.handling, separate from finalDelivery. For WUP
  preview the ordinary warehouse template. For existing loads only, supply
  row.verifiedRouting from a uniquely matched current active plan and load
  detail (load, customer, container, mbl, warehouse, preset, isLive).
  Standard WUP alone needs no further question when that exact saved order
  confirms the default drop routing. Retain conflicts and additional instructions.
  For retrospective review report saved customer, pieces, pounds, vessel ETA
  and transport type from verified detail and plan evidence. Keep their source
  clear. Do not ask staff for fields already established or treat saved values
  as independent DO evidence. Skip creation for existing loads. Never extend
  a sample allocation or WUP resolution automatically to new orders.
  Check any other handling requirement before using the default.
  The latest explicit ticket instruction takes priority. LIVE selects Prepull
  + Live and DROP selects Prepull + Drop & Hook. Hold unclear combinations.
  Apply approved live exceptions before the ordinary warehouse default of
  Pick and Run + Drop & Hook. Do not infer an API service type from a template.
- prepare uses comparison source rows below. Include stopOff, finalDelivery and
  any explicit instruction in override. Confirm the terminal pickup and stop-off
  delivery independently. Use pendingApproved only for an authorized existing
  pending location. Check branch and label hints. Supply options with string
  arrays for customer, commodity, ssl, pickupAddress and deliveryAddress.
  Require unique existing choices. Report unmatched commodities and unclear
  carriers. No approximate choices, new master data or inferred prefixes.
  Explicit LIVE or DROP selects the template. Require independent evidence
  for the exact PortPro service type. Confirm size and type separately.
  Resolve conflicting LIVE and DROP. Review reference against MBL and pickup
  against its last four characters (five for ITS). Use confirmed pounds.
- Skip existing numbers and duplicateWarning rows in create-missing scope.
  Limit duplicate and receipt checks to approved shipments. If those reads
  are not permitted, hold creation. Require a visible confirmed
  save receipt for the actual full number and stored ETA. Mark uncertain saves
  uncertain:true and reconcile before any retry. No adjacent number inference.
- sheet plans one authorized cell per row entry. Include target:{row,container,mbl}
  from a fresh read, header, actualHeader, expected, current, formula:boolean,
  authorized:boolean and value. Empty cells are "". Only empty, unchanged,
  non-formula targets qualify. Preserve the protected column, all formatting,
  unrelated fields and structure. No sorting, insertion, formula replacement
  or automatic conflict resolution.
