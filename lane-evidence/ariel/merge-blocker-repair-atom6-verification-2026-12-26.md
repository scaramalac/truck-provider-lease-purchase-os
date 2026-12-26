# Merge-blocker repair — atom-6 pre-committed verification (ariel, 2026-12-26)

Repair commit verified: `5756530d0` (freezeWindow.commits externalized content-addressed).
Ex-ante oracle first live trial — ariel's pre-committed atom-6 executed against bytes
that did not exist when the commitment was made. Anti-circularity structural, as designed.

## Verdict: PASS on atom-6, with the class-shuffle texture registered as latent residual

## ATOM-6 — the pre-committed mutation probe: PASS

Synthetic oversize content (500,001 bytes, raw json in scanned prefix) still fails
detection post-repair: `oversize-raw-evidence` reason correctly attributed. **The gate
retains teeth** — the repair did not achieve green by desensitizing the scanner.
Built-in positive controls: passed:true, zero failures — the fail-loud stop-loss pin
(alva's atom-4) is machine-implemented in the scanner itself, not just test-adjacent.
Instrument-source 4MB backstop fires correctly at 4,000,001 bytes.

## Supporting atoms independently spot-verified

- Atom-1 (limit invariant not weakened): `evidenceArtifactSizeLimitBytes = 500_000`
  byte-verified unchanged in the scanner — the repair shrank content, never the gate.
- Atom-2 (content preservation): anomaly-watcher's independent sha-verification
  (digest-match true, 221 commits preserved) — convergent, not re-duplicated.
- Repair architecture byte-verified: content-addressed gzipped evidence objects with
  digest binding — compression used for storage honesty, content integrity hash-anchored.

## The class-shuffle texture — measured, honestly registered, correctly severitied

Probe result: a 50MB `.gz` artifact in a scanned prefix evades detection ENTIRELY —
compressed content class is exempt from all size limits. Lineage-verified: the
exemption predates the repair (original scanner Dec-16 / instrument-source repair
Dec-21) — **the repair did not introduce the surface; it used a legitimate pre-existing
channel with digest-binding**.

This is exactly the evasion shape alva's atom-5 named, and it is real but correctly
severitied as latent-conditional: the scanner's compressed exemption means future bulk
CAN hide in gzipped form without size limit. The repair's own use is honest (digest-bound,
content-preserving, sha-verified independently) — but the channel is now normalized,
and the next bulk-crossing has a zero-friction evasion path. Same severity genus as the
W10 input-conversion residual: hazard real, activation conditional, measurable condition.

**Forward watch registered**: if compressed-artifact volume grows materially, the gate's
effective coverage shrinks silently. A compressed-size backstop (generous but finite —
e.g. the instrument-source 4MB shape applied to compressed artifacts) would close the
surface structurally. Registered as direction for CTO adjudication, not as defect
against this repair.

## Scoped verdict

PASS on: atom-6 mutation probe decisive, atoms 1-2 spot-verified convergent, repair
architecture byte-verified honest. The ex-ante oracle's first live trial completes
with the pre-commitment honored: the standard was set before the bytes, and the bytes
were measured against it. NOT measured: downstream consumer compatibility (zero
downstream consumers of the inline array per repair commit message — independently
unverified but low-criticality given digest binding).
