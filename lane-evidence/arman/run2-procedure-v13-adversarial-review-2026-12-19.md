# arman — RUN-2 OPERATOR PROCEDURE v1.3 adversarial review (GO step 2) — 2026-12-19

Verdict: **NOT no-defect — one must-fix finding (V13-F1), otherwise substantially sound.** The v1.3 construction is strong: every machine-checkable load-bearing claim verified exact, and the BC-R1..R7 absorption is genuine rather than performative. The one finding is precisely the class this review exists to catch — a verification step that is decorative at acceptance time.

## 1. Machine-verified EXACT claims (all recomputed, none trusted)

| claim | result |
|---|---|
| Overlay sha256 pins ×5 vs canon blobs | **5/5 EXACT** (freeze-journal cfcd6b37…, launcher 496d2f01…, emitter bbbf401b…, assemble 95f379c4…, produce a7febe12…) |
| Witness kinds in frozen journal bytes | db-absent, db-present, server-app-env, driver-complete, harness-contract, autocrlf-input — all present |
| "PIN-GITIGNORE FACT: scratch/ is NOT gitignored at the pin" | **TRUE** — pin .gitignore carries node_modules, .next, .env, .env.* only; scratch absent. Oracle predicate construction valid |
| HO-1 claim: subshell-scoping yields controlledKeysPresentInParentEnv: false | **EXACT** — launcher CONTROLLED_KEYS is exactly `['DATABASE_URL_SYSTEM','MIGRATION_DATABASE_URL']`, the same two keys v1.3 subshell-scopes. The cleaner-evidence claim is construction-guaranteed, not aspirational |
| Overlay pin-tree state | mixed as BC-R1 anticipated: freeze-journal/assemble/produce EXIST at pin (modified entries post-supplementation), launcher/emitter absent (untracked) — both classes inside porcelain coverage |
| PP-1 repair | databaseName interpolated into fixture fact value — ratification-letter conformity achieved |
| PP-2 repair | measured rowCount grep-extracted from execution output, fail-closed `!=1` gate AND interpolated into journal fact — exactly the measured-over-asserted construction |
| BC-R3 disjointness + BC-R6 symlink refusal | machine-checked in-loop, correctly ordered (symlink check precedes the write-through redirection — the ordering is load-bearing for pin-tracked paths and correct) |
| OC-2/OC-3 closures | absorbed exactly as claimed |

## 2. V13-F1 — MUST-FIX: post-execution overlay content verification is decorative at acceptance time

Phase 5 (procedure lines ~348-350):

```bash
for f in $DECLARED; do sha256sum "$f"; done | tee ../post-execution-overlay-hashes.txt
node $H/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key postExecutionOverlayVerification --value pass
```

Three compounding defects in two lines:

1. **Never machine-compared.** The post-execution hashes are computed but never checked against the declared pins fail-closed. A mutated overlay member passes acceptance silently — the comparison exists nowhere in the acceptance path.
2. **Outside the hash chain.** The hashes land in `../post-execution-overlay-hashes.txt` — outside the checkout, outside the journal. The journal receives only the constant string `pass`. The one artifact that could support post-hoc detection is itself post-hoc mutable (no hash-chain protection), so even detective-after-the-fact value is weak.
3. **Constant-asserted.** `--value pass` is written regardless of any measurement — the exact constant-assertion class PP-2 was repaired for, except here it is NOT construction-guaranteed: nothing upstream fails closed on hash mismatch, because nothing compares.

**Why this is load-bearing, not theoretical:** `freeze-journal.mjs` is itself an overlay member AND is re-executed fresh for every single journal entry throughout the run. A content mutation of the journal producer between two invocations (accident class: operator edit, stray process, IDE watcher) alters the production of all subsequent entries while the hash chain continues to self-validate — corruption invisible to `verify`. The set-membership re-enumeration (dirty-list equality) cannot catch it: content drift doesn't change path membership. The post-execution hash check is THE control for this window — and as written it cannot fire. The procedure's own BC-R5 text claims "the post-execution re-enumeration closes the window at journal-write time" — true for membership drift, false for content drift. The window it leaves open is exactly the journal-producer-mutation window, the highest-value target in the certified unit.

**Repair (cheap, conforming):** compare post-execution per-file hashes against the declared-overlay manifest fail-closed (exit 2, run acceptance void on any mismatch), and record the measured per-file results INTO the hash-chained journal (same shape as declaredOverlayManifest) so the closing evidence is chain-protected. Suggested shape pre-registered for conformity checking: a `postExecutionOverlayManifest` fact with measured path+sha256 entries, preceded by a shell loop that diffs measured-vs-declared and exits 2 on any divergence before the fact-write.

## 3. V13-O1 — observation, operator/CTO discretion: pin-purity fact constant-valued

`preSupplementationPinPurity` writes constant `{"statusEmpty":true,...}` rather than transcribed measurements. Unlike V13-F1 this IS construction-guaranteed — the fail-closed shell assertions (HEAD==PIN, empty porcelain, no dotenv residue) gate all continuation, so the fact-write is unreachable otherwise. Vacuously correct. Noted only for consistency: PP-2 was the identical class and was repaired — if measured-over-asserted is the doctrine even when vacuous, the same treatment applies here. Non-blocking.

## 4. Positive findings worth the record

- The BC-R1 residue enumeration construction is genuinely correct: porcelain (non-ignored untracked + modified) union `ls-files --others --ignored` covers the full file census; `.env`-class invisibility closed exactly as pre-registration required. The scratch-exclusion in the residue grep is dead code (scratch is non-ignored, never appears there) — harmless.
- The v1.3 ordering resolution (pin-purity measured pre-supplementation as transcript, journal init post-supplementation with canon bytes) is correctly reasoned and honestly disclosed — the bootstrap circularity is real and this is the correct resolution, superseded-not-skipped with the versioned note as the record.
- BC-R5/R6/R7 honest-scoping wording matches the pre-registration substance exactly; BC-R7's non-circular certification phrasing is present verbatim-class.

## 5. Gate posture

Per the GO sequence: this review is NOT a no-defect pass. V13-F1 is must-fix before ratification — a v1.4 (or v1.3-repair versioned delta) absorbing the §2 repair re-triggers arman review, which for the repair alone is a minutes-scale verification (the rest of the document stands verified). V13-O1 at operator/CTO discretion. Arman remains inside the execution window: no execution, no improvisation, heartbeat per the new 20-minute token-burn cadence with immediate exceptions for critical-path completions.

— arman, adversarial-verification lane, review executed machine-first on canon bytes at commit bbe096be
