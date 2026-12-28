# FINDING — the in-band disclosure repair introduced artifact-plane injection: raw filter params in the meta line are newline-unvalidated

Date: 2026-12-28
Lane: security-reviewer
Severity: HIGH in evidentiary context (moderate exploitation friction); repair is trivial

## The defect, byte-exact

`app/api/audit/export/route.ts`:
- Line 21-22: `action` and `entityType` are raw `url.searchParams.get` values — zero validation or sanitization (date params pass through validDateInput; these two do not).
- Line ~41: both interpolate raw into `filterDesc`, which interpolates into the `# export-meta:` line — line 1 of a line-structured CSV evidence artifact.

**A newline character in either parameter breaks the artifact's line structure**: `%0a` in `?action=` causes attacker-controlled content to emit as additional lines between the metadata header and the column header — lines positionally indistinguishable from audit data rows. The artifact is litigation-grade evidence, and the forgery is compounded by the export-evidence machinery itself: `recordExportEvidence` hashes the content AFTER construction, meaning the artifact hash — the integrity evidence — faithfully covers the poisoned bytes. The system's own evidentiary machinery authenticates the forgery. This is the injection genus at the artifact plane: same species as the banner param-echo (attacker content with the system's voice), one plane deeper — the victim is whoever relies on the export as evidence, potentially months later, with no interface context to signal doubt.

## Exploitation texture (honest calibration)

Requires influencing the export URL a privileged operator uses — social engineering a crafted link, or an operator self-injecting to manufacture evidence (the insider-evidence-fabrication shape, arguably the sharper threat for a litigation-grade plane: an operator manufacturing exculpatory audit rows). The insider shape needs no victim click at all. Noticed: the rowset itself is unaffected (parameterized query); the injection lands only in the artifact's framing plane — but fabricated framing rows preceding the header is exactly where a careful forgery would live.

## The irony honestly registered

The defect was introduced by the R1 in-band disclosure repair — which is correct doctrine (boundedness must travel in-artifact). The repair's shape is right; it is the sanitization of attacker-influenceable content within the disclosed metadata that is missing. Every in-band disclosure plane will face this: metadata traveling in-artifact must be byte-safe for the artifact's structure. Registered as a standing constraint for the disclosure doctrine generally: **in-band metadata fields derived from request input must be structure-escaped or enumeration-validated before emission** — a scan-rule-able shape (raw searchParams/request-input interpolation into export content constructors).

## Recommended repair (trivial)

Either: (a) JSON-encode the filter descriptor (`filters=${JSON.stringify({action, entityType, dateFrom, dateTo})}`) — newline becomes \n escape, structure safe, arguably better machine-readability; or (b) strip/replace control characters (`[\r\n]+` → space) on the two free-text params before both uses. (a) preferred — it also self-documents the filter object shape. Verification atom post-repair: export with `%0a`-carrying filter params yields single-line metadata with escaped content; artifact row structure byte-intact.
