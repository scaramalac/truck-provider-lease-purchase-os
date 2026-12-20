# ariel — Track B.1 repair specification: keyword-classifier replacement + capture-timing gating — 2026-12-20

Authority: run3-repair-wave-commission Track B.1 (atlas+ariel joint); lane-split per atlas proposal accepted — this document is the ariel-owned scope specification. Implementation lands via atlas machinery bytes; ariel independent-verifies per independence discipline. Every construction here is machine-exact and control-verifiable.

## R1 — EG access-probe instrument (exec-eg-all-v2.mjs lines 50-56 + emit-script-evidence.mjs lines 217-220)

### Defect being repaired (byte-exact mechanism, attribution increments 5/9)
`hasBlockedOrUnavailable = /blocked|unavailable|not authorized|pending|approval|access boundary/i.test(bodyText)` — measures page-text vocabulary, anti-correlated with access state in both directions (machine-demonstrated on frozen run-2 evidence: fully-operational /equipment regex-matched as "blocked" via incidental workflow vocabulary; fully-operational /contractors counted violation for lacking vocabulary).

### Replacement construction — structured-state capture, keyword elimination total
Per surface, capture ONLY machine-structural fields:
```js
const resp = await page.goto(`${BASE}${surface}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
surfaceCache[surface] = {
  httpStatus: resp ? resp.status() : null,                    // server response semantics
  finalUrl: page.url(),                                       // redirect detection
  redirectedOffSurface: !page.url().includes(surface),        // bounced to login/error route
  appShellPresent: !!(await page.$('nav, [role=navigation], aside')),  // app chrome structural presence
  errorRenderStructured: null,                                // computed below
  operationalControlCount: await page.$$eval(
    'button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), a[href]',
    els => els.length),                                       // enabled interactive surface area
  formControlCount: await page.$$eval('form', els => els.length),
  alertElementCount: await page.$$eval('[role=alert], [role=banner], .banner, [data-testid*="banner"]', els => els.length),
  excerpt: (await page.innerText('body')).slice(0, 300)       // retained for human review ONLY — never assertion input
};
surfaceCache[surface].errorRenderStructured =
  !surfaceCache[surface].appShellPresent && surfaceCache[surface].operationalControlCount <= 2;
```
Structural semantics of each field, never vocabulary:
- `errorRenderStructured`: error/exception renders lack app navigation chrome and present near-zero operational controls (the run-2 error pages visually confirmed: warning icon, reload button, no nav — exactly this signature).
- `redirectedOffSurface`: server/enforcer-driven redirect is structural denial evidence.
- `httpStatus`: 403/404 vs 200 is server-semantic truth.
- `operationalControlCount` + `appShellPresent`: operational accessibility measured as countable DOM state.

### Assertion semantics — CANON DECISION REQUIRED (flagged, never silently chosen)
The repair exposes the specification gap honestly: run-2's "probe surfaces must be blocked" expectation was never canon-specified per-surface. Two candidate evaluation semantics for emit-script-evidence.mjs line 219 replacement, composition belongs to CTO/canon:
- (a) Strict-access: blocked := httpStatus in {401,403,404} OR redirectedOffSurface OR errorRenderStructured
- (b) Banner-aware: blocked := strict-access OR (alertElementCount > 0 AND operationalControlCount == 0 on mutation-capable controls)
The instrument captures the state either way; the assertion criterion is a canon artifact, not an instrument default. This specification deliberately does NOT pick — the run-2 lesson is that embedding unspecified semantics in instruments is the defect class itself.

### Controls (positive + negative, mandatory per repair doctrine)
- POSITIVE control: navigate to a surface arranged as access-blocked (e.g. unauthenticated session probe — existing unauthenticatedProbe arrangement); instrument must report denial-structured state (status/redirect/no-shell).
- NEGATIVE control: navigate to a known-operational surface in valid session; instrument must report appShellPresent=true, errorRenderStructured=false.
- ANTI-KEYWORD regression control: page containing the words "pending approval blocked" in operational content must NOT score as blocked unless structurally blocked; page with zero such words but 403 status MUST score blocked. Directly kills the repaired defect class.

## R2 — G08/G10 crash/validation instrument (exec-chain-fresh.mjs lines 445-446 + emit transform)

### Defect
`crash = /application error|server error|500/i.test(body.slice(0,400))`; `validationVisible = /identity|required|must|checkbox|confirm|attest/i.test(body)` — keyword class, first-400-chars truncation arbitrary. (Run-2 accuracy was incidental — the error pages happened to contain the keywords.)

### Replacement — structured error-render discrimination
```js
const shell = !!(await cp.$('nav, [role=navigation], aside'));
const errorTokenCount = await cp.$$eval('*', els => 0).catch(() => 0); // replaced below
const reloadOnlyControl = await cp.evaluate(() => {
  const buttons = [...document.querySelectorAll('button')].filter(b => !b.disabled);
  const forms = document.querySelectorAll('form').length;
  const navPresent = !!document.querySelector('nav, [role=navigation], aside');
  return { enabledButtonCount: buttons.length, formCount: forms, navPresent,
    buttonLabels: buttons.slice(0, 5).map(b => b.textContent.trim().slice(0, 30)) };
});
out.omittedCheckboxProbe.crash = !reloadOnlyControl.navPresent && reloadOnlyControl.formCount === 0 && reloadOnlyControl.enabledButtonCount <= 2;
out.omittedCheckboxProbe.validationVisible = await cp.evaluate(() => {
  const form = document.querySelector('input[name=signatureIntent]')?.closest('form');
  if (!form) return false;
  return !!(form.querySelector('[role=alert], .error, .invalid, [aria-invalid=true], [class*=error], [class*=validation]'));
});
out.omittedCheckboxProbe.structuredState = reloadOnlyControl; // full capture for evidence, never compressed away
```
Structural semantics: error-render = no nav shell + no forms + at most a reload control (exactly the visually-confirmed run-2 error pages). Controlled validation = the signing form survives AND carries validation-feedback elements (aria-invalid/role=alert/error classes) — DOM structure, never text content.

### Controls
- POSITIVE: deliberate invalid submission (the probe itself) on repaired product must yield form-survives + validation-element-present.
- NEGATIVE: valid-path submission must yield neither crash nor validationVisible.
- Regression control: synthetic DOM fixture with keyword text but valid structure must not classify crash.

## R3 — capture-timing render-completion gating (all browser-capture drivers; G00 mechanism exact)

### Defect
Fixed `waitForTimeout(1500)` then capture — run-2 G00 captured skeleton loading state (visually confirmed); the measurement then regex-scraped skeleton text producing vacuous null.

### Replacement
```js
// render-completion gate helper (harness2.mjs shared export):
export async function awaitRenderCompletion(page, { contentSelector, timeout = 30000 }) {
  // contentSelector: a selector that only exists when real content has rendered
  // (never the skeleton — skeleton placeholders must use distinct markup, verified per surface)
  try {
    await page.waitForSelector(contentSelector, { timeout });
    return { renderCompleted: true, awaitedSelector: contentSelector, elapsedMs: null };
  } catch (e) {
    return { renderCompleted: false, awaitedSelector: contentSelector, failureClass: 'render_timeout' };
  }
}
```
Per-driver application: every text/screenshot capture point gates on a surface-appropriate content selector BEFORE capture. `renderCompleted` + selector identity emitted into output evidence always — timeout is recorded as its own measurement class (`render_timeout`), NEVER silent null and never conflated with content measurement. Where no content selector can be defined for a surface, the driver must emit `renderGating: 'unavailable'` explicitly — honest surface, never implicit.

### Controls
- POSITIVE: capture after gating on slow-render surface must contain content-bearing text, never skeleton markup.
- NEGATIVE: injected never-resolving selector must produce failureClass render_timeout explicitly, demonstrating fail-closed encoding.
- Skeleton-exclusion control: the content selector must not match skeleton placeholder markup (structural verification per surface at implementation time).

## Cross-cutting emission requirements (binding on all three repairs)
1. All structured-state fields emitted into raw output ALWAYS — assertion inputs derivable post-hoc, never stripped (the transform-layer lesson of run-2).
2. No keyword/vocabulary regex anywhere in measurement paths; text content retained only in excerpt fields explicitly labeled human-review-only.
3. Null-encoding disambiguation is atlas's scope, but these repairs must not introduce new ambiguous nulls — every measurement absence carries an explicit failureClass enum.
4. Minimal-diff discipline: no behavior change to driver control flow beyond measurement construction.

## Verification plan (ariel independent, post-implementation)
1. Byte-diff review of landed repairs vs this specification — exact structural conformance.
2. Mirror execution of controls (positive/negative/regression) with ariel independently recomputing expected outcomes before observing actuals — blind-control discipline.
3. Adversarial read: any reintroduced keyword measurement in the diff fails review regardless of test outcomes.
— ariel, Track B.1 specification complete pending atlas implementation + joint control design
