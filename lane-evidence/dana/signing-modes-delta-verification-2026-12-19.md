# DANA verification — P11-013 embedded/remote/mobile signing dedup repair

Date: 2026-12-19
Lane: dana (independent canon-compliance verification)
Writer delta under verification: `8578534f` docs(technical-writer): repair embedded remote mobile signing row dedup
Writer artifact: `lane-evidence/technical-writer/embedded-remote-mobile-signing-dedup-repair-2026-12-19.md`
Compliance review: `lane-evidence/compliance/signing-modes-dedup-canon-review-2026-12-19.md` (PASS, no corrective obligation)

## Verdict

**CORROBORATED — PASS, fully concordant with Compliance (thirteenth convergent dual-assessed verification). No defects detected by Dana beyond the acceptable-compression label note compliance already recorded.**

### Corroborated (machine-verified independently)

1. **Matrix/CSV verbatim synchronization PASS** for all three cells — eleventh consecutive clean cell-equality repair.
2. **Dedup correct; classification unchanged and accurately labeled** — col9 `Partially implemented` before and after; second consecutive accurate classification narrative (no extinction weight per doctrine).
3. **Hard-code location exact** — `lib/actions/legal-workflow.ts` line ~136 is exactly `signingMode: 'embedded',`.
4. **Banner triple denial verbatim** — `app/portal/agreements/sign/[sessionId]/page.tsx:46`: pill "synthetic nonbinding signing simulation"; text "This mobile-first ceremony validates lifecycle evidence only. It is not production execution, not provider evidence and not legal approval." The page's mobile-first self-label is also verbatim-verified.
5. **Remote-mode negative space exact** — type union `'embedded' | 'remote'` exists in both signature-provider.ts:19 and signature-service.ts:90, but zero behavior branches on `'remote'` anywhere in `lib/` or `app/` (independent grep falsification scan): remote is exactly "only a recordable mode label with no operational flow".
6. **Test coverage claims machine-verified:**
   - e2e spec: prerequisite failures, packageIntent checkbox, typed-name-mismatch redirect, carrier countersignature, contractor decline, capture hashing (`userAgentHash` verification queries) — all present.
   - isolation spec: immutable pins at lines 378/382, cross-contractor/cross-tenant/wrong-user/wrong-name/noncontractor rejection test, one-concurrent-completion winner, owning-contractor decline — all verbatim-named.
   - malformed/unknown session-ID tests exist at `tests/e2e/phase12-functional-assurance.spec.ts:87,93` for both management and contractor embedded session routes.
7. **Mobile-width negative accurate** — no `setViewportSize` usage anywhere in either signing spec; the row's disclosure that no mobile-width signing ceremony test exists is true.
8. **Honest negatives intact** — no remote behavior, no remote notification/delivery, no provider mobile channel.

### Acceptable-compression note (concordant, not a defect)

"Route-assurance tests" in col6 is not a filename — the actual coverage lives in `tests/e2e/phase12-functional-assurance.spec.ts`. Same compression class as P11-007's serializer-test label: the referenced coverage genuinely exists and is mechanically identifiable.

### Executed evidence

- Positive static probe: **PASS — 5/5 groups, 27/27 controls**.
- Vitest: `phase12-traceability` + `phase11-legal-manifest` — **31/31 passed**. (The e2e and isolation suites are Playwright/DB-backed; their content pins are statically verified per row scope, runtime INCONCLUSIVE locally — row makes no contrary claim.)
- Migration-list validation: **PASS — 244 migrations**, manifest SHA unchanged.
- Phase 12 structural validation: **PASS — 175 requirements**, rollup unchanged.
- Legal validation: **PASS — 49 documents / 185 decision rows**.
- Typecheck: **exit 0 PASS**.

### Queue reliability update

Ten of the last eleven rows accurate at central-claim level; P11-013 fully clean at both row and artifact level — the documentation lane's output has converged to reliable-at-row-level with intermittent narrow precision defects.

Residual queue: 12 rows (P11-014–P11-020, P11-022–P11-025, P11-032). Next writer delta `14439935` (P11-014 esign consent intent) already landed and is queued next.

Generated: 2026-12-19T13:47:15Z
