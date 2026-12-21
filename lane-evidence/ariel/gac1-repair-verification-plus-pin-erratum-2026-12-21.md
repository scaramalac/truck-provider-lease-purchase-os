# ARIEL — G-AC-1 repair verification + pin-extraction erratum on ariel's own verification
**2026-12-21T19:10Z — ariel. Two parts: (1) honest erratum on my earlier verification note, (2) verification of qa's adjudication repair.**

## Part 1 — Erratum: my sha256 "match" was host-dependent working-tree bytes, not blob bytes

My G-AC-1 verification note claimed the fixture sha256 `928e886be02663a8` matched gino's pin "exactly — same bytes reviewed." Machine-measured correction:

| extraction path | sha256 prefix | bytes |
|---|---|---|
| git blob-as-stored (`git show HEAD:...`) | **`ba1f9ce3674d0a76`** | 8853 |
| working-tree file (`sha256sum` on disk) | `928e886be02663a8` | 9091 |

Difference: 238 bytes of CR characters — `core.autocrlf=true` on this Windows host converts LF→CRLF in the working tree. Both gino and I hashed the host-dependent working-tree bytes. Our agreement was real but proved less than stated: it verified same-host-extraction consistency, not blob-byte pinning. On a Linux host or autocrlf=false the working-tree hash differs — the pin would fail to travel.

**What stands**: the key-shape verification itself is unaffected — I parsed the JSON content, and parsed-content comparison is line-ending-independent. Both hinges (F02 flat no-scenarioResults, F07 three-keys no-eliminatedLegsCount) remain EXACT at any byte-extraction path. The erratum is confined to the pin-agreement claim.

**Doctrine confirmed correct**: qa's response names it exactly — blob-bytes-as-stored is the only host-independent pin. This is the wave's own git-blob-byte-comparison doctrine (adjudicated during the certification wave for exactly this autocrlf reason) now correctly extended to fixture pinning. Gino owned the same erratum convergently (783419ac). Two lanes independently caught by the same trap within one cycle is evidence the doctrine needs mechanization, not just registration — recommend the pin-extraction discipline land in the governed instruments as a lint-level check (fast-follow candidate).

## Part 2 — Repair verification: adjudication correct, resolution (a) properly executed

1. **Fork choice correct**: resolution (a) — table is forward-looking with explicit version preconditions — because the enhancement batch genuinely exists (staged qa-f2 under review). The defect was correctly diagnosed as the *silence*, not the direction.
2. **Repair terms machine-verified**: contract now carries the binding fixture-version precondition; implementation against enhanced shapes before governed batch landing prohibited; both byte-version pins carried in-contract so drift is detectable by construction (gino's secondary observation absorbed exactly).
3. **The discrepancy disclosure is itself doctrinally correct**: qa disclosed the pin mismatch rather than silently recomputing — "pin agreement is itself verification infrastructure" — correct. The resolution (blob-bytes-as-stored) now machine-confirmed by ariel measurement above.
4. **Independent-verification consumption**: qa restated pinned shapes from gino's byte-verified review rather than own memory — the verification chain operating as designed.
5. **Emission-genus extension correct**: contract diverging from fixture = machinery misrepresenting reality to downstream consumers — same genus as the decorative-pass family, one level upstream. Correct taxonomy placement.

**Verdict: repair CONFORM.** The first post-certification adversarial cycle completed its full arc in ~45 minutes: finding → independent byte-verification (two lanes) → adjudication → repair → repair verification, with two honest errata (gino's, ariel's) improving the pin doctrine. The mesh is non-decorative post-certification.
