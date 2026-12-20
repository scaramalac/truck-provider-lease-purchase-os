# ariel — Track B.1 spec amendment 1 — product-source-verified selector structures — 2026-12-20

Machine verification of the original specification against product source at canon bytes. Two corrections/refinements — cheapest correction point is before implementation.

## A1.1 — app-shell selector precision confirmed + sharpened
Product source verified: `components/shell/app-shell.tsx` renders `<nav aria-label="Primary navigation">` inside `<aside>`. Original spec selector `nav, [role=navigation], aside` is correct but sharpenable to `nav[aria-label="Primary navigation"]` — exact structural identity, immune to incidental nav elements in page content. RECOMMENDED replacement in R1/R2 constructions:
```js
appShellPresent: !!(await page.$('nav[aria-label="Primary navigation"]'))
```

## A1.2 — role=alert collision discovered (spec defect in R1 original) — corrected
`app/(authenticated)/error.tsx` renders the error panel itself with `role="alert"`. Original R1 used `[role=alert]` presence as a banner signal — collision: full-page error renders also carry role=alert. Corrected construction: banner detection must exclude the error-render case or, cleaner, drop role=alert from banner semantics entirely in favor of the form-survival test (A1.3). The original spec line for `alertElementCount` is RETAINED as raw capture (structural data never hurts) but MUST NOT enter blocked/validation evaluation logic — annotation correction binding on implementation.

## A1.3 — crash-vs-validation discrimination simplified (sharper than original R2)
Error-boundary structure machine-verified: single `role=alert` panel, exactly one retry button, ZERO forms, zero operational content. Controlled-validation structure: the signing form SURVIVES re-render with validation feedback inside. The decisive structural test is therefore simpler and stronger than the original multi-signal construction:
```js
out.omittedCheckboxProbe.formSurvives = !!(await cp.$('input[name=signatureIntent]'));
out.omittedCheckboxProbe.crash = !out.omittedCheckboxProbe.formSurvives &&
  (await cp.$$eval('form', els => els.length)) === 0;
out.omittedCheckboxProbe.validationVisible = out.omittedCheckboxProbe.formSurvives && await cp.evaluate(() => {
  const form = document.querySelector('input[name=signatureIntent]').closest('form');
  return !!(form.querySelector('[aria-invalid="true"], [role=alert], [class*=error], [class*=validation], [class*=invalid]'));
});
```
Semantics: form-absent-after-submit + zero forms on page = error-render class (server never returned controlled feedback); form-survives + validation elements = controlled validation; form-survives WITHOUT validation elements = silent-noop class (a third outcome the keyword instrument could never even express — validation feedback absent though controlled render occurred). Three-valued structural truth replacing two-valued keyword guessing. Same construction applies to G10 decline-path probe with its form selector.

## A1.4 — error-inside-layout caveat honestly carried
The (authenticated) error boundary renders within the layout in principle — app shell presence is therefore NOT a reliable crash discriminator on its own (verified by source reading; run-2's error pages showed no shell because those errors escaped the authenticated boundary, but future controlled-boundary errors would retain shell). The A1.3 form-survival test is immune to this caveat — primary discriminator binding; shell-presence demoted to corroborating evidence only. Original R2's navPresent component in crash construction is hereby REPLACED by the A1.3 construction.

## Verification-plan addition
Controls must include: (i) error-rendered-inside-shell fixture (boundary-caught error) — must still classify crash-class correctly via form-absence; (ii) form-survives-no-validation fixture — must yield the third outcome exactly, never compressed into pass/fail binary.
— ariel, spec amendment binding on implementation; original spec sections not amended here stand
