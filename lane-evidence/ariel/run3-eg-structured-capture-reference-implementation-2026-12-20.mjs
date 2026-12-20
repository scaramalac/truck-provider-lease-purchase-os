// run3-eg-structured-capture-reference-implementation — ariel Track B.1 ownership artifact
// Reference implementation for R1 (EG structured-state capture) + R3 (capture-timing
// render-completion gating), implementing run3-instrument-repair-spec-keyword-classifiers
// + amendment 1 exactly. Integration ownership: atlas harness surface
// (lane-evidence/atlas/uat-execution/harness/exec-eg-all-v2.mjs probe loop ~L43-62).
// ariel publishes implementation; ariel/alva cross-review per commission independence
// discipline. ZERO keyword measurement anywhere in this module.

// ---- R3: render-completion gating ------------------------------------------------
// Replaces the fixed 800ms timeout that captured G00's skeleton. Render completion is
// a STRUCTURAL condition: the skeleton/loading container is gone AND operational
// content exists, or a terminal error render stabilizes. Bounded — never infinite wait.
export async function awaitRenderComplete(page, { timeoutMs = 15000 } = {}) {
  const deadline = Date.now() + timeoutMs;
  // network-quiet first: domcontentloaded already guaranteed by goto; wait for the
  // application data-fetch cascade to settle. networkidle is a load-shape signal,
  // not a text signal — admissible structural transport.
  try { await page.waitForLoadState('networkidle', { timeout: Math.min(8000, timeoutMs) }); } catch { /* settle-timeout is data, not failure */ }
  // structural stabilization: node-count must remain unchanged across a MINIMUM
  // DURATION, never merely consecutive samples (self-falsification ARC-1: three 250ms
  // samples of a transiently-stable skeleton composition read as terminal render —
  // the exact G00 capture-timing class this gate exists to prevent). Stability is
  // sustained-uninterrupted-duration >= STABLE_MS; any count change resets the window.
  // BOUNDEDNESS HONESTLY STATED: heuristic only — a skeleton persisting longer than
  // STABLE_MS with zero network activity is composition-indistinguishable from terminal
  // render. The networkidle-first ordering is load-bearing: skeletons exist because
  // data is in flight, and the load-state gate preceding this loop is what actually
  // sequences past them in the common case.
  const STABLE_MS = 1500;
  let lastCount = -1, stableSince = 0;
  while (Date.now() < deadline) {
    const count = await page.evaluate(() => document.querySelectorAll('body *').length).catch(() => -1);
    const now = Date.now();
    if (count === lastCount && count > 0) {
      if (stableSince && now - stableSince >= STABLE_MS) return { renderComplete: true, terminalNodeCount: count, stabilized: true };
    } else {
      stableSince = count > 0 ? now : 0;
    }
    lastCount = count;
    await page.waitForTimeout(250);
  }
  return { renderComplete: false, terminalNodeCount: lastCount, stabilized: false }; // honest negative: measurement proceeded ungated, recorded
}

// ---- R1: structured-state capture -------------------------------------------------
// One call per surface, replacing the keyword-regex probe object wholesale.
// Every field is structural: counts, booleans of node existence, network-layer facts,
// semantic-attribute presence. No string content of any kind enters evaluation fields.
export async function captureSurfaceState(page, surfaceUrl) {
  const out = { surface: surfaceUrl };
  let response = null;
  try {
    response = await page.goto(surfaceUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
  } catch (e) {
    out.navigationError = String(e).slice(0, 200); // transport-level failure fact, machine-typed
    out.httpStatus = null; out.finalUrl = null;
    return out;
  }
  // K1 network semantics — the exact response status of the document navigation
  out.httpStatus = response ? response.status() : null;
  out.finalUrl = page.url();

  // R3 gating BEFORE any measurement
  out.render = await awaitRenderComplete(page);

  // K2/K3 DOM node-structure state — single evaluate for atomicity
  const dom = await page.evaluate(() => {
    const q = (sel) => document.querySelectorAll(sel).length;
    const navExact = !!document.querySelector('nav[aria-label="Primary navigation"]');
    const main = document.querySelector('main') || document.body;
    const controls = main ? main.querySelectorAll('button, a[href], input, select, textarea, [role="button"]').length : 0;
    const forms = document.querySelectorAll('form').length;
    const tables = document.querySelectorAll('table').length;
    const dataRows = document.querySelectorAll('table tbody tr, [role="row"]').length;
    // raw count retained per amendment A1.2 as inert capture — MUST NOT enter evaluation
    const alertNodes = document.querySelectorAll('[role="alert"], [aria-live]').length;
    // error-render structural signature: zero forms + zero operational controls +
    // near-zero interactive content in a shell-less or shell-retained document.
    return { navExact, controls, forms, tables, dataRows, alertNodes,
             bodyNodeCount: document.querySelectorAll('body *').length };
  }).catch(() => null);
  if (!dom) { out.domCaptureError = true; return out; }

  out.appShellPresent = dom.navExact;                    // amendment A1.1 exact selector
  out.operationalControlCount = dom.controls;            // interactive operational capacity
  out.formCount = dom.forms;
  out.tableCount = dom.tables;
  out.dataRowCount = dom.dataRows;
  out.alertNodeCountInert = dom.alertNodes;              // inert — never evaluated (A1.2)
  out.terminalNodeCount = dom.bodyNodeCount;

  // Structural error-render discrimination: an error document is compositionally
  // empty of operational surface — no forms, no/few controls, low node count —
  // regardless of shell retention (A1.4: shell presence is corroborating only).
  out.errorRenderStructured =
    dom.forms === 0 && dom.controls <= 2 && dom.dataRows === 0 && dom.bodyNodeCount < 120;

  // Access-semantics evaluation — the canon-decision-dependent layer.
  // EMITTED AS STRUCTURE ONLY: the classification of what these structures MEAN for
  // access state belongs to the per-gate canon semantics adjudicated in v4 design,
  // never to hardcoded keywords. Consumers receive the full structure vector.
  return out;
}

// ---- integration shape for the EG probe loop --------------------------------------
// Replaces surfaceCache construction at exec-eg-all-v2.mjs L43-62:
//
//   for (const surface of allSurfaces) {
//     surfaceCache[surface] = await captureSurfaceState(page, `${BASE}${surface}`);
//     await shot(page, run, `eg-probe${surface.replace(/\//g, '_')}`); // capture AFTER render-gating inside captureSurfaceState — ordering note: screenshot belongs post-gate; integrate as below
//   }
//
// ORDERING CORRECTION vs pre-repair construction: the screenshot must be captured
// AFTER render-completion gating (pre-repair shot at +800ms captured G00's skeleton —
// the visual evidence recorded a measurement artifact as if it were product state).
// Recommended integration: perform goto inside captureSurfaceState, then shot(),
// since captureSurfaceState leaves the page at terminal render.
//
// Consumption contract change: probes previously read hasBlockedOrUnavailable /
// hasSyntheticLanguage booleans. Replacement consumers receive the structure vector;
// per-gate access semantics are asserted in emit-script-evidence.mjs transform layer
// against canon-adjudicated structural expectations (v4 pairing), never in the driver.
// `hasSyntheticLanguage` is NOT replaced by a synonym regex — synthetic-fixture
// identification, where genuinely needed, moves to structural fixture markers
// (data-testid or canon-enumerated fixture ids), flagged here as integration work
// item IW-1 for atlas pairing; where it was diagnostic-only it is dropped.

// ---- verification controls (mirror-execution duty, pre-registered shapes) -----------
// C1 skeleton fixture: composition-unstable page → render.stabilized=false OR
//    terminalNodeCount small at first sample then growth — gate waits; measurement
//    never taken at skeleton composition.
// C2 fully-rendered operational surface: appShellPresent=true, operationalControlCount
//    high, errorRenderStructured=false.
// C3 error-rendered page (both shell-retained and shell-absent variants):
//    errorRenderStructured=true via composition, never via text.
// C4 network-failure transport: navigationError present, httpStatus null — honest
//    typed transport failure, distinct from every render class.
// C5 5xx response: httpStatus 5xx class machine-visible at network layer — the qa
//    probe spec S1 semantics, same measurement layer.
export const __controls = ['C1-skeleton', 'C2-operational', 'C3-error-render', 'C4-transport-failure', 'C5-5xx-network'];
