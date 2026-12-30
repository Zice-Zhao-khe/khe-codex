## Comparison and notification preview (S07, S09–S10)

Omit mode and supply this shape. Use strings for all identifiers.

    {
      containers:string[],
      rows:{container,row,mbl,customer,warehouse,fields,approvedBlanks?}[],
      loads:{container,load,mbl,customer,warehouse,fields}[],
      routes:Record<string,string>, cc:string, complete:boolean, config?
    }

Use unique requested containers, Sheet row numbers, full saved load identifiers,
and independently sourced top-level warehouse codes. Keep all candidates in
scope. Only mark complete after all pages and identities are verified. Never
copy source data into saved evidence. Each fields object uses scalar keys

    loadNumber terminal reference pickupSuffix commodity pieces pounds
    equipment eta template serviceType ssl pickupAddress deliveryAddress

Use null for unknown, "" for a verified empty value, and approvedBlanks as a
row-specific array of explicitly exempt field names. Preserve original text.
Provide loadNumber as the Sheet short or full number and the actual saved
number (defaults to load when omitted on the saved side). Supply confirmed
selected SSL and persisted ETA. Use YYYY-MM-DD or M/D/YYYY for dates. Preserve
timestamps separately and verify the relevant calendar day before input.
Never infer a year. Normalize equivalent units with original evidence retained.
Review derived expectations alongside raw values. Only literal empty strings
on both sides qualify for approved blanks. Null never proves an empty cell.

Report totals.total, matched, discrepancy, differenceFields and unverified.
Discrepancy and unverified counts overlap. Show comparisons with original,
expected, saved and type. Include approved blanks, differences and unresolved
identities separately. Say no differences only for fully checked matches.
Document any independently authorized corrections with before and reread values.

Use private fixed routes and team cc from config or supply verified routes
and cc directly. Without config only single-address syntax is checked.
Use the stop-off warehouse code and exclude direct deliveries. Inspect previews
only for explicitly requested groups. Check To, Cc, customer, warehouse,
container count and unique MBL count. Keep original Sheet spelling and order.
Count NEW DO by distinct MBL, not containers. Keep the approved greeting,
“Please see below.”, “Thank you!” and original signature. Place the group's
source cells directly below “Thank you!” and above the signature. Apply
the [message checks](jason-review.md#message-checks) even for one row.
Look up format by warehouse and NEW DO then MBL only if authorized. No drafts
or sends result from these previews.
