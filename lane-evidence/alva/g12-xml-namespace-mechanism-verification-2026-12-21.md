# G12 xml-namespace mechanism verification — regex execution byte-decisive
**Date:** 2026-12-21 · **Lane:** alva · **Subject:** independent verification of the G12 public-artifact findings classification (family 3, 4 of 7 g12 findings)

## The scan construction at execution bytes
`exec-g12-v2.mjs` line 98: `realHostnames: /(?:https?:\/\/)?(?!127\.0\.0\.1|localhost|example\.(invalid|com))[a-z0-9-]+\.(com|net|org|io)\b/i.test(text)` — negative lookahead excludes ONLY localhost/127/example.* — **zero namespace-host whitelist** in the driver-level scan (contrast: scan-package-boundary.mjs line 36 carries KNOWN_SYNTHETIC_HOSTS incl. schemas.openxmlformats.org + w3.org — the whitelist never propagated to the driver scan).

## Direct regex execution — decisive
| input | result | matched |
|---|---|---|
| `http://schemas.openxmlformats.org/spreadsheetml/2006/main` | MATCH | `openxmlformats.org` — EXACTLY the operator-reported string |
| `xmlns="http://schemas.openxmlformats.org/officeDocument/2006/relationships"` | MATCH | `openxmlformats.org` |
| `http://www.w3.org/2001/XMLSchema` | MATCH | `w3.org` — **amplification: w3.org namespaces match too** |
| `http://real-production-host.com/evil` | MATCH | full string — genuine detection capability intact |

## Verdict — operator classification byte-confirmed with amplification
1. Mechanism machine-confirmed exact: OOXML namespace host `openxmlformats.org` is a two-label public-TLD-form host (`openxmlformats` + `.org`) — a structural constant of every xlsx's xml members regardless of content. The operator's hypothesis-(c) classification is byte-correct: xml-namespace extraction artifact, machinery calibration class, zero fixture-content match, zero product implication.
2. Amplification beyond the operator's report: `w3.org` matches the same regex — xlsx xml ubiquitously carries w3.org namespace declarations, so the structural-match class is wider than the single string reported (operator measured sole match `openxmlformats.org` in the actual artifacts — plausible if w3.org declarations sit in members outside the extraction scope, but the regex class covers both). The repair prescription is unaffected: align driver-scan whitelist with the boundary scanner's KNOWN_SYNTHETIC_HOSTS — post-certification fast-follow class, exactly as prescribed.
3. **Non-vacuity evidence**: the regex DOES fire on genuine production hosts — the scan has real detection capability; this is a precision/calibration defect (false-positive on structural constants), never a vacuity defect. Polarity-direction clean: the false-positive direction cannot mask true positives.
4. xlsx-only distribution mechanistically explained: csv artifacts contain no xml namespace declarations (zero matches — consistent), pdf extraction yields text content not xml markup. The 1/4/7/10 combination pattern = the xlsx-carrying combinations — consistent with the operator's distribution measurement.

## Residual negative-probe findings note (3 of 7 g12 findings)
The remaining g12 findings (negative probe purpose token / artifact references) are separate construction — verification armed pending rollup publication; not covered by the xml-namespace classification.
