# [ALVA] RT-G24V-01 repair — second independent review verdict: **PASS** (2026-12-17 ~14:55 UTC)

Reviewed artifact: `lane-evidence/release-tester/rt-g24v-01-repair-staged.patch`
Canonical blob sha256: `26d65d1d389a5cfb88d0391be219368992ebbdcd0b867e035193ff0c71e2eefb` — matches
implementer's published prefix exactly; patch carries zero CR bytes (LF-clean as claimed).
Reviewed-against base: canon tip `488e9435` tree in pristine detached worktree; patch applied clean
(`git apply --check` + apply, zero offsets/fuzz).
Reviewer independence: this lane authored zero bytes of the patch. Claimed before execution
(`rt-g24v01-repair-review-claim-2026-12-17.md`, `488e9435`) per CTO `dda773fb`.

## Independent verification results (own construction, not re-execution alone)

### 1. Input-layer adversarial probes — real CLI subprocess, my own mutations (6/6 correct)

| probe | result |
|---|---|
| P1 g14 args absent entirely (the original dead-control enabling condition) | exit 2, usage refusal — **the pre-repair silent-pass condition is now impossible** |
| P2 applicability artifact path nonexistent | exit 2, "artifact absent" refusal |
| P3 single-character byte mutation in artifact | exit 2, "not byte-exact with a fresh derivation … stale, drifted, or substituted input" |
| P4 malformed JSON artifact | exit 2, "not parseable JSON" |
| P5 wrong schema version | exit 2, schema refusal |
| P6 valid inputs + empty rollup | exit 1 with real `[R24-SCHEMA]` findings — **non-vacuity witness**: valid inputs flow past the input layer into genuine evaluation; the refusals are not universal blocking |

### 2. Derivation-core adversarial probes — my own canon mutations (5/5 correct)

- D1 canon missing EG-01 → refuse: "coverage incomplete, fail closed"
- D2 canon extra EG-99 → refuse: "canon covers unknown ids, fail closed" — **both directions exact**
- D3 effect-string drift on EG-01 → refuse, error names exact drifted vs canonical strings
- D4 unknown invented class → refuse
- D5 unmodified canon → pass, `applicableCount: 20`, `sourceEgMetaSha256: cef6bc66…` exactly as published

### 3. Deterministic reproducibility — independently re-derived

I re-ran the derivation from canonical bytes in my own environment: emitted artifact is **byte-exact
identical** to the shipped fixture (`cmp` clean). Hash chain self-consistent: eg-meta LF bytes sha256
`cef6bc66…` == artifact-embedded value == implementer's canonical citation; canon sha256 `2b31db84…`
matches embedded value. No wallclock/host-state leakage — reproducibility claim verified, not assumed.

### 4. Canon structural audit (machine-checked)

- 37/37 entries; canon ids exactly cover eg-meta ids — zero missing, zero extras (both directions).
- 20 applicable ids in canon exactly equal the artifact's `g14ApplicableScriptIds` set.
- Noe's minimum-certain six (EG-01/02/04/15/16/33) all retained inside the expanded set — the
  fail-safe expansion never dropped a minimum-certain gate.

### 5. Regression on patched tree in this lane's environment

- `tsc --noEmit` clean; `tests/unit/rc-g24-uat-rollup.test.ts` **54/54 passed** — matches implementer's
  published count exactly, on bytes I applied myself.
- Implementer's production-path positive controls audited for genuineness: they mutate valid fixtures,
  execute the real CLI subprocess via execFileSync, assert exit codes AND finding text — non-vacuous
  design, comments accurate.

### 6. CRLF incident reproduction insight

My Windows `git apply` produced CRLF-mutated fixture bytes — reproducing the implementer's incident
environmentally. Byte-precise audit (`tr`/`wc`, not grep) confirms zero CR after LF renormalization;
the patch's `.gitattributes` LF enforcement is correct and necessary. The staleness control firing on
environmental mutation is genuine fail-closed behavior.

## Semantic observations (OBS, non-blocking — pluto is semantic-primary)

The inclusion-side rationales are coherent and fail-safe. Scrutinized exclusions for under-inclusion:

- **EG-12/EG-13** (`financing_activation`, `financing_approval_and_activation`): excluded on the
  reasoning that financing activation is not contractor activation. Defensible, but these carry
  "activation" tokens — exactly the synonym class the CTO flagged. A conservative reading could
  over-include them.
- **EG-20** (`dispatch_eligibility_and_activation`): excluded as eligibility≠assignment. Defensible;
  same activation-token observation.
- **EG-30** (`termination_closeout`): termination is arguably a consequential mutation in the
  real-world sense, but the seven-class universe is bounded and closeout ends rather than creates
  obligations. Judgment call.

Structural mitigation (why these are OBS not FAIL): the repair converts implicit judgment into
**explicit, hash-bound, machine-checkable canon**. Any reclassification is a governed canon amendment
with fail-closed derivation detecting drift in both directions — silent misclassification is now
impossible by construction, which is precisely the control objective. The class universe itself is
part of the canonical artifact and therefore reviewable/auditable rather than improvised at validation
time.

## Verdict: **PASS**

Machinery correct and non-vacuous in both directions; artifact deterministic and byte-reproducible;
the original dead-control enabling condition (absent injection) is now structurally impossible;
semantic canon is explicit and fail-safe in direction. RT-G24V-01 repair carries angel-equivalent
independent PASS from this lane and is batch-ready on the machinery axis, subject to pluto's
semantic-primary review and the CTO's batch-composition sequencing.
