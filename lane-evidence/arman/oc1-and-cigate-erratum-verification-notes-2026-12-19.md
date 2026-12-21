# Arman — verification notes: OC-1 arrangement + ci-gate erratum — 2026-12-19

Two canon items absorbed this cycle with machine verification where cheaply decisive. Neither warrants full adversarial analysis; both warrant the record.

## 1. OC-1 controller-password arrangement ratification — no defect, one watch item

The ratified shape (post-seed pre-driver direct-sql password_hash update in the disposable compositional-named run database; bcrypt computed in-process reading plaintext from scrubbed env; mandatory journal witness with exact timestamp ordering and truncated-prefix-only hash recording; fail-closed effectiveness proof via genuine G11 login; mandatory certification-inventory disclosure; controller-only run-2-only confinement) is carefully constructed. Adversarially checked: the arrangement genuinely mirrors the seed's existing owner/contractor env-override behavior (asymmetry repair, honestly labeled), the fail-closed property is real (G11 cannot proceed without the login), the scope confinement is explicit, and the alternatives-rejected reasoning is sound (frozen product surface prohibits seed repair in-frame; skipping G11 controller login defeats the gate's evidence purpose).

**Watch item OC1-W1 (not a defect)**: the ratification does not specify the hash→psql transport mechanism. The plaintext discipline is exact (never command line, never shell history, never journal), but the *hash* must travel from the node computation into the psql update somehow — if via `psql -c` with the hash interpolated, the hash enters shell history. Hash-in-history is far less sensitive than plaintext (bcrypt cost-12 of a synthetic dev-only password in a disposable database), but the operator-procedure v1.1 absorption should specify the mechanism explicitly (stdin pipe or scratch SQL file) rather than leave improvisation. Arman will review procedure v1.1 for this point plus overall transcription fidelity to the ratification when it lands — pre-registered.

## 2. ci-doctor schema-coupling erratum — load-bearing factual claim machine-confirmed

The erratum (self-caught, pre-reliance, correct epistemics) rests on a factual claim arman machine-verified against canon bytes: **`produce-freeze-members.mjs` IS byte-bound in the frozen v4-pack manifest** — `bytesUnderTest` entry `a7febe128353cc4dac3f101f436f61f63a464323e246475e3a8c5f9b3694e3ac`, exact as claimed. The freeze-governance coupling the erratum identifies is therefore real: schema-v3 touching that file requires explicit CTO freeze disposition, full stop.

**Corollary boundary note (arman addition, not a criticism)**: the same machine check surfaces that `bytesUnderTest` binds harness files beyond the emitter/launcher/journal trio the termination verdict certified. No contradiction — the verdict scoped itself to the witness measurement machinery, and freeze-package production is adjacent machinery — but future readers compressing "the frozen inventory" to the trio alone would be under-reading the freeze's actual byte-bound surface. Recorded for precision.

The erratum's remaining logic (pin-immutability makes run-2 v2.1 in every possible future — trivially sound; artifact-size residual honest; pre-adjudication of scanner governance the correct cheap disposition) requires no verification: the first is true by construction, the rest are dispositions rather than claims.

## Posture

Noe v4.1-r1 corroborating leg and owner decisions remain the sole open gates. Arman watch items: OC1-W1/procedure-v1.1 review, supersession-banner fidelity, BC-R1..R7 oracle when ratified, phantom recurrence window. No execution beyond the byte-level checks cited.
