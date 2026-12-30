## Independent opt-in reviews

For Jason's Hold, OV or container status requests, first read
[PortPro review](jason-review.md). Use mode 'holds' for the full report.
The older 'status' mode provides a single-record worksheet suggestion only.
Neither mode establishes operational release or permission to update a cell.
For Jason's Sheet previews, flag only newly entered or explicitly corrected
CUSTOMER values for red font (#FF0000). Preserve other formatting. Do not
recolor historical cells or touch CUSTOMER for other-column backfills.
The helper marks new CUSTOMER plans with fontPreview. Existing nonempty
values still require separate review. Only approved execution may apply edits.

Use status or billing only under separate authorization. Both require success
and unique true and target.container for confirmed results.

- status first checks lfdHeader and lfd. Before any lookup skip populated LFD
  and verify unreadable cells. Only query empty strings with a container.
  Include target.mbl, raw status, queriedAt with UTC offset, terminal, eta,
  load, portLfd, gate, dateConflict and holds as {name,status} entries.
  Use named ACTIVE or RELEASED entries only with evidence. Set holdsComplete
  true only after verifying the complete PortPro hold list. Only confirmed OV
  with complete coverage and no active holds supports the worksheet shorthand
  FULLY RLSE. It never proves operational release. Not discharged alone does
  not prove OV. Review unknown states manually and retain active holds across
  statuses. Preserve raw evidence. Report Available and Terminated
  separately. Return the English Available and Outgated report for review,
  including missing dates and gate conflicts. Font colors are suggestions only.
- billing requires actualColor and requiredColor when colorRequired is true.
  Read actual formatting before selecting rows. Supply billed, invoiceDate and
  invoiceNumber from confirmed matching billing evidence. Report billed,
  unbilled and unverified separately. Only billed values qualify for review.
