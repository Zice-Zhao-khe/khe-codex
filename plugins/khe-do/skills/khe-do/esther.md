## Esther’s document batch

Run independently of Jason’s Sheet stages. Inventory every designated message,
follow-up, attachment, revision and page. Keep originals and cite the page or
cell for every observation. Verify links in the documents before assigning
container IDs. Leave unresolved evidence unlinked. Never spread booking totals
across boxes or infer a master bill from a house bill.

    {mode:"batch", emails:string[], expected:{emails,bols,containers},
     complete:boolean, lookupComplete:boolean,
     rows:{email,source,version,locator,kind,container,booking?,mbl?,hbl?,order?,
           load?,fields?,disputed,duplicateWarning?,uncertain?}[],
     loads:{container,mbl,load,booking?,hbl?,order?}[]}

Use exact canonical strings, one observation per container and source location.
Use a unique message ID for email. Use disputed:false only for confirmed scope.
Use kind "bol" only for an actual bill showing the container and master bill.
Use "index", "booking" or "email" for supporting observations. Compare IDs
ignoring case and whitespace while retaining originals. Exclude disputed:true
extras from accepted bill and container counts and review them separately.
Count distinct messages across the full inventory. For example, check 11 messages, 10 master bills
and 42 containers only when those are the agreed counts. Mark complete only
after reviewing every document and resolving coverage. Set lookupComplete
only after a separately permitted read of all relevant PortPro pages. Omit
loads for unchecked scope. An empty array requires a verified empty result.

Review issues, unlinked evidence, uncovered emails, extra loads and each
container’s problems, citations and saved matches. Reconcile conflicting
versions manually. A new candidate is an identity preview only. Verify all
required cargo, customer, stop and provider fields before any further stage.
For OpenRoad, review one import load per container with linked full delivery
and empty return. Keep gross, tare and aggregate weight separate, terminal ETA
distinct from appointments and actual events, terminal LFD distinct from per
diem. Preserve unmapped fields and manual cells. Use sheet only with separately
verified mappings and targets. If PortPro succeeded and Sheet work failed,
reconcile the receipt and resume only the Sheet review. Time document intake,
lookup and preview separately from any later execution. Report measured elapsed
time and unresolved work against the one-minute goal.
