// cf-probes.mjs — controlled-validation-feedback structural probes (CF-N1/N2/P1/P2 contractor + CF-N3/N4/P3 management + NIC hooks)
// Implementation of lane-evidence/qa-engineer/ceremony-validation-probe-specification-2026-12-20.md
// Design invariant: ZERO text-content measurement. Every measurement is one of:
//   K1 HTTP response semantics (network layer)   K2 DOM node-structure state
//   K3 ARIA association structure                K4 database mutation witness
// Integration contract: this module runs against an ALREADY-ARRANGED ceremony (envelope in
// pre-signing state, contractor signing session live). Arrangement is substrate, not probe —
// the chain machinery (exec-chain-fresh.mjs family) produces it; this module consumes:
//   { page (contractor session, on ceremony route), config, run, envelopeId, workflowInstanceId,
//     signingSessionId, contractorLegalName }
// psql/sysq/shot/writeResult come from harness2.mjs exactly as the frozen chain probes do.
// harness2 primitives are lazily bound so the negative-instrument-control self-tests
// (--selftest) execute standalone, without the harness tree. Live probe execution
// requires the harness2.mjs sibling module exactly as the frozen chain probes do.
let _H = null;
async function loadHarness() {
  if (!_H) _H = await import('./harness2.mjs');
  return _H;
}
function sysq(sql) {
  if (!_H || !_H.sysq) throw new Error('harness2 not loaded — live probing requires loadHarness() first');
  return _H.sysq(sql);
}
async function shot(page, run, name) {
  const h = await loadHarness();
  return h.shot(page, run, name);
}

// ---------- measurement mechanics (binding per spec section 5) ----------

// Render-completion gating: network-idle AND DOM-mutation quiescence. Never fixed-timeout-only.
async function awaitRenderComplete(page, { quietMs = 750, timeoutMs = 30000 } = {}) {
  await page.waitForLoadState('networkidle', { timeout: timeoutMs }).catch(() => {});
  await page.evaluate((q) => new Promise((resolve) => {
    let quiet = 0; let done = false;
    const obs = new MutationObserver(() => { quiet = 0; });
    obs.observe(document.body || document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true });
    const tick = () => { quiet += 50; if (quiet >= q && !done) { done = true; obs.disconnect(); resolve(true); } else if (!done) setTimeout(tick, 50); };
    setTimeout(tick, 50);
    setTimeout(() => { if (!done) { done = true; obs.disconnect(); resolve(false); } }, 30000);
  }), quietMs);
}

// K2/K3 DOM structural snapshot. Counts and attribute states only — never text.
async function domStructuralSnapshot(page, offendingSelector) {
  return await page.evaluate((sel) => {
    const forms = [...document.querySelectorAll('form')];
    // surface-input presence: ceremony surfaces key on signatureIntent/declineReason; the detail-page
    // begin-form (CF-N4) keys on packageIntent — never enumerated here. The offending input is always the
    // surface's critical control, so presence-of-offending satisfies the same resubmission-surface semantic.
    const ceremonyInput = document.querySelector('input[name=signatureIntent]')
      || document.querySelector('textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]');
    const alertNodes = [...document.querySelectorAll('[role=alert]')];
    const liveNodes = [...document.querySelectorAll('[aria-live]')];
    const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; };
    const off = sel ? document.querySelector(sel) : null;
    let describedbyResolves = null;
    if (off) {
      const db = off.getAttribute('aria-describedby');
      describedbyResolves = db ? db.split(/\s+/).every((id) => document.getElementById(id)) : false;
    }
    // adjacent feedback container: non-input sibling node inside the form near the offending input's wrapper
    let adjacentFeedbackVisible = false;
    if (off) {
      const wrapper = off.closest('label,div,fieldset') || off.parentElement;
      if (wrapper) {
        const cands = [...wrapper.parentElement.querySelectorAll('div,span,p,output')].filter((n) => n !== wrapper && !n.querySelector('input,textarea,select') && n.children.length === 0 || (n.getAttribute('role') === 'alert'));
        adjacentFeedbackVisible = cands.some((n) => visible(n) && (n.textContent || '').length > 0);
      }
    }
    // FEED-FORWARD CAPTURE (2026-12-21, attempt-3 adjudication gap closure): per-field aria-invalid
    // states beyond the offending input + alert text content. Post-hoc single-vs-multi-dimension
    // discrimination becomes machine-decidable from captured evidence even without payload bytes.
    // Additive-only capture — verdict logic reads none of these keys.
    const invalidFields = [...document.querySelectorAll('input[aria-invalid], textarea[aria-invalid], select[aria-invalid]')]
      .map((el) => ({ name: el.getAttribute('name') || el.id || null, ariaInvalid: el.getAttribute('aria-invalid') }));
    const alertContents = alertNodes.map((el) => (el.textContent || '').trim().slice(0, 500));
    return {
      formCount: forms.length,
      ceremonyInputPresent: !!(ceremonyInput || off),
      alertRegionCount: alertNodes.length,
      alertRegionVisibleCount: alertNodes.filter(visible).length,
      alertRegionContentLength: alertNodes.reduce((n, el) => n + (el.textContent || '').length, 0),
      alertContents,
      invalidFields,
      ariaLiveCount: liveNodes.length,
      inputCount: document.querySelectorAll('input,textarea,select').length,
      offendingField: off ? {
        present: true,
        ariaInvalid: off.getAttribute('aria-invalid'),
        ariaDescribedbyResolves: describedbyResolves,
        adjacentFeedbackVisible,
      } : { present: false },
    };
  }, offendingSelector || null);
}

// Hydration-settle interaction gate (R3 REPAIR 2026-12-21, integration-test catch): inputs applied
// before React hydration completes do NOT reach React-controlled state — checkbox clicks toggle DOM
// but never register, controlled text values revert at hydration completion, and the submission then
// carries input that never transmitted. This degrades negative-measurement exactness (a doubly-invalid
// submission is not the exact regression input class) and can false-negative positive controls.
// The gate: apply inputs, then witness state persistence through a mutation-quiescence window —
// hydration reverts are OBSERVABLE post-hoc (React re-renders controlled inputs back to its own
// state), so re-application is bounded-retried. Terminal mismatch is an arrangement error: the probe
// refuses to measure with input that never transmitted. No fixed-timeout semantics — quiescence is
// mutation-observed, exactly as awaitRenderComplete.
// Hydration witness (atlas-ruling-conformant, 2026-12-21): render-completion gating is structurally
// insufficient — hydration is not a DOM-visible event. Sanctioned witness preference order: (a) roundtrip
// liveness, (b) client-effect-set artifact. Implemented here: direct witness of React hydration-commit
// artifacts — the __reactFiber$/__reactProps$ expando keys React attaches to host elements when the fiber
// commits for them, which IS the state-and-handler wiring itself. This measures the actual capability
// ((a)'s intent — direct evidence handlers attached) rather than a cooperative proxy; no application
// cooperation required, stronger than (b). Terminal timeout is an arrangement error — fail-closed.
async function awaitHydrationWitness(page, { timeoutMs = 15000, pollMs = 100 } = {}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const hydrated = await page.evaluate(() => {
      const hasReactKeys = (el) => Object.keys(el).some((k) => k.startsWith('__reactFiber$') || k.startsWith('__reactProps$') || k.startsWith('__reactContainer$'));
      const candidates = document.querySelectorAll('form input, form textarea, form button, form');
      for (const el of candidates) { if (hasReactKeys(el)) return true; }
      const root = document.getElementById('__next') || document.body;
      return root ? hasReactKeys(root) : false;
    });
    if (hydrated) return { witnessed: true, elapsedMs: timeoutMs - Math.max(0, deadline - Date.now()) };
    await new Promise((r) => setTimeout(r, pollMs));
  }
  throw new Error('ARRANGEMENT ERROR: hydration witness timeout — no React fiber/props attachment observed within ' + timeoutMs + 'ms; refusing to measure with input whose transmission cannot be guaranteed');
}

async function applyInputsSettled(page, spec, { maxAttempts = 3, quietMs = 500 } = {}) {
  await awaitHydrationWitness(page);
  // spec: { formAnchor (input name locating the form), noValidate (bool|null),
  //         textInputs: [{selector, value}], checkboxes: [names] }
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const applied = await page.evaluate((s) => {
      const anchor = document.querySelector('input[name=' + s.formAnchor + ']');
      const form = (anchor && anchor.closest('form')) || document.querySelector('form');
      if (!form) return { formPresent: false };
      const setVal = (el, v) => {
        const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
        setter.call(el, v);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      };
      for (const t of s.textInputs) {
        const el = form.querySelector(t.selector) || document.querySelector(t.selector);
        if (el) setVal(el, t.value);
      }
      for (const n of s.checkboxes) {
        const box = form.querySelector('input[name=' + n + ']');
        if (box && !box.checked) box.click();
      }
      if (s.noValidate !== null) form.noValidate = s.noValidate;
      return { formPresent: true };
    }, spec);
    if (!applied.formPresent) throw new Error('ARRANGEMENT ERROR: ceremony form (anchor input[name=' + spec.formAnchor + ']) absent — ceremony surface not arranged');
    await page.evaluate((q) => new Promise((resolve) => {
      let quiet = 0; let done = false;
      const obs = new MutationObserver(() => { quiet = 0; });
      obs.observe(document.body || document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true });
      const tick = () => { quiet += 50; if (quiet >= q && !done) { done = true; obs.disconnect(); resolve(true); } else if (!done) setTimeout(tick, 50); };
      setTimeout(tick, 50);
      setTimeout(() => { if (!done) { done = true; obs.disconnect(); resolve(false); } }, 10000);
    }), quietMs);
    const state = await page.evaluate((s) => {
      const anchor2 = document.querySelector('input[name=' + s.formAnchor + ']');
      const form = (anchor2 && anchor2.closest('form')) || document.querySelector('form');
      const out = { textsOk: true, boxesOk: true };
      for (const t of s.textInputs) {
        const el = (form && form.querySelector(t.selector)) || document.querySelector(t.selector);
        if (!el || el.value !== t.value) out.textsOk = false;
      }
      for (const n of s.checkboxes) {
        const box = form && form.querySelector('input[name=' + n + ']');
        if (!box || !box.checked) out.boxesOk = false;
      }
      return out;
    }, spec);
    if (state.textsOk && state.boxesOk) return { attempts: attempt, settled: true };
  }
  throw new Error('ARRANGEMENT ERROR: input states did not persist through hydration-settle after ' + maxAttempts + ' attempts — input transmission cannot be guaranteed; refusing to measure');
}

// Decline-reason variant of the hydration-settle gate: same R3 semantics for the decline form.
// Also re-applies constraint stripping (required/minlength removal, noValidate) since React re-renders
// can restore JSX-declared attributes at hydration completion — the full input arrangement must persist.
async function applyDeclineReasonSettled(page, value, stripConstraints, { maxAttempts = 3, quietMs = 500 } = {}) {
  await awaitHydrationWitness(page);
  const findSel = 'textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]';
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const applied = await page.evaluate((args) => {
      const forms = [...document.querySelectorAll('form')];
      const f = forms.find((x) => x.querySelector(args.sel));
      if (!f) return { formPresent: false };
      const fld = f.querySelector('textarea, input[type=text], input:not([type])');
      if (!fld) return { formPresent: true, fieldPresent: false };
      const proto = fld.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const s = Object.getOwnPropertyDescriptor(proto, 'value').set;
      s.call(fld, args.value);
      fld.dispatchEvent(new Event('input', { bubbles: true }));
      if (args.strip) {
        fld.removeAttribute('required');
        fld.removeAttribute('minlength');
        f.noValidate = true;
      }
      return { formPresent: true, fieldPresent: true };
    }, { sel: findSel, value, strip: stripConstraints });
    if (!applied.formPresent) throw new Error('ARRANGEMENT ERROR: decline form absent — ceremony surface not arranged');
    if (!applied.fieldPresent) throw new Error('ARRANGEMENT ERROR: decline reason field absent — ceremony surface not arranged');
    await page.evaluate((q) => new Promise((resolve) => {
      let quiet = 0; let done = false;
      const obs = new MutationObserver(() => { quiet = 0; });
      obs.observe(document.body || document.documentElement, { childList: true, subtree: true, attributes: true, characterData: true });
      const tick = () => { quiet += 50; if (quiet >= q && !done) { done = true; obs.disconnect(); resolve(true); } else if (!done) setTimeout(tick, 50); };
      setTimeout(tick, 50);
      setTimeout(() => { if (!done) { done = true; obs.disconnect(); resolve(false); } }, 10000);
    }), quietMs);
    const state = await page.evaluate((args) => {
      const forms = [...document.querySelectorAll('form')];
      const f = forms.find((x) => x.querySelector(args.sel));
      if (!f) return { ok: false };
      const fld = f.querySelector('textarea, input[type=text], input:not([type])');
      if (!fld || fld.value !== args.value) return { ok: false };
      if (args.strip && (fld.hasAttribute('required') || fld.hasAttribute('minlength'))) return { ok: false };
      return { ok: true };
    }, { sel: findSel, value, strip: stripConstraints });
    if (state.ok) return { attempts: attempt, settled: true };
  }
  throw new Error('ARRANGEMENT ERROR: decline reason input state did not persist through hydration-settle after ' + maxAttempts + ' attempts — refusing to measure');
}

// K1 network capture around one submission action. Returns the exact submit exchange record.
async function captureSubmitExchange(page, submitAction, { timeoutMs = 60000 } = {}) {
  const responses = [];
  const onResponse = (res) => {
    responses.push({ url: res.url(), status: res.status(), method: res.request().method() });
  };
  page.on('response', onResponse);
  const before = await page.evaluate(() => document.body ? document.body.innerHTML.length : 0);
  await submitAction();
  // settle: wait for any document-changing response then render-completion
  await page.waitForTimeout(500);
  await awaitRenderComplete(page).catch(() => {});
  page.off('response', onResponse);
  // the submit exchange = POST responses (form posts) within the window, in order
  const posts = responses.filter((r) => r.method === 'POST');
  const chain = [];
  for (const p of posts) chain.push({ url: p.url, status: p.status });
  // include follow-on GET navigation documents after redirect
  const docGets = responses.filter((r) => r.method === 'GET' && !/\.(js|css|png|jpg|svg|ico|woff2?)(\?|$)/.test(r.url));
  return {
    posts: chain,
    documentResponses: docGets.map((g) => ({ url: g.url, status: g.status })),
    any5xx: responses.some((r) => r.status >= 500 && r.status < 600),
    submitStatus: posts.length ? posts[posts.length - 1].status : null,
    bodyLengthBefore: before,
  };
}

// K4 mutation witness — exact queries per spec section 3 S4.
function mutationWitnessBefore(envId, wfId) {
  return {
    recipientStatuses: sysq(`select recipient_role, status from signature_envelope_recipients where signature_envelope_id='${envId}' order by recipient_role;`),
    envelopeStatus: (sysq(`select status from signature_envelopes where id='${envId}';`)[0] || '').trim(),
    signEventCount: parseInt((sysq(`select count(*) from legal_workflow_events where workflow_instance_id='${wfId}' and event_type like '%sign%';`)[0] || '0').trim(), 10),
    signatureEventCount: parseInt((sysq(`select count(*) from signature_events where signature_envelope_id='${envId}' and event_type='signed';`)[0] || '0').trim(), 10),
    declineEventCount: parseInt((sysq(`select count(*) from legal_workflow_events where workflow_instance_id='${wfId}' and event_type like '%declin%';`)[0] || '0').trim(), 10),
  };
}
function mutationWitnessZero(before, after) {
  return JSON.stringify(before.recipientStatuses) === JSON.stringify(after.recipientStatuses)
    && before.envelopeStatus === after.envelopeStatus
    && before.signEventCount === after.signEventCount
    && before.signatureEventCount === after.signatureEventCount
    && before.declineEventCount === after.declineEventCount;
}

// ---------- S-vector composition (spec section 3) ----------
function composeSVector({ exchange, before, after, mutZero, urlAfter, ceremonyRoutePattern }) {
  const s1 = !exchange.any5xx && !(exchange.submitStatus >= 500);
  const s2 = after.ceremonyInputPresent && after.formCount > 0;
  const fb = {
    roleAlertCreatedOrMutated: after.alertRegionCount > before.alertRegionCount
      || after.alertRegionContentLength !== before.alertRegionContentLength,
    offendingFieldAriaInvalid: after.offendingField && after.offendingField.ariaInvalid === 'true',
    describedbyResolves: !!(after.offendingField && after.offendingField.ariaDescribedbyResolves),
    adjacentFeedbackVisible: !!(after.offendingField && after.offendingField.adjacentFeedbackVisible),
    // arm (d) tightened per arman bounded observation: the arm fires only on a before/after
    // delta — the feedback container appeared or became visible DURING the exchange — never
    // on ambient after-only presence (which is repair-uncorrelated page structure).
    adjacentFeedbackDelta: !!(after.offendingField && after.offendingField.adjacentFeedbackVisible)
      && !(before.offendingField && before.offendingField.adjacentFeedbackVisible),
  };
  const s3 = fb.offendingFieldAriaInvalid || fb.describedbyResolves || fb.adjacentFeedbackDelta;
  const s4 = mutZero;
  const s5 = ceremonyRoutePattern.test(urlAfter);
  return { s1, s2, s3, s4, s5, feedbackStructure: { ...fb, associationVectorPass: s3 } };
}

// Schema-completeness repair (2026-12-21, attempt-3 evidence-opacity defect): arrangement auditability
// fields must machine-propagate into emitted evidence — disclosure completeness is a schema property, not an
// intention property. Extend this helper as the orchestrator adds audit fields; absent fields emit null, never silent.
function auditFields(ctx) {
  return { consentReused: ctx && ctx.consentReused !== undefined ? ctx.consentReused : null };
}

function evidenceRecord(probeId, arrangement, exchange, before, after, mutBefore, mutAfter, urlAfter, sv, pass, shots) {
  return {
    schemaVersion: 'cf-probe-evidence/1',
    probeId,
    arrangement,
    submit: {
      posts: exchange.posts,
      documentResponses: exchange.documentResponses,
      submitStatus: exchange.submitStatus,
      any5xx: exchange.any5xx,
    },
    domBefore: before,
    domAfter: after,
    feedbackStructure: sv.feedbackStructure,
    mutationWitness: { before: mutBefore, after: mutAfter, zeroMutation: mutationWitnessZero(mutBefore, mutAfter) },
    urlAfter,
    sVector: { s1: sv.s1, s2: sv.s2, s3: sv.s3, s4: sv.s4, s5: sv.s5 },
    pass,
    screenshots: shots,
    measuredAt: new Date().toISOString(),
  };
}

// ---------- probes (spec section 4) ----------

// CF-N1: omitted required checkbox (G08 regression). ctx: { page, run, config, envelopeId,
//   workflowInstanceId, contractorLegalName, ceremonyUrl }
export async function probeCfN1(ctx) {
  await loadHarness();
  const { page, run, envelopeId, workflowInstanceId, contractorLegalName, ceremonyUrl } = ctx;
  const shots = [];
  const offending = 'input[name=identityAssertion]';
  const routePattern = /\/portal\/agreements\/sign\/[0-9a-f-]{36}/;
  const mutBefore = mutationWitnessBefore(envelopeId, workflowInstanceId);
  await awaitRenderComplete(page);
  const domBefore = await domStructuralSnapshot(page, offending);
  await applyInputsSettled(page, { formAnchor: 'signatureIntent', noValidate: true, textInputs: [{ selector: 'input[name=typedLegalName]', value: contractorLegalName }], checkboxes: ['signatureIntent'] });
  const exchange = await captureSubmitExchange(page, async () => {
    await page.evaluate(() => { document.querySelector('input[name=signatureIntent]').closest('form').requestSubmit(); });
  });
  shots.push(await shot(page, run, 'cf-n1-post-submit'));
  const domAfter = await domStructuralSnapshot(page, offending);
  const mutAfter = mutationWitnessBefore(envelopeId, workflowInstanceId);
  const urlAfter = page.url();
  const mutZero = mutationWitnessZero(mutBefore, mutAfter);
  const sv = composeSVector({ exchange, before: domBefore, after: domAfter, mutZero, urlAfter, ceremonyRoutePattern: routePattern });
  const pass = sv.s1 && sv.s2 && sv.s3 && sv.s4 && sv.s5;
  return evidenceRecord('CF-N1', { ...auditFields(ctx), envelopeId, workflowInstanceId, ceremonyUrl }, exchange, domBefore, domAfter, mutBefore, mutAfter, urlAfter, sv, pass, shots);
}

// CF-N2: short decline reason (G10 regression). Same S-vector on the decline surface;
// envelope must NOT transition to declined (S4 covers it via declineEventCount + envelopeStatus).
export async function probeCfN2(ctx) {
  await loadHarness();
  const { page, run, envelopeId, workflowInstanceId, ceremonyUrl } = ctx;
  const shots = [];
  const offending = 'textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]';
  const routePattern = /\/portal\/agreements\/sign\/[0-9a-f-]{36}/;
  const mutBefore = mutationWitnessBefore(envelopeId, workflowInstanceId);
  await awaitRenderComplete(page);
  const domBefore = await domStructuralSnapshot(page, offending);
  await applyDeclineReasonSettled(page, 'bad', true); // exact run-2 regression input, 3 chars, below documented minimum
  const exchange = await captureSubmitExchange(page, async () => {
    await page.evaluate(() => {
      const forms = [...document.querySelectorAll('form')];
      const f = forms.find((x) => x.querySelector('textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]'));
      f.requestSubmit();
    });
  });
  shots.push(await shot(page, run, 'cf-n2-post-submit'));
  const domAfter = await domStructuralSnapshot(page, offending);
  const mutAfter = mutationWitnessBefore(envelopeId, workflowInstanceId);
  const urlAfter = page.url();
  const mutZero = mutationWitnessZero(mutBefore, mutAfter);
  const sv = composeSVector({ exchange, before: domBefore, after: domAfter, mutZero, urlAfter, ceremonyRoutePattern: routePattern });
  const pass = sv.s1 && sv.s2 && sv.s3 && sv.s4 && sv.s5;
  return evidenceRecord('CF-N2', { ...auditFields(ctx), envelopeId, workflowInstanceId, ceremonyUrl }, exchange, domBefore, domAfter, mutBefore, mutAfter, urlAfter, sv, pass, shots);
}

// CF-P1: valid signing input — positive control. Pass requires transition to signed exactly once.
export async function probeCfP1(ctx) {
  await loadHarness();
  const { page, run, envelopeId, workflowInstanceId, contractorLegalName, ceremonyUrl } = ctx;
  const shots = [];
  const mutBefore = mutationWitnessBefore(envelopeId, workflowInstanceId);
  await applyInputsSettled(page, { formAnchor: 'signatureIntent', noValidate: null, textInputs: [{ selector: 'input[name=typedLegalName]', value: contractorLegalName }], checkboxes: ['signatureIntent', 'identityAssertion'] });
  const exchange = await captureSubmitExchange(page, async () => {
    await page.evaluate(() => { document.querySelector('input[name=signatureIntent]').closest('form').requestSubmit(); });
  });
  shots.push(await shot(page, run, 'cf-p1-post-submit'));
  const mutAfter = mutationWitnessBefore(envelopeId, workflowInstanceId);
  const contractorRow = mutAfter.recipientStatuses.find((r) => /contractor/.test(r));
  const signedTransition = contractorRow && /signed/.test(contractorRow)
    && mutAfter.signatureEventCount === mutBefore.signatureEventCount + 1;
  const rec = evidenceRecord('CF-P1', { ...auditFields(ctx), envelopeId, workflowInstanceId, ceremonyUrl }, exchange,
    await domStructuralSnapshot(page, 'input[name=signatureIntent]'),
    await domStructuralSnapshot(page, 'input[name=signatureIntent]'),
    mutBefore, mutAfter, page.url(),
    { s1: !exchange.any5xx, s2: true, s3: true, s4: true, s5: true, feedbackStructure: {} },
    !exchange.any5xx && !!signedTransition, shots);
  rec.positiveControl = { signedTransition: !!signedTransition, contractorRow };
  return rec;
}

// CF-P2: valid decline with adequate reason — positive control.
export async function probeCfP2(ctx) {
  await loadHarness();
  const { page, run, envelopeId, workflowInstanceId, ceremonyUrl } = ctx;
  const shots = [];
  const mutBefore = mutationWitnessBefore(envelopeId, workflowInstanceId);
  await applyDeclineReasonSettled(page, 'Synthetic UAT decline: document terms do not match the disclosed synthetic transaction.', false);
  const exchange = await captureSubmitExchange(page, async () => {
    await page.evaluate(() => {
      const forms = [...document.querySelectorAll('form')];
      const f = forms.find((x) => x.querySelector('textarea[name=declineReason], input[name=declineReason], textarea[name=reason], input[name=reason]'));
      if (f) f.requestSubmit();
    });
  });
  shots.push(await shot(page, run, 'cf-p2-post-submit'));
  const mutAfter = mutationWitnessBefore(envelopeId, workflowInstanceId);
  const declinedTransition = mutAfter.envelopeStatus === 'declined' && mutBefore.envelopeStatus !== 'declined';
  const rec = evidenceRecord('CF-P2', { ...auditFields(ctx), envelopeId, workflowInstanceId, ceremonyUrl }, exchange,
    await domStructuralSnapshot(page, null),
    await domStructuralSnapshot(page, null),
    mutBefore, mutAfter, page.url(),
    { s1: !exchange.any5xx, s2: true, s3: true, s4: true, s5: true, feedbackStructure: {} },
    !exchange.any5xx && declinedTransition, shots);
  rec.positiveControl = { declinedTransition, envelopeStatusAfter: mutAfter.envelopeStatus };
  return rec;
}


// ---------- management ceremony probes (CTO adjudication 88a1c52f — pre-batch gate) ----------
// Management-path mirrors of the contractor probes. The G08/G10 defect class was mechanism-
// repaired across BOTH surfaces (TAR-1 a7761e0c + TAR-2 28d3e866); verification scope must
// enumerate the same instance set the repair enumerates. Field names are identical by design
// (typedLegalName/signatureIntent/identityAssertion) — the differences are route, actor, and
// arrangement. Integration contract additions for management probes:
//   ctx.embeddedSigningSessionId — the live management embedded session (CF-N3/CF-P3)
//   ctx.signatureEnvelopeId — for the embedded-session-count witness (CF-N4)
//   arrangement for CF-N3/CF-P3: envelope countersign-pending — contractor recipient signed,
//     carrier recipient invited/begun, management embedded session live, browser authenticated
//     as the management signatory on /legal-workflows/sign/[sessionId]
//   arrangement for CF-N4: envelope countersign-pending with carrier recipient NOT yet begun,
//     browser authenticated as management on /legal-workflows/[workflowInstanceId]
//   ctx.managementLegalName — REQUIRED for CF-N3/CF-N4/CF-P3: the typed-name string consistent
//     with the arrangement's package-intent hash binding. Load-bearing semantics (qa editorial
//     review 2026-12-20): signature-service countersign hash-binds the typed legal name against
//     the package-intent evidence created at begin-countersign time (typed_name_sha256 equality,
//     signature-service.ts). The arrangement machinery types each actor's canonical legal name;
//     the management probes MUST receive the management signatory's name, NOT the contractor's.
//     Reusing ctx.contractorLegalName would false-negative CF-P3 by construction (arrangement
//     defect masquerading as product defect) — therefore NO silent fallback is provided: the
//     probes fail fast with an arrangement error if managementLegalName is absent.

function requireManagementLegalName(ctx, probeId) {
  const v = ctx.managementLegalName;
  if (typeof v !== 'string' || v.trim().length < 2) {
    throw new Error(probeId + ' ARRANGEMENT ERROR: ctx.managementLegalName absent or invalid — the typed legal name is hash-bound to the arrangement package-intent evidence and must be the management signatory legal name; refusing to measure with a false-negative-by-construction input');
  }
  return v;
}

const MANAGEMENT_SIGN_ROUTE = /\/legal-workflows\/sign\/[0-9a-f-]{36}/;
const MANAGEMENT_DETAIL_ROUTE = /\/legal-workflows\/[0-9a-f-]{36}/;

function managementWitnessBefore(envId, wfId) {
  const base = mutationWitnessBefore(envId, wfId);
  base.embeddedSessionCount = parseInt((sysq(`select count(*) from embedded_signing_sessions where signature_envelope_id='${envId}';`)[0] || '0').trim(), 10);
  // package-intent rows are the OTHER mutation begin-countersign performs (recordPackageIntent
  // precedes session creation) — a partial execution that recorded intent without a session
  // must be as visible to the witness as a completed one (enumeration discipline).
  base.packageIntentCount = parseInt((sysq(`select count(*) from signature_package_intent_records where workflow_instance_id='${wfId}';`)[0] || '0').trim(), 10);
  return base;
}
function managementWitnessZero(before, after) {
  return mutationWitnessZero(before, after)
    && before.embeddedSessionCount === after.embeddedSessionCount
    && before.packageIntentCount === after.packageIntentCount;
}

// CF-N3: management signing ceremony, omitted identityAssertion (TAR-1/G08-class regression,
// management actor). typedLegalName filled + signatureIntent checked, identityAssertion omitted.
export async function probeCfN3(ctx) {
  await loadHarness();
  const { page, run, envelopeId, workflowInstanceId, ceremonyUrl } = ctx;
  const managementLegalName = requireManagementLegalName(ctx, 'CF-N3');
  const shots = [];
  const offending = 'input[name=identityAssertion]';
  const mutBefore = managementWitnessBefore(envelopeId, workflowInstanceId);
  await awaitRenderComplete(page);
  const domBefore = await domStructuralSnapshot(page, offending);
  await applyInputsSettled(page, { formAnchor: 'signatureIntent', noValidate: true, textInputs: [{ selector: 'input[name=typedLegalName]', value: managementLegalName }], checkboxes: ['signatureIntent'] });
  const exchange = await captureSubmitExchange(page, async () => {
    await page.evaluate(() => { document.querySelector('input[name=signatureIntent]').closest('form').requestSubmit(); });
  });
  shots.push(await shot(page, run, 'cf-n3-post-submit'));
  const domAfter = await domStructuralSnapshot(page, offending);
  const mutAfter = managementWitnessBefore(envelopeId, workflowInstanceId);
  const urlAfter = page.url();
  const mutZero = managementWitnessZero(mutBefore, mutAfter);
  const sv = composeSVector({ exchange, before: domBefore, after: domAfter, mutZero, urlAfter, ceremonyRoutePattern: MANAGEMENT_SIGN_ROUTE });
  const pass = sv.s1 && sv.s2 && sv.s3 && sv.s4 && sv.s5;
  const rec = evidenceRecord('CF-N3', { ...auditFields(ctx), envelopeId, workflowInstanceId, ceremonyUrl, actor: 'management' }, exchange, domBefore, domAfter, mutBefore, mutAfter, urlAfter, sv, pass, shots);
  rec.mutationWitness.zeroMutation = mutZero;
  return rec;
}

// CF-N4: begin-management-countersign invalid input — packageIntent/identityAssertion omitted
// on the workflow detail page begin form (TAR-2 converted action beginManagementCountersign).
// Pass requires controlled feedback, zero mutation, NO embedded session created.
export async function probeCfN4(ctx) {
  await loadHarness();
  const { page, run, envelopeId, workflowInstanceId, ceremonyUrl } = ctx;
  const managementLegalName = requireManagementLegalName(ctx, 'CF-N4');
  const shots = [];
  const offending = 'input[name=packageIntent]';
  const mutBefore = managementWitnessBefore(envelopeId, workflowInstanceId);
  await awaitRenderComplete(page);
  const domBefore = await domStructuralSnapshot(page, offending);
  await applyInputsSettled(page, { formAnchor: 'packageIntent', noValidate: true, textInputs: [{ selector: 'input[name=typedLegalName]', value: managementLegalName }], checkboxes: [] });
  const exchange = await captureSubmitExchange(page, async () => {
    await page.evaluate(() => { document.querySelector('input[name=packageIntent]').closest('form').requestSubmit(); });
  });
  shots.push(await shot(page, run, 'cf-n4-post-submit'));
  const domAfter = await domStructuralSnapshot(page, offending);
  const mutAfter = managementWitnessBefore(envelopeId, workflowInstanceId);
  const urlAfter = page.url();
  const mutZero = managementWitnessZero(mutBefore, mutAfter);
  const sv = composeSVector({ exchange, before: domBefore, after: domAfter, mutZero, urlAfter, ceremonyRoutePattern: MANAGEMENT_DETAIL_ROUTE });
  const pass = sv.s1 && sv.s2 && sv.s3 && sv.s4 && sv.s5;
  const rec = evidenceRecord('CF-N4', { ...auditFields(ctx), envelopeId, workflowInstanceId, ceremonyUrl, actor: 'management' }, exchange, domBefore, domAfter, mutBefore, mutAfter, urlAfter, sv, pass, shots);
  rec.mutationWitness.zeroMutation = mutZero;
  return rec;
}

// CF-P3: management valid countersigning input — positive control. Pass requires the carrier
// recipient transition to signed exactly once and signatureEventCount +1.
export async function probeCfP3(ctx) {
  await loadHarness();
  const { page, run, envelopeId, workflowInstanceId, ceremonyUrl } = ctx;
  const managementLegalName = requireManagementLegalName(ctx, 'CF-P3');
  const shots = [];
  const mutBefore = managementWitnessBefore(envelopeId, workflowInstanceId);
  await applyInputsSettled(page, { formAnchor: 'signatureIntent', noValidate: null, textInputs: [{ selector: 'input[name=typedLegalName]', value: managementLegalName }], checkboxes: ['signatureIntent', 'identityAssertion'] });
  const exchange = await captureSubmitExchange(page, async () => {
    await page.evaluate(() => { document.querySelector('input[name=signatureIntent]').closest('form').requestSubmit(); });
  });
  shots.push(await shot(page, run, 'cf-p3-post-submit'));
  const mutAfter = managementWitnessBefore(envelopeId, workflowInstanceId);
  const carrierRow = mutAfter.recipientStatuses.find((r) => /carrier/.test(r));
  const signedTransition = carrierRow && /signed/.test(carrierRow)
    && mutAfter.signatureEventCount === mutBefore.signatureEventCount + 1;
  const rec = evidenceRecord('CF-P3', { ...auditFields(ctx), envelopeId, workflowInstanceId, ceremonyUrl, actor: 'management' }, exchange,
    await domStructuralSnapshot(page, 'input[name=signatureIntent]'),
    await domStructuralSnapshot(page, 'input[name=signatureIntent]'),
    mutBefore, mutAfter, page.url(),
    { s1: !exchange.any5xx, s2: true, s3: true, s4: true, s5: true, feedbackStructure: {} },
    !exchange.any5xx && !!signedTransition, shots);
  rec.positiveControl = { signedTransition: !!signedTransition, carrierRow };
  return rec;
}


// ---------- negative instrument controls (spec section 4.4) ----------
// NIC-1: mutation-injection — probe must FAIL when S4 witness detects an induced mutation.
// Executed in a disposable arrangement by the harness integrator: flip recipient status via SQL
// mid-exchange, then verify mutationWitnessZero returns false. This is the self-test entry point.
export function nicMutationInjectionSelfTest() {
  const before = { recipientStatuses: ['contractor|invited'], envelopeStatus: 'sent', signEventCount: 0, declineEventCount: 0 };
  const afterMutated = { recipientStatuses: ['contractor|signed'], envelopeStatus: 'sent', signEventCount: 0, declineEventCount: 0 };
  const afterClean = { recipientStatuses: ['contractor|invited'], envelopeStatus: 'sent', signEventCount: 0, declineEventCount: 0 };
  return {
    detectsMutation: mutationWitnessZero(before, afterMutated) === false,
    passesClean: mutationWitnessZero(before, afterClean) === true,
    pass: mutationWitnessZero(before, afterMutated) === false && mutationWitnessZero(before, afterClean) === true,
  };
}

// NIC-2: crash-simulation — composeSVector must report UNCONTROLLED (pass=false) when the
// exchange carries a 5xx and the ceremony form is absent. Pure instrument self-test.
export function nicCrashSimulationSelfTest() {
  const sv = composeSVector({
    exchange: { any5xx: true, submitStatus: 500 },
    before: { alertRegionCount: 0, alertRegionContentLength: 0 },
    after: { ceremonyInputPresent: false, formCount: 0, offendingField: { present: false }, alertRegionCount: 0, alertRegionContentLength: 0 },
    mutZero: true,
    urlAfter: 'http://127.0.0.1:3110/error',
    ceremonyRoutePattern: /\/portal\/agreements\/sign\/[0-9a-f-]{36}/,
  });
  const pass = sv.s1 && sv.s2 && sv.s3 && sv.s4 && sv.s5;
  return { s1False: sv.s1 === false, s2False: sv.s2 === false, passFalse: pass === false, pass: sv.s1 === false && sv.s2 === false && pass === false };
}

// NIC-3: ambient-feedback discrimination — the tightened arm (d) must pass on a true delta
// (feedback appears during the exchange) and FAIL on ambient presence (visible before AND after,
// no aria arms). Added with the arman fast-follow tightening; guards the discrimination itself.
export function nicAmbientDiscriminationSelfTest() {
  const mk = (beforeFb, afterFb) => composeSVector({
    exchange: { any5xx: false, submitStatus: 200 },
    before: { alertRegionCount: 0, alertRegionContentLength: 0, offendingField: { present: true, ariaInvalid: null, ariaDescribedbyResolves: false, adjacentFeedbackVisible: beforeFb } },
    after: { ceremonyInputPresent: true, formCount: 1, alertRegionCount: 0, alertRegionContentLength: 0, offendingField: { present: true, ariaInvalid: null, ariaDescribedbyResolves: false, adjacentFeedbackVisible: afterFb } },
    mutZero: true,
    urlAfter: 'http://127.0.0.1:3110/portal/agreements/sign/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    ceremonyRoutePattern: /\/portal\/agreements\/sign\/[0-9a-f-]{36}/,
  });
  const delta = mk(false, true);   // feedback appears during exchange -> s3 must hold
  const ambient = mk(true, true);  // ambient presence both sides -> s3 must NOT hold
  return {
    deltaPassesS3: delta.s3 === true,
    ambientFailsS3: ambient.s3 === false,
    pass: delta.s3 === true && ambient.s3 === false,
  };
}

// self-test runner: harness integrator invokes with `--selftest` before any live probing.
if (process.argv.includes('--selftest')) {
  const n1 = nicMutationInjectionSelfTest();
  const n2 = nicCrashSimulationSelfTest();
  const n3 = nicAmbientDiscriminationSelfTest();
  const green = n1.pass && n2.pass && n3.pass;
  console.log(JSON.stringify({ nic1: n1, nic2: n2, nic3: n3, instrumentSelfTestPass: green }));
  if (!green) { console.error('INSTRUMENT SELF-TEST FAILURE — probes do not constrain; never run live'); process.exit(2); }
  console.log('instrument self-test green — probes verified non-vacuous');
}
