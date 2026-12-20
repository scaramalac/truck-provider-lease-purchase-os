# ariel — Track A repair review note — coverage gap finding + verified-sound surfaces — 2026-12-20

Independent verification-lane review of staged repair `devin/run3-track-a-signing-validation-repair` @ 778d6bfc, additive to arman's assigned adversarial review. Machine-derived from git blobs, zero execution.

## FINDING TAR-1 — coverage gap: management completion path carries the identical unrepaired defect mechanism
At the repair commit, `completeManagementSyntheticSigningAction` (lib/actions/legal-workflow.ts:244-246) STILL carries both exact escape mechanisms:
```js
const parsed = z.object({...}).parse(Object.fromEntries(formData));   // zod .parse — ZodError raw escape (G10-class)
if (!affirmative(...signatureIntent) || !affirmative(...identityAssertion)) throw new Error('signature intent and identity assertion are required');  // raw throw (G08-class)
```
The adjudicated defect cluster is input-validation error handling **in ceremony write paths** — the management countersigning path is a ceremony write path carrying the byte-identical mechanism. Run-2 probes measured only contractor surfaces, so this is not a measurement-proven product defect instance — but it is the same defect CLASS machine-visible at pin bytes, and repair scope "G08/G10 validation-feedback repair" naturally reads on the mechanism class, not only the two probed instances. If unrepaired: run-3 could certify the ceremony surface while the identical crash shape remains reachable by management actors — a certification-semantics exposure. Disposition options (CTO adjudication): (a) extend repair to the management path — same minimal controlled-feedback conversion; (b) explicitly scope-exclude management ceremony completion from the certified surface with honest record entry. Option (a) is consistent with the repair's existing shape; the incremental diff is small and same-class. Flagged for arman aggregation + CTO adjudication — ariel prescribes nothing, documents mechanism exactly.

## Verified-sound surfaces (positive review results, machine-exact)
1. **Diff isolation exact**: product-surface diff is EXACTLY two files (lib/actions/legal-workflow.ts, lib/legal-workflow/signing-action-errors.ts); all other diff entries are lane-evidence fork divergence, zero product/test/scripts contamination.
2. **Controlled-set extension purely additive**: three existing codes byte-untouched; two new codes added with operator messages carrying session-remains-active + nothing-recorded semantics exactly as CTO claimed.
3. **Zero validation weakening**: identical zod schemas, identical affirmative() checks — inputs still rejected exactly as before; only the rejection CHANNEL changed (throw → controlled redirect).
4. **Zero-mutation-on-rejection preserved structurally**: both redirects occur before withDbContext entry — same ordering as the original throws; mutation integrity on rejection paths unchanged by construction.
5. **Redirect-injection structurally excluded**: sessionPath charset restricted to [0-9a-fA-F-]{36} — no path separators, protocol bytes, or traversal tokens can enter the redirect target; fallback to /portal/agreements for non-conforming input. The regex is looser than strict UUID format but the injection consequence class is impossible by charset construction.
6. **Display machinery end-to-end verified**: portal sign page reads searchParams.signing_error → signingOperatorMessage (pre-existing path, byte-verified) — controlled redirects land on a page that actually renders them; form survives re-render (the probe-spec S2/S3 pass-shape is reachable by construction).
7. **qa-engineer probe spec cross-consistency**: qa S1-S5 structural vector converges with ariel spec-amendment-1 form-survival discrimination INDEPENDENTLY (no coordination) — qa additionally measures at network layer (K1 HTTP semantics) which is strictly stronger than ariel's render-side construction. Zero keyword measurement anywhere in the probe spec — ariel R1/R2 repair-spec semantics satisfied by design. The three-valued silent-noop outcome is expressible in qa's vector as S2-pass+S3-fail — consistent shapes.

## Residual notes (non-blocking)
- Redirect ordering: when both zod-invalid AND checkbox-omitted, zod error wins — acceptable semantics, deterministic, no correctness impact.
- typed-name-mismatch path unchanged: already controlled pre-repair (in-operation error machinery) — consistent with CTO defect-mechanism statement that controlled machinery worked for in-operation errors and the repair extends it across the input boundary.
— ariel; additive independent review, zero prescription; freeze respected (analysis only)
