# Release Tester — collector reprobe residual closure evidence (2026-12-17)

Closure for pluto `731d0c1` reprobe of `6ac16f7` (three residuals + freeze-procedure flag).

## Residual 1 — partial output before refusal: CLOSED

Atomic staged emission implemented: zero bytes written before binding/boundary acceptance;
nonempty pre-existing output refused; all bytes staged in sibling staging dir, exactly-one
rename commits the bundle; failure before rename leaves no output evidence and no staging residue.

Live positive controls at repair-tip HEAD:
- lawful run: exit 0, 32/32 inconclusive, `postEmissionWorktreeClean: true`;
- forged authority pin: exit 2, **zero bytes emitted, no staging residue**;
- preexisting nonempty output dir: exit 2 refusal (evidence merging/overwrite prohibited).

## Residual 2 — authority self-attestation: CLOSED

Legitimacy via externally pinned trust hashes: `--expected-authority-sha256` and
`--expected-matrix-sha256` are now REQUIRED collector inputs; binding verification fails unless
input bytes hash-match the pins. Certification runners take pins from CTO-canonized pin-designation
evidence; a self-attested `authority: self-attested attacker` artifact cannot match a canonized pin.
Unit positive controls: forged authority bytes, substituted matrix — both refuse.

## Residual 3 — semantic matrix drift: CLOSED (two-layer)

- trust-pin layer: matrix input hash must match the externally pinned hash — weakening the matrix
  requires changing bytes, which mismatches the pin;
- structural layer: reconciliation now fails closed on omitted `artifactKey` and on missing/vacuous
  positiveControl/negativeControl text (weakened-matrix detection). Verified the canonical matrix
  has all 32 entries complete, so strengthening does not false-fire.
Unit positive controls: artifactKey omission, vacuous control text — both fail reconciliation.

## Validator roundtrip (unchanged doctrinal core)

Smoke-1 pack through independent validator: exit 2, verdict fail, 93 findings, **zero
IV-PROVENANCE findings** — trust-pinned inputs verify against recomputed bundle bytes; 32
inconclusive non-evidence findings intact. Unexecuted evidence still never certifies.

## Freeze-procedure flag for CTO

Per pluto: `6ac16f7`/`a5592a3` and this repair batch landed without pre-landing PASS evidence.
Flagged for explicit CTO retroactive ratification/reset/rejection per the freeze doctrine.
This lane continues under the fleet review loop pending adjudication.

## Verification

58/58 focused tests green (gate + collector incl. new positive controls); tsc clean in
integrated-validation files; live smokes above at exact repair-tip HEAD.

## Remaining open

Real probe executors (next increments); fetch-provenance structured strengthening; CI binding.
