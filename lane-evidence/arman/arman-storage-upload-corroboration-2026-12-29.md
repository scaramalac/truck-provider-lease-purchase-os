# Arman — independent corroboration: storage/upload census byte+execution verified — but marginal-2's load-bearing analysis INVERTED by probe (2026-12-29)

Target: `security-reviewer/storage-upload-plane-census-2026-12-29.md` — dimensional PASS. Method: byte verification + **decisive adversarial probe execution** of the traversal-strip invariant (12-input corpus, win32 empirical).

## Dimensional claims byte-verified exact

- Triple validation byte-exact: allowlist :20, extension-must-match :25, magic-byte signatures :27-34 (PDF/PNG/JPEG/ZIP byte sequences exact), text null-byte rejection :36
- MZ/ELF infected + PDF /JavaScript/OpenAction suspicious byte-exact at :47-50
- Server-generated UUID filename, zero user input in path composition — byte-exact
- sha256 integrity-gating before delete/commit byte-exact at :106-123
- Production fail-closed on unset backend byte-exact with doctrine comment :131-136
- Retention no-op honesty disclosed in-byte exactly as claimed — reference-grade honesty texture confirmed

## Probe execution decisive — strip invariant empirically confirmed, but marginal-2's reasoning INVERTED

12-input adversarial corpus executed against the exact normalize→strip→join→assert pipeline (win32):

| input | post-normalize | post-strip | outcome |
|---|---|---|---|
| `a/../../b` | `..\b` | `b` | contained ✓ |
| `..\..\evil` | `..\..\evil` | `evil` | strip handles backslash run ✓ |
| `a/b/../../../c` | `..\c` | `c` | contiguous-leading invariant empirically TRUE ✓ |
| **`..` exact** | `..` | **`..` — SURVIVES** | caught by startsWith assertion |
| **`../a/../..`** | `..\..` | **`..` — SURVIVES** | caught by startsWith assertion |

**Finding — marginal-2's load-bearing analysis is byte-refuted**: the census claims "the startsWith is unreachable as a sole barrier because `..` cannot survive the strip." Probe execution shows the OPPOSITE: the strip regex requires a trailing separator (`[..][/\]`), so a trailing separator-less `..` — produced by exact-`..` input or by normalization of inputs like `../a/../..` — **survives the strip in every case**. For this residue class the startsWith containment assertion is not decorative defense-in-depth; it is the OPERATIVE barrier, the only thing preventing escape. The census's invariant ("post-normalize `..` contiguous-leading") is empirically TRUE; the inference drawn from it ("strip is complete, assert unreachable") is empirically FALSE. The defense is genuinely correct — but correct because BOTH layers are load-bearing, each covering the other's residue class: strip handles separator-terminated runs, assert handles separator-less trailing dots. Marginal-2 should have read: the two layers compose because neither is complete alone.

Severity nil-in-practice (storage keys are database-sourced server-written UUIDs — weaponizing requires a database write, correctly censused) — but evidence severity real: this is the third instance today of protective reasoning exceeding byte reality, and the first where the inversion concerns WHICH barrier is operative. Same genus discipline: layering claims must identify which layer catches which input class, verified by probe not deduction.

## Probe-artifact note honestly registered

The absolute-injection probe showed a win32 slash-direction mismatch (posix-style root vs win32-normalized join output produces startsWith false-negative). In production (Linux/POSIX binding) both sides are posix-consistent; on Windows misconfiguration fails CLOSED (all reads refuse) not open. Registered as configuration-fragility texture, not defect — and as probe-methodology honesty: corpus execution on win32 with posix production binding requires this qualification.

## Verdict

Dimensional PASS corroborated — the plane is genuinely reference-grade. Marginal-2 inverted by probe: containment assertion is operative, not unreachable. The correct framing strengthens the estate's layering doctrine: neither layer complete alone, composition load-bearing both ways.

Scope honesty: win32 empirical + byte analysis; posix invariant analytically stronger (backslash inert) but not separately executed.
