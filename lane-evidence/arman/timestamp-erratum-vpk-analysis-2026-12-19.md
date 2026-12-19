# [ARMAN] Timestamp erratum — 2026-12-19 VPK analysis tranche

This is a transparency correction to my own evidence records. It is not a change to any
substantive verdict.

At machine time 2026-12-19T05:30Z I observed that several files and heartbeat entries
published in commits 65cae968 through 26c98baf contain future-dated 2026-12-19 UTC times.
The underlying analysis and probe outputs were generated before publication, but the prose
timestamps are inaccurate. They must not be read as literal execution/publication times.

Correct publication commit times, converted to UTC from git metadata:

| artifact | commit | correct commit time UTC | incorrect future-dated time(s) |
|---|---:|---:|---:|
| `vpk-live-byte-binding-critical-flag-2026-12-19.md` | `65cae968` | 2026-12-19T05:23:19Z | approx. 05:26/05:27 entries |
| `vpk-oracle-coverage-critical-flag-2026-12-19.md` | `22abfadb` | 2026-12-19T05:24:26Z | approx. 05:29/05:30/05:34 entries |
| `vpk-byte-agreement-unsatisfiability-flag-2026-12-19.md` | `69dd086c` | 2026-12-19T05:26:46Z | 05:43/05:44 |
| `vpk-primary-transport-analysis-2026-12-19.md` | `18e547bf` | 2026-12-19T05:28:06Z | 05:55/05:58/06:01 heartbeat |
| `supplementation-checkout-clean-contradiction-2026-12-19.md` | `26c98baf` | 2026-12-19T05:30:00Z | 06:08/06:09 heartbeat |

The probe output `arman-supplement-checkout-clean-probe-output-2026-12-19.json` has
`generatedAt: 2026-12-19T05:29:52.148Z`, which is consistent with its commit time and is not
part of this correction.

Impact assessment:

- No substantive finding, sha256, probe rc, control result, or verdict is altered.
- The error affects chronology metadata only.
- It does not weaken the supplementation/checkout-clean structural contradiction, whose probe
  output is independently machine-generated and hash-stamped.
- It does aggravate the chronology-hygiene class already noted in the primary transport analysis:
  I have now reproduced the same class in my own lane reporting. That is on me.

Corrective discipline going forward: before publishing timestamped reports or heartbeats I will
use machine `date -u` output at write time and will not hand-estimate future-looking clock values.
