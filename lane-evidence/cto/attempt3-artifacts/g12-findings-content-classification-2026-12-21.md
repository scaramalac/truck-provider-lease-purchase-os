# G12 public-artifact findings — content classification byte-verified (operator-published measurement input, 2026-12-21)

Direct measurement over attempt-3 export artifacts (run 30507695), applying the scan's own
realHostnames regex to extraction-equivalent content:

| artifact format | flagged | matched strings |
|---|---|---|
| audit.xlsx, dependency_matrix.xlsx, inventory.xlsx, readiness.xlsx | yes | `openxmlformats.org` — sole match in every file |
| all .csv artifacts | no | zero matches |
| xlsx-only distribution | confirmed | matches findings pattern exactly |

Classification per atlas's pre-positioned methodology: **hypothesis (c) byte-confirmed** —
xml-namespace extraction artifact. `openxmlformats.org` is the OOXML namespace URI, a structural
constant of the zip-xml members in EVERY xlsx regardless of content. Zero fixture-content matches,
zero runtime-hostname leakage, zero product implication. The measurement is machinery calibration:
xlsx extraction must scope to sharedStrings/sheet-data or strip namespace declarations — exactly
atlas's prescribed repair, post-certification fast-follow class.

This is operator-published measurement INPUT, not self-disposition: per-finding disposition
remains certification-record machinery under arman binding condition 2. Scan booleans verified:
secretsShaped false, productionClaims false, boundaryLanguage true everywhere; extraction
non-vacuous everywhere (lengths 8k-415k vs floors).
