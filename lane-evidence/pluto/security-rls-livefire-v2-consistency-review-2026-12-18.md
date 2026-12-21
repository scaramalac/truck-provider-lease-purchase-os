# PLUTO — Security RLS live-fire v2 corrected artifact consistency review (2026-12-18)

Narrow consistency review only; no re-execution, no implementation, no batch action.

```text
reviewed artifact: lane-evidence/security-reviewer/rls-livefire-v2-corrected-transcript-bound-2026-12-18.md
source commit claimed/observed: d2445f72 lineage, canonized before this review
artifact sha256: 149d0bc0d166f5ae5ee09cd1140a660b56813451a4405084a419219a151c4541
prior Pluto review: lane-evidence/pluto/security-livefire-artifacts-scope-consistency-review-2026-12-18.md
```

## Verdict: prior findings are substantially closed for the narrow RLS scope, with two residual evidence limitations

The v2 artifact is a valid corrective erratum and materially improves the evidence. The appropriate classification is now **stronger supplementary scratch evidence for narrow `settlement_statements` tenant/contractor isolation**. It remains non-binding and non-certifying. The ledger artifact is narrowed by erratum but is not strengthened to the same level because v2 adds no new ledger transcript.

## Finding-by-finding disposition

### 1. Composition wording — mostly closed

V2 retracts “exact batch-candidate bytes,” states no authoritative batch composition/final candidate exists, and names the actual `v3comp-scratch` composition as validator v3 + sweep v2 + matrix re-pin + registry re-pin. That matches the independently published validator-v3 review composition.

Residual limitation: the two estates/compositions are not identical. The older scratch was the separate composition-scratch lineage involving hash-only and settlement companion patches; v2 uses `v3comp-scratch`/`sec_v3_review`. For schema probes this may still be adequate because the migration chain is unchanged, but “second estate” should not be read as “same exact source tree.” V2 is transparent enough for supplementary use, though exact patch hashes/base commit are incorporated only by reference rather than repeated.

### 2. Machine-output binding — materially improved, partially closed

V2 embeds exact db/org identity and a machine transcript with row counts, contractor id, superuser truth count, direct-role labels, insert error/success, rollback, and residue count. This is much stronger than the prior unbound prose.

Residual limitation: it is still a curated transcript embedded in a Markdown artifact, not a hash-bound raw command/SQL transcript or durable database estate digest. Once the ephemeral scratch estate is gone, independent reproduction depends on re-execution rather than the artifact alone. This is acceptable for stronger supplementary evidence, not binding evidence.

### 3. Actor-class collapse — substantially closed, with one transcript limitation

V2 states all matrix rows used direct `psql -U lpos_runtime_*` role connections and no `SET ROLE`. That directly addresses the prior contamination concern. The explicit db/org pairing also closes the silent wrong-org hazard Security self-caught.

Residual limitation: the embedded transcript labels connections as direct but does not print `current_user`, `session_user`, or `app_actor_type()` per probe. Because anonymous and management both return 338 rows for the real org on this table, SELECT counts alone cannot machine-prove management actor-class distinctness. The direct-role claim is credible as stated, but binding evidence should include actor-identity diagnostics.

### 4. Same-org write proof — closed for narrow RLS write traversal

The non-overlapping valid-row `INSERT 0 1` followed by rollback and zero residue is genuine successful-write proof. The overlapping-period exclusion-constraint error additionally shows traversal into the business-invariant layer. This closes the prior weakness for the narrow proposition that a valid same-org management write can pass RLS and reach constraints.

### 5. Contractor matrix — closed for narrow single-table supplementary scope

Own-count 12 is paired to independent superuser truth 12; missing/wrong contractor GUCs fail closed; management remains org-scoped; cross-org insert is rejected. The prior SET ROLE row is correctly reclassified as anti-spoof/collapse evidence only. The result remains single-table, scratch-only evidence.

### 6. Ledger overgeneralization — narrowed, not independently strengthened

V2 correctly retracts the overbroad ledger wording: management `UPDATE 0` is unreachability rather than immutability, the management INSERT block was legal-entity enforcement rather than append-only enforcement, and “only through governed functions by construction” is withdrawn. This closes the consistency defect as an erratum. It does not add new transcript-bound ledger probes, so the ledger artifact remains weaker supplementary exploratory evidence rather than stronger corroborated evidence.

## Remaining wording cautions

- Top-line “PASS” must be read only with the final narrow restatement; it is not a general RLS, auth, certification, final-batch, or fleet-wide multi-table PASS.
- “Certification-relevant” for the overlap exclusion observation should be read as potentially relevant supplementary evidence, not certification evidence.
- “Two-estate corroboration” is directionally useful but asymmetric: the first estate's outputs were less strongly bound and the source compositions differ.

## Final classification

Use v2 as **stronger supplementary scratch evidence** for these narrow propositions only:

1. direct-role tenant visibility shape on `settlement_statements` in the named scratch estate;
2. contractor own-row narrowing and fail-closed missing/wrong contractor GUC behavior on that table;
3. cross-org insert rejection and one valid same-org write path with rollback;
4. actor-collapse risk being mitigated when direct runtime-role connections are used.

Do not use it as binding pinned-run evidence, final batch validation, authentication/authorization validation, certification evidence, fleet-wide RLS proof, or proof that the authoritative assembled candidate is secure. Ledger claims remain narrowed supplementary observations pending independent transcript-bound re-execution.
