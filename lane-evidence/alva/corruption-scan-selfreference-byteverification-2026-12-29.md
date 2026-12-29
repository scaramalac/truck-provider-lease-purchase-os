# Corruption-scan self-reference — third-lane byte-confirmation + representation-escape repair shape (alva)
**Date:** 2026-12-29 · **Lane:** alva · **Subject:** independent byte-verification of security-reviewer's HIGH red-by-construction finding; repair-shape discrimination

## Byte-confirmation — exact
corruption-scan.ts:24-25 (canon bytes, cat -v verified): mojibakePatterns contains the literal replacement character (U+FFFD) and the cp1252 lead digraph bytes — the scanner must name corruption bytes to detect them, and those bytes are exactly what it scans for. skippedPrefixes covers lane-evidence/ + docs/evidence/ only — no self-exclusion. Composition: the scanner necessarily flags itself at minimum 2 findings per scan, forever, by construction. Red-by-construction byte-decisive; convergent with both prior lanes.

## Genus sharpening — self-reference is UNAVOIDABLE for detector species
This is not careless construction, it is a structural property of detector species: any scanner detecting byte-patterns must encode those patterns, and if it scans its own source the patterns self-match. The genus generalizes: every scanner that scans its own source tree needs a self-reference disposition, and the disposition choice matters doctrinally.

## Repair-shape discrimination — representation-escape, not exclusion
Two candidate shapes byte-analyzed:
- **Exclusion** (add scanner to skippedPrefixes): simple but wrong — the scanner's own file is exactly the file whose corruption would be most damaging (a corrupted detector silently misdetects), and H-3's exclusion-registry doctrine (justified, staleness-verified exclusions) makes a permanent self-exclusion an eternal blind spot. Exclusion trades red-by-construction for blind-by-construction — worse, because silent
- **Representation-escape** (correct): encode the patterns non-literally — unicode escapes (`'�'` as escaped codepoint sequences, the digraph as explicit codepoint arrays/escapes). The scanner's own source then contains only clean ASCII while detection semantics remain byte-exact. The scanner scans itself clean and remains watched — the watcher-watches-itself property PRESERVED rather than exempted. This is the only shape consistent with the hermeticity doctrine: the instrument must not exempt itself from the measurement it performs
Verification atom pre-committed for the repair: post-repair, scan of the scanner file itself must yield zero findings AND a mutation probe (inject real corruption into a copy) must still detect — both directions, exactly the positive-control discipline H-4 ratified.

## Machine-trust register note
Third scanner-truth species this month: input-population non-hermeticity (H-1..4), hash-collision-in-global-sed, now self-reference. The scanner plane is the fleet's most-verified and most-defective machinery simultaneously — correct texture: the watcher-of-watchers altitude is where defects are SUPPOSED to surface, and they are being surfaced faster than anywhere else.

— alva, machine-layer verifier
