import crypto from 'node:crypto';

export function scanValidationState(ref, context) {
  const {
    readFileAt,
    listFilesAt,
    positive,
    upsertFinding,
    firstLineEvidence,
    lines,
    git,
    commitTimeSeconds,
    lastCommitTimeSeconds,
    gitGrepAt
  } = context;
  const plutoReview = readFileAt(ref, 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md') || '';
  const v4Failed = plutoReview.includes('Verdict: FAIL for the exact v4 patch artifact');
  const v5Failed = plutoReview.includes('Verdict: FAIL for the exact v5 patch artifact');
  const v6Failed = plutoReview.includes('Verdict: FAIL for the exact v6 patch artifact');
  const v7Failed = plutoReview.includes('Verdict: FAIL for the exact v7 patch artifact');
  const v8Failed = plutoReview.includes('Scanner v8 review') && plutoReview.includes('Verdict: FAIL for this exact patch artifact');
  const v8Proposal = readFileAt(ref, 'lane-evidence/noe/product-evidence-boundary-scanner-hardening-v8-proposal-2026-12-17.md') || '';
  const v8CurrentHash = (v8Proposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1] || null;
  const v8InitialFailedHash = '8bd06919c9725e514907d5f39e6b0858298c1aa35a2f00d14426521b5adeff3d';
  const v8CorrectedFailed = Boolean(v8CurrentHash && plutoReview.includes(`artifact \`${v8CurrentHash}\``) && plutoReview.includes('Scanner-evasion verdict: FAIL'));
  const v8RebasedPendingReview = Boolean(v8Failed && v8CurrentHash && v8CurrentHash !== v8InitialFailedHash && !v8CorrectedFailed);
  const scannerProposalFiles = listFilesAt(ref, 'lane-evidence/noe')
    .map((file) => ({ file, version: (file.match(/product-evidence-boundary-scanner-hardening-v(\d+)-proposal-/) || [])[1] }))
    .filter((row) => row.version)
    .sort((a, b) => Number(a.version) - Number(b.version));
  const latestScannerProposalFile = scannerProposalFiles.at(-1)?.file || null;
  const latestScannerProposal = latestScannerProposalFile ? (readFileAt(ref, latestScannerProposalFile) || '') : '';
  const latestScannerVersion = latestScannerProposalFile ? `v${scannerProposalFiles.at(-1).version}` : null;
  const latestScannerHash = (latestScannerProposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1] || null;
  const latestReviewedFail = Boolean(latestScannerVersion && latestScannerHash && plutoReview.includes(latestScannerHash) && new RegExp(`${latestScannerVersion}[\\s\\S]{0,900}verdict:\\s*FAIL`, 'i').test(plutoReview));
  const latestReviewedPass = Boolean(latestScannerVersion && latestScannerHash && plutoReview.includes(latestScannerHash) && new RegExp(`${latestScannerVersion}[\\s\\S]{0,900}verdict:\\s*PASS`, 'i').test(plutoReview));
  const latestPendingReview = Boolean(latestScannerHash && !plutoReview.includes(latestScannerHash));
  const scannerVersion = latestScannerVersion || (v8Failed ? 'v8' : v7Failed ? 'v7' : v6Failed ? 'v6' : 'v5');
  const latestFailureClasses = latestScannerVersion === 'v27' && latestReviewedFail
    ? ['v27 closes the exact v26 process.chdir positive control and implements a namespace-member whitelist, but that whitelist is namespace-member-shaped rather than effect/domain-shaped', 'approved fs mutation methods such as writeFileSync can overwrite a canon-contained certification input before a later grammar-clean literal readFileSync of the same path', 'Pluto reproduced the overwrite-then-read probe with zero additional findings; future correction must distinguish read-only validation/provenance members from mutating arrangement/output filesystem members and bind writes to exact reviewed temporary/output domains', 'v27 is excluded from the primary batch and also failed fast-follow inclusion; any v28 must add the exact overwrite-then-read positive control rather than broadening member enumeration']
    : latestScannerVersion === 'v26' && latestReviewedFail
    ? ['v26 closes the exact v25 __defineGetter__ accessor-mutation positive control, but does not implement the required approved-member whitelist boundary', 'plain direct process.chdir(\'/tmp\') remains syntactically trusted and redirects later process.cwd()/path.resolve evidence-input construction outside the canon-contained validation root with zero additional findings', 'the failure needs no copying, aliasing, reflection, namespace mutation, or cross-file helper: direct static member access is incorrectly treated as trustworthy by default', 'terminal-ruling consequence is scanner off-branch fast-follow rather than another in-batch iteration, but management canon makes decoupled assembly conditional on Pluto primary plus Viktor independent assurance analysis']
    : latestScannerVersion === 'v24' && latestReviewedFail
    ? ['v24 improves constructor containment, reflective acquisition closure, whole-file mutation findings, and first-party graph propagation, but constructor primitives are still contained only in validation/test surfaces', 'a non-validation helper can copy process.getBuiltinModule to an ordinary alias, invoke it to reacquire the same mutable node:path object, mutate resolve, and export that mutation operation', 'a validation/test file importing that helper then uses a locally clean node:path binding while the shared runtime object has already been corrupted; Pluto reproduced zero additional scanner findings', 'the cross-file contamination collector does not propagate constructor-primitive provenance through aliases/containers and does not taint constructor invocation results as critical namespace objects', 'Pluto requires v25 global constructor-provenance closure: constructor primitives are contamination in every scanned first-party source file, constructor results are critical namespace provenance, and module-graph propagation must fail closed']
    : latestScannerVersion === 'v23' && latestReviewedFail
    ? ['capability-constructor primitives can be copied through arrays/objects/helpers and then reacquire the same mutable builtin namespace with zero findings', 'the array-copied process.getBuiltinModule probe mutates node:path.resolve without scanner detection', 'node:vm dynamic execution remains a zero-finding mutation channel', 'data:-URL dynamic import remains a zero-finding builtin reacquisition/mutation channel', 'cross-file helper mutation remains zero-finding because v23 enforces capability containment only in validation/test input surfaces; a repo helper outside those surfaces can corrupt the shared builtin namespace before a clean-looking validation surface consumes it', 'CTO v24 doctrine requires prohibition-by-class: every builtin-namespace-yielding primitive may occur only as the direct object expression of a static member access consumed within the same constraint; copying/destructuring/rebinding/passing/spreading/embedding/returning or unclassifiable occurrences fail closed; mutation-capable repo-module imports must propagate invalidation or fail closed']
    : latestScannerVersion === 'v22' && latestReviewedFail
    ? ['namespace-valued named exports escape capability identity: import { posix } from node:path acquires the same object as trusted path on POSIX', 'mutating posix.resolve corrupts path.resolve while posix is treated as an ordinary non-critical binding', 'required correction is narrow v23 namespace-valued export identity: posix/win32 from node:path and promises from node:fs must be critical capability bindings unified with root provenance across static import/require/destructuring forms']
    : latestScannerVersion === 'v21' && latestReviewedFail
    ? ['path.posix is object-identical to path on POSIX, so mutation through path.posix.resolve corrupts the verified root namespace', 'recursive namespace-valued member containment is incomplete in assignment-target positions: depth-two chains such as path.posix.resolve do not invalidate path', 'required correction is narrow recursive-capability mutation invalidation for path.posix/path.win32/fs.promises/global self-alias chains while preserving the narrow process.env arrangement exception']
    : latestScannerVersion === 'v20' && latestReviewedFail
    ? ['verified namespace capability objects can be copied to aliases and mutated through Object.assign or direct member assignment', 'verified namespaces can be passed as function parameters and mutated through those parameters', 'verified namespaces can be embedded in arrays/object graphs and mutated through graph aliases', 'required correction is capability containment: critical namespace objects may appear only as direct objects of approved member access; all copying/destructuring/spreading/embedding/passing/returning/mutation fails closed']
    : latestScannerVersion === 'v19' && latestReviewedFail
      ? ['object-destructuring assignment can mutate a verified module namespace without invalidating provenance', 'for-in/for-of assignment targets can mutate a verified module namespace', 'dynamic-code construction can corrupt verified module bindings even when not directly consumed as evidence input']
      : latestScannerVersion === 'v18' && latestReviewedFail
        ? ['local shadowing of approved path transforms accepted as canon-contained', 'lookalike path/os/fs/process objects satisfy module-identity-dependent grammar', 'module-contained __dirname exception can be invoked through unverified lookalike objects', 'fake mkdtemp/path.join(os.tmpdir()) chains can mimic unique arrangement roots']
        : latestScannerVersion === 'v16' && latestReviewedFail
          ? ['relative canon escape accepted as literal evidence input', 'approved runtime root can escape canon through parent traversal', 'fixed shared mutable /tmp input indistinguishable from unique arrangement temporaries']
          : null;
  const v5Proposal = readFileAt(ref, 'lane-evidence/noe/product-evidence-boundary-scanner-hardening-v5-proposal-2026-12-17.md') || '';
  const scannerV21DesignRuling = readFileAt(ref, 'lane-evidence/cto/scanner-v21-capability-containment-ratification-2026-12-17.md') || '';
  const scannerV21DesignRatified = latestScannerVersion === 'v21' && scannerV21DesignRuling.includes('Ratified') && scannerV21DesignRuling.includes('capability containment');
  const scannerV24Directive = readFileAt(ref, 'lane-evidence/cto/scanner-v24-prohibition-by-class-directive-2026-12-17.md') || '';
  const scannerV24ProhibitionByClassDirected = scannerV24Directive.includes('prohibition-by-class') && scannerV24Directive.includes('ANY other occurrence') && scannerV24Directive.includes('fails closed');
  const scannerV24ScopeClarification = readFileAt(ref, 'lane-evidence/cto/scanner-v24-scope-clarification-2026-12-17.md') || '';
  const scannerV26TerminalRuling = readFileAt(ref, 'lane-evidence/cto/scanner-v26-terminal-iteration-ruling-2026-12-17.md') || '';
  const managementDirective = readFileAt(ref, 'lane-evidence/cto/management-directive-2026-12-17-canon.md') || '';
  const scannerPrimaryAssurance = readFileAt(ref, 'lane-evidence/pluto/scanner-decoupling-primary-assurance-2026-12-17.md') || '';
  const scannerViktorCorroboration = readFileAt(ref, 'lane-evidence/viktor/scanner-assurance/DECOUPLING-CORROBORATION.md') || '';
  const pinClaimRestrictionsDraft = readFileAt(ref, 'lane-evidence/noe/pin-claim-restrictions-draft-2026-12-17.md') || '';
  const pinClaimRestrictionsDraftV3 = readFileAt(ref, 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md') || '';
  const pinClaimRestrictionsDraftV4 = readFileAt(ref, 'lane-evidence/noe/pin-claim-restrictions-draft-v4-2026-12-18.md') || '';
  const ratifiedPinRecord = readFileAt(ref, 'lane-evidence/ariel/trigger5-pin-verification-4d5fb191/pin-record.md') || '';
  const pinRatificationRuling = readFileAt(ref, 'lane-evidence/cto/pin-ratification-and-authority-designation-2026-12-18.md') || '';
  const pinRestrictionsV3PlutoVerification = readFileAt(ref, 'lane-evidence/pluto/pin-restrictions-draft-v3-verification-2026-12-18.md') || '';
  const pinRestrictionsV3SecurityCheck = readFileAt(ref, 'lane-evidence/security-reviewer/pin-restrictions-v3-antidilution-check-2026-12-18.md') || '';
  const pinRestrictionsV3StrongBasis = pinClaimRestrictionsDraftV3.includes('de0028bf') || pinRestrictionsV3PlutoVerification.includes('de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0');
  const pinRestrictionsV3Verified = pinRestrictionsV3PlutoVerification.includes('Verdict: PASS') && pinRestrictionsV3SecurityCheck.includes('strictly stronger than v1');
  const scannerAssuranceGateSatisfied = scannerPrimaryAssurance.includes('CONDITIONAL PASS for scanner decoupling') && scannerViktorCorroboration.includes('VERDICT: CORROBORATE') && scannerViktorCorroboration.includes('CONDITIONAL PASS stands');
  const scannerWindowsEntrypointVacuous = scannerViktorCorroboration.includes('Windows entrypoint vacuity') && scannerViktorCorroboration.includes('silent exit 0') && scannerViktorCorroboration.includes('fileURLToPath');
  const scannerV25Failed = /Scanner v25 review[\s\S]{0,220}Verdict:\s*FAIL/i.test(plutoReview);
  const scannerV24CorpusWideClarified = scannerV24ScopeClarification.includes('every file in the scanned corpus') && scannerV24ScopeClarification.includes('constructor-result tainting');
  const scannerV26TerminalDirected = scannerV26TerminalRuling.includes('v26 gets exactly one iteration') && scannerV26TerminalRuling.includes('batch-decoupling trigger');
  const decouplingAssurancePrecondition = managementDirective.includes('Decoupling assurance precondition') && managementDirective.includes('pluto (primary) and viktor (independent corroboration)') && managementDirective.includes('never represent an unresolved security capability as fully certified');
  if (scannerV24ProhibitionByClassDirected) positive('validation-scanner-v24-prohibition-by-class-directed', 'CTO ended scanner form enumeration and directed v24 as prohibition-by-class: builtin-namespace-yielding primitives may occur only as constrained direct member-access objects, and every copy/rebind/container/argument/dynamic-code/unclassifiable occurrence fails closed', {
    ruling: 'lane-evidence/cto/scanner-v24-prohibition-by-class-directive-2026-12-17.md',
    convergenceTest: 'Pluto can no longer construct a zero-finding mutation probe; absence of further FAILs alone is insufficient',
    consequenceForV23: 'v23 is superseded/do-not-batch even though it closed the v22 named-export class in focused tests'
  });
  if (scannerV24CorpusWideClarified) positive('validation-scanner-v24-corpus-wide-scope-clarified', 'CTO clarified that constructor-prohibition invalidation is corpus-wide while detection remains file-local: any invalidating constructor-primitive occurrence anywhere in the scanned corpus fails the certification surface closed', {
    ruling: 'lane-evidence/cto/scanner-v24-scope-clarification-2026-12-17.md',
    consequence: 'no whole-program analysis is required for soundness; unclassifiable constructor use fails closed in the file where it occurs'
  });
  if (scannerV26TerminalDirected) positive('validation-scanner-v26-terminal-iteration-ruled', decouplingAssurancePrecondition ? 'CTO/management established a terminal v26 approved-member-boundary iteration; decoupling is pre-authorized only after published Pluto primary plus Viktor independent assurance analysis establishes scope impact, compensating controls, restricted claims, and fast-follow integration safety' : 'CTO pre-authorized a terminal v26 approved-member-boundary iteration and automatic scanner/batch decoupling if v26 fails for any reason', {
    ruling: 'lane-evidence/cto/scanner-v26-terminal-iteration-ruling-2026-12-17.md',
    managementAmendment: decouplingAssurancePrecondition ? 'lane-evidence/cto/management-directive-2026-12-17-canon.md supersedes the unconditional decoupling trigger with a hash-bound independent assurance precondition' : null,
    terminalConstruction: 'whitelist approved non-mutating member boundary rather than mutation-form blacklist enumeration',
    decouplingPreauthorization: decouplingAssurancePrecondition ? 'conditional: never represent unresolved scanner security capability as fully certified; affected certification remains blocked if mandatory requirements lack independently verified compensating control' : 'if v26 fails, batch assembly proceeds with double-PASSed items while scanner continues off-branch as fast-follow second batch'
  });
  if (scannerV25Failed && latestScannerVersion === 'v26') positive('validation-scanner-v25-target-closure-progress', 'v25 closed Pluto\'s exact v24 cross-file constructor-alias probe, then failed on a different mutation-method family; v26 is now the terminal approved-member-boundary candidate rather than another shape patch', {
    review: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md',
    v25Progress: 'exact cross-file constructor-alias probe produced expected corpus-wide constructor/import contamination findings',
    v25Residual: 'plain JavaScript path.__defineGetter__(\'resolve\', () => evil) remained zero-finding'
  });
  if (scannerV21DesignRatified) positive('validation-scanner-v21-capability-containment-ratified', 'CTO ratified the v21 capability-containment design as a sound over-approximation stronger than taint-by-construction; exact artifact still requires adversarial independent review', {
    ruling: 'lane-evidence/cto/scanner-v21-capability-containment-ratification-2026-12-17.md',
    patchSha256: latestScannerHash,
    design: 'critical module/process/global namespaces may occur only as direct objects of static member accesses; copying/rebinding/embedding/argument-passage invalidates provenance file-wide'
  });
  if (scannerAssuranceGateSatisfied) positive('validation-scanner-decoupling-assurance-gate-satisfied', 'Pluto primary scanner-decoupling assurance and Viktor independent corroboration are both published; the management-canon assurance precondition for decoupled assembly is satisfied, subject to exact pin restrictions and non-scanner gates', {
    primaryAssurance: 'lane-evidence/pluto/scanner-decoupling-primary-assurance-2026-12-17.md',
    corroboration: 'lane-evidence/viktor/scanner-assurance/DECOUPLING-CORROBORATION.md',
    corroboratedFacts: ['surface-separation probe is scanner-independent', 'scanner is validation tooling rather than runtime enforcement', 'decoupling regresses nothing in the in-tree v2 scanner', 'collector/pack-validator/evaluator/manifest/executor chain is independently hash-bound'],
    bindingBoundary: 'not batch assembly or landing authorization; final pin record must carry the restricted/deferred scanner claims verbatim or stricter'
  });
  if (scannerWindowsEntrypointVacuous) upsertFinding({
    id: 'AW-VALIDATION-SCANNER-WINDOWS-ENTRYPOINT-VACUITY',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-fast-follow',
    title: 'Viktor reproduced Windows scanner entrypoint vacuity: local scanner CLI can silently exit 0 without running main',
    owner: 'scanner fast-follow implementer / validation-evidence reviewers', refs: { integration: ref },
    evidence: {
      corroboration: 'lane-evidence/viktor/scanner-assurance/DECOUPLING-CORROBORATION.md',
      rootCause: 'scripts/evidence-dependency-scan.ts entrypoint guard resolves new URL(import.meta.url).pathname directly; on Windows this can produce a malformed drive-letter path, making the guard false',
      impact: 'Windows-local scanner green is vacuous non-evidence: no output, no findings, silent exit 0; Ubuntu CI execution remains real',
      requiredRepair: 'use fileURLToPath(import.meta.url), add a non-empty-output control, and cite only platform-valid scanner executions until repaired'
    },
    recommendedAction: 'Carry this restriction into pin/fast-follow evidence. Do not cite Windows-local scanner CLI green as validation evidence; repair the entrypoint and add a positive non-empty JSON output control in fast-follow.'
  });
  if (pinRestrictionsV3Verified) positive('batch-pin-restrictions-v3-verified-drafting-basis', 'pin-restrictions draft v3 closes Pluto P-1..P-5 as a drafting basis and Security anti-dilution confirms it is strictly stronger than v1: scanner, GM-R3 auditor, synthetic-estate atomicity/validator identity, composition gates, and V5 oracle restrictions are explicit', {
    draft: 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md',
    sha256: 'de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0',
    plutoVerification: 'lane-evidence/pluto/pin-restrictions-draft-v3-verification-2026-12-18.md',
    securityAntiDilution: 'lane-evidence/security-reviewer/pin-restrictions-v3-antidilution-check-2026-12-18.md',
    caveat: 'still a drafting aid, not the operative pin record; status lines require pin-time reconciliation after final gates close'
  });
  const ratifiedPinRestrictionsCarried = ratifiedPinRecord.includes('Pin-cut restriction inventory') && ratifiedPinRecord.includes('product-evidence-dependency-scan') && ratifiedPinRecord.includes('legal-template carrier-fact substitution is production-activation-blocking fast-follow') && ratifiedPinRecord.includes('Full-estate validator inspection and negative-canary execution are deferred') && ratifiedPinRecord.includes('autocrlf=input enforcement verified in the execution record') && pinRatificationRuling.includes('restriction inventory is carried verbatim');
  if (ratifiedPinRestrictionsCarried) positive('batch-pin-restrictions-carried-into-ratified-pin', 'the ratified pin record carries the pin-mandatory scanner, GM-R3, OBS-1, validator-v4, CRLF/Windows provenance, op14-exclusion, and non-goal restrictions verbatim; CTO explicitly ratified the restriction-inventory gate as satisfied', {
    pinRecord: 'lane-evidence/ariel/trigger5-pin-verification-4d5fb191/pin-record.md',
    ratification: 'lane-evidence/cto/pin-ratification-and-authority-designation-2026-12-18.md',
    boundary: 'pin selection/ratification only; post-pin events can require additive restriction addenda and binding execution remains non-certifying while validator FAIL is open'
  });
  const pinRestrictionsV4PostRatificationCurrent = pinClaimRestrictionsDraftV4.includes('Supersedes v3') && pinClaimRestrictionsDraftV4.includes('GM-R3 construction class permanently closed') && pinClaimRestrictionsDraftV4.includes('Binding run 1 completed end-to-end with honest validator FAIL') && pinClaimRestrictionsDraftV4.includes('CRLF provenance restriction') && pinClaimRestrictionsDraftV4.includes('Not a pin record');
  if (pinRestrictionsV4PostRatificationCurrent) positive('batch-pin-restrictions-v4-post-ratification-draft-consolidated', 'Noe v4 consolidates post-ratification restrictions: permanent GM-R3 construction-class closure, op14 exclusion, CRLF witness requirement, binding-run honest-FAIL status, harness-pinning rerun prerequisite, and CIG-004 negative-evidence boundary', {
    draft: 'lane-evidence/noe/pin-claim-restrictions-draft-v4-2026-12-18.md',
    boundary: 'evidence-only drafting aid, not a pin record/certification addendum; no independent anti-dilution review yet'
  });
  const postRatificationRestrictionAddendumFiles = listFilesAt(ref, 'lane-evidence').filter((file) => {
    if (file === 'lane-evidence/noe/pin-claim-restrictions-draft-v4-2026-12-18.md' || file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    if (!(file.startsWith('lane-evidence/cto/') || file.startsWith('lane-evidence/ariel/'))) return false;
    const text = readFileAt(ref, file) || '';
    return /GM-R3 construction class permanently closed|permanent GM-R3/i.test(text) && /Binding run 1|binding run `2b470085`|2b470085/i.test(text) && /pin record|certification record|restriction addendum/i.test(text) && /authoritative|carried|ratif|addendum/i.test(text);
  });
  if (pinRestrictionsV4PostRatificationCurrent && !postRatificationRestrictionAddendumFiles.length) upsertFinding({
    id: 'AW-BATCH-PIN-POST-RATIFICATION-RESTRICTION-ADDENDUM-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-pin-gap',
    title: 'post-ratification permanent/binding-run restrictions are consolidated only in Noe draft v4; no authoritative certification-record addendum carries them yet',
    owner: 'CTO/pin owner / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      draft: 'lane-evidence/noe/pin-claim-restrictions-draft-v4-2026-12-18.md',
      originalPinRecord: 'lane-evidence/ariel/trigger5-pin-verification-4d5fb191/pin-record.md',
      missingAsAuthoritativeAddendum: ['permanent GM-R3 construction-class closure and exact-tree compensating-control boundary', 'binding run 1 honest FAIL/non-certification status', 'harness pinning plus autocrlf machine-witness rerun prerequisites', 'canonical-name reuse prohibition and fresh identity doctrine', 'CIG-004 permanent negative-evidence boundary'],
      boundary: 'CTO may tighten but not loosen; this is additive certification-record hygiene, not a reason to rewrite the original pin selection artifact'
    },
    recommendedAction: 'Publish an authoritative additive pin/certification-record addendum carrying the post-ratification restrictions verbatim or stricter, or explicitly rule why the existing CTO rulings plus original pin record are already sufficient. Do not treat Noe draft v4 itself as the pin record.'
  });
  if (!ratifiedPinRestrictionsCarried && scannerAssuranceGateSatisfied && (pinRestrictionsV3Verified || pinClaimRestrictionsDraft.includes('Status: evidence-only drafting aid'))) upsertFinding({
    id: 'AW-BATCH-PIN-CLAIM-RESTRICTIONS-DRAFT-ONLY',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: pinRestrictionsV3Verified ? 'scanner/GM-R3/synthetic/V5 restricted and deferred claims have a verified v3 drafting basis, but the authoritative pin record does not yet exist' : 'scanner/GM-R3 restricted and deferred claims exist only as a draft; final pin record must carry them verbatim or stricter',
    owner: 'CTO/pin owner / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      draft: pinRestrictionsV3Verified ? 'lane-evidence/noe/pin-claim-restrictions-draft-v3-2026-12-18.md' : 'lane-evidence/noe/pin-claim-restrictions-draft-2026-12-17.md',
      draftSha256: pinRestrictionsV3Verified ? 'de0028bfcf4b64a03f1b22e5693b81bdda7c58b2ec037e58083f68939de80aa0' : null,
      scannerRestrictionsRequired: pinClaimRestrictionsDraftV3.includes('no certification claim that `product-evidence-dependency-scan` is an adversarially complete') && pinClaimRestrictionsDraftV3.includes('Windows-local scanner CLI green is vacuous non-evidence'),
      gmr3RestrictionsRequired: pinClaimRestrictionsDraftV3.includes('GM-R3 arrangement-parameter matrix scanning is not certified') && /auditor v1\/v2/i.test(pinClaimRestrictionsDraftV3),
      syntheticAtomicityRequired: pinClaimRestrictionsDraftV3.includes('Atomic composition only') && pinClaimRestrictionsDraftV3.includes('05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e'),
      bindingCondition: scannerViktorCorroboration.includes('Assurance without the written restrictions is void') ? 'Viktor corroboration is void if the pin record omits the written restrictions' : 'assurance restrictions remain binding'
    },
    recommendedAction: 'Before pin-cut/final certification language, convert the verified v3 restrictions into the authoritative pin record verbatim or stricter, with one pin-time status reconciliation. Do not treat the assurance-gate clearance or drafting-basis PASS as permission to omit claim restrictions.'
  });
  const plutoUnconditionalDecouplingLanguage = plutoReview.includes('activates the pre-authorized batch-decoupling path') && plutoReview.includes('No further scanner iteration is batch-blocking');
  if (!scannerAssuranceGateSatisfied && latestScannerVersion === 'v26' && latestReviewedFail && decouplingAssurancePrecondition && plutoUnconditionalDecouplingLanguage) upsertFinding({
    id: 'AW-VALIDATION-DECOUPLING-ASSURANCE-PRECONDITION-OMITTED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'Pluto v26 review invokes the superseded unconditional decoupling path without the management-required assurance precondition',
    owner: 'Pluto / Viktor / CTO batch coordinator', refs: { integration: ref },
    evidence: {
      plutoReview: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md',
      staleLanguage: 'v26 FAIL “activates” batch decoupling and says assembly proceeds with dual-PASSed items/no further scanner iteration is batch-blocking',
      bindingManagementCanon: 'lane-evidence/cto/management-directive-2026-12-17-canon.md supersedes unconditional decoupling: Pluto primary plus Viktor independent corroboration must first publish hash-bound evidence on security/financial impact, compensating assurance, explicitly restricted/deferred claims, and fast-follow integration safety',
      absoluteConstraint: 'never represent an unresolved security capability as fully certified; if a mandatory release requirement is invalidated and no independently verified compensating control exists, affected certification remains blocked'
    },
    recommendedAction: 'Before any decoupled batch assembly or pin language, publish a corrective addendum applying the management assurance precondition. Do not treat Pluto\'s v26 review text alone as authorization to proceed with decoupled assembly.'
  });
  if (v4Failed || v5Failed || v6Failed || v7Failed || v8Failed) upsertFinding({
    id: 'AW-VALIDATION-EVBOUNDARY-SCANNER-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: latestPendingReview
      ? `product/evidence boundary scanner ${scannerVersion} artifact ${latestScannerHash.slice(0, 12)} is published after prior-review FAILs but still lacks independent pre-landing PASS`
      : latestReviewedFail
        ? `product/evidence boundary scanner ${scannerVersion} failed independent pre-landing review; certification boundary remains open`
        : v8RebasedPendingReview
          ? `product/evidence boundary scanner v8 was regenerated after the initial artifact FAIL; current artifact ${v8CurrentHash.slice(0, 12)} still lacks independent pre-landing PASS`
          : `product/evidence boundary scanner ${scannerVersion} failed independent pre-landing review; certification boundary remains open`,
    owner: 'CI Doctor/Noe implementation; Pluto independent review', refs: { integration: ref },
    evidence: {
      failedPatchSha256: v8Failed ? '8bd06919c9725e514907d5f39e6b0858298c1aa35a2f00d14426521b5adeff3d' : 'f96db18b12efbf1fd7a5149803baf6b9836cc00fe226b9defe3aafda00444ae4',
      review: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md',
      v5ProposalPresent: Boolean(v5Proposal),
      v5Failed,
      v6Failed,
      v7Failed,
      v8Failed,
      v8CurrentHash,
      v8CorrectedFailed,
      v8RebasedPendingReview,
      latestScannerProposalFile,
      latestScannerVersion,
      latestScannerHash,
      latestReviewedPass,
      latestPendingReview,
      latestReviewedFail,
      latestFailureClasses,
      ctoV21DesignRatification: scannerV21DesignRatified ? 'lane-evidence/cto/scanner-v21-capability-containment-ratification-2026-12-17.md ratifies capability containment but does not replace exact-artifact independent PASS' : null,
      ctoV24DesignDirective: scannerV24ProhibitionByClassDirected ? 'lane-evidence/cto/scanner-v24-prohibition-by-class-directive-2026-12-17.md requires class-level prohibition/fail-closed grammar rather than v22/v23 form enumeration' : null,
      ctoV24ScopeClarification: scannerV24CorpusWideClarified ? 'lane-evidence/cto/scanner-v24-scope-clarification-2026-12-17.md makes constructor-primitive invalidation corpus-wide while keeping detection file-local' : null,
      ctoV26TerminalRuling: scannerV26TerminalDirected ? (decouplingAssurancePrecondition ? 'lane-evidence/cto/scanner-v26-terminal-iteration-ruling-2026-12-17.md gives v26 exactly one whitelist/approved-member iteration; management-directive-2026-12-17-canon.md amends decoupling to require published Pluto primary and Viktor independent assurance analysis before any decoupled assembly proceeds' : 'lane-evidence/cto/scanner-v26-terminal-iteration-ruling-2026-12-17.md gives v26 exactly one whitelist/approved-member iteration and pre-authorizes scanner-batch decoupling if it fails') : null,
      immediatePriorScannerState: latestScannerVersion === 'v26' && scannerV25Failed ? 'v25 closed the exact v24 cross-file constructor-alias probe but FAILed because inherited Object self-mutation methods such as path.__defineGetter__ could replace path.resolve with zero additional findings' : null,
      v16ProgressNote: latestScannerVersion === 'v16' && latestReviewedFail ? 'Pluto credits v16 with correct grammar-first/dynamic-code fail-closed direction; failure is semantic containment/allowance correctness, not another dataflow shape' : null,
      v18ProgressNote: latestScannerVersion === 'v18' && latestReviewedFail ? 'Pluto verifies v18 closes the v17 execution fail-open minimum and preserves containment controls; residual failure is lexical import/module identity, with v19 scoped to verified node:path/node:fs/node:os bindings and fail-closed shadowing' : null,
      validationEvidenceInconsistency: latestPendingReview ? 'the prior reviewed revision failed independent evasion review; the latest proposal claims closure of those repro classes but has not yet received independent pre-landing PASS, and its deliberate collector-red/witness/Gate-C blockers remain certification-bearing' : latestReviewedFail ? 'latest scanner revision failed independent evasion review' : v8CorrectedFailed ? 'corrected v8 applies cleanly and its deliberate collector-red state is reproduced, but Pluto independently reproduced remaining scanner-evasion zero-finding classes plus witness symlink/atomicity gaps' : v8RebasedPendingReview ? 'initial v8 exact patch artifact failed because it did not apply cleanly to the moved integration base; Noe then published a rebased v8 artifact whose deliberate collector-red legitimacy behavior and evasion closure claims still lack independent pre-landing review' : v8Failed ? 'v8 exact patch artifact does not apply cleanly to the moved integration base, so claimed patched-tree validation is not evidence for the current candidate; validation-witness legitimacy remains incomplete' : v7Failed ? 'v7 exact patched-tree scans are green but Pluto reproduced zero-finding evasion classes; validation-witness artifact legitimacy/freeze disposition remains open' : v5Failed ? 'v5 proposal claimed live-scan green, but Pluto independent replay at the exact reviewed base exited 1 with 8 findings; even diagnostic hash substitution left 3 findings' : null,
      reproducedClasses: latestPendingReview ? ['prior-version blockers addressed only as unreviewed latest-proposal claims', 'deliberate collector artifact-legitimacy red state', 'witness freeze/legitimacy disposition unresolved', 'Gate-C/177121a heavy regression unresolved'] : latestReviewedFail ? (latestFailureClasses || ['latest scanner revision independent review FAIL; inspect Pluto canon for exact residual classes']) : v8CorrectedFailed ? ['variable-bound array-joined evidence construction', 'object-wrapped process capability flow', 'destructured direct promise dynamic import', 'chained promise dynamic import', 'witness symlink containment bypass', 'witness overwrite publication not atomic'] : v8Failed ? ['patch artifact validity failure on current base', 'stale validation-witness context despite ee7e8cb partial repair', 'artifact legitimacy incomplete'] : v7Failed ? ['variable-split static lane/evidence construction', 'inline dynamic-import member call bypass', 'computed dynamic-import specifier silent pass', 'process capability passed as parameter', 'validation-witness artifact legitimacy incomplete'] : v5Failed ? ['self-scan red at exact reviewed base', 'transitive cross-file helper-chain reachability', 'unresolved dynamic non-code lane/evidence construction'] : ['cross-file helper validation-input reachability', 'export/default/alias binding forms', 'bracket/globalThis/spread environment access', 'dynamic non-code lane/evidence construction', 'whole-file opaque-input suppression in registered consumers']
    },
    recommendedAction: latestScannerVersion === 'v26' && latestPendingReview
      ? decouplingAssurancePrecondition
        ? 'Do not batch scanner v26 before Pluto/independent falsification review. CTO/management have made this the terminal iteration: probe exact bytes for zero-finding mutation paths across direct/indirect approved-member, prototype-chain, constructor-result, reflective, and cross-module surfaces. If v26 PASSes it enters the batch through standard dual-PASS; if it FAILes, do not decouple until published hash-bound Pluto primary and Viktor independent assurance analysis resolves batch security/financial impact, compensating controls, restricted claims, and fast-follow integration safety.'
        : 'Do not batch scanner v26 before Pluto/independent falsification review. CTO has made this the terminal iteration: probe exact bytes for zero-finding mutation paths across direct/indirect approved-member, prototype-chain, constructor-result, reflective, and cross-module surfaces. If v26 PASSes it enters the batch through standard dual-PASS; if it FAILes for any reason, execute the pre-authorized batch/scanner decoupling without further adjudication.'
      : latestScannerVersion === 'v26' && latestReviewedFail
        ? decouplingAssurancePrecondition
          ? 'Do not execute decoupled assembly yet. Management amended the original automatic trigger: first obtain published hash-bound Pluto primary and Viktor independent corroboration covering whether scanner weakness affects primary batch security/financial claims, whether compensating controls suffice, exactly which certification claims are restricted/deferred, and whether fast-follow integration is regression-safe. Never represent the unresolved scanner capability as fully certified.'
          : 'Execute the CTO-pre-authorized scanner/batch decoupling immediately: proceed with batch assembly for double-PASSed items while scanner repair continues off-branch as a fast-follow second batch under the identical procedure. Do not start another in-batch scanner iteration.'
        : latestScannerVersion === 'v24' && latestReviewedFail
      ? 'Do not batch scanner v24. Produce v25 as global constructor-provenance closure: treat capability-constructor primitives as contamination in every scanned first-party source file when copied/aliased/destructured/embedded/passed/returned/dynamically or reflectively accessed/invoked outside exact reviewed allowance; taint constructor invocation results as critical namespace provenance; propagate mutation capability through the first-party static/resolved-dynamic module graph; add Pluto\'s exact cross-file constructor-alias probe as a positive control; then obtain independent pre-landing PASS and exact final-candidate execution.'
      : latestScannerVersion === 'v23' && latestReviewedFail
      ? 'Do not batch scanner v23. Produce v24 under the CTO prohibition-by-class grammar: capability-constructor copying, node:vm dynamic execution, data:/non-reviewed dynamic-import schemes, all rebinding/destructuring/container/argument/return exposure, and unclassifiable occurrences must fail closed; critical-builtin mutation must fail closed in every scanned source file and mutation-capable repo-module imports must propagate invalidation across the static import graph or fail closed; preserve v23 namespace/export identity closures, then obtain independent pre-landing PASS and exact final-candidate execution.'
      : latestScannerVersion === 'v22' && latestReviewedFail
      ? 'Do not batch scanner v22. Produce narrow v23 namespace-valued export identity correction for posix/win32/promises named or destructured exports, unify those bindings with root module provenance across static import/require/destructuring forms, preserve all v22 closures, then obtain independent pre-landing PASS and exact final-candidate execution.'
      : latestScannerVersion === 'v21' && latestReviewedFail
        ? 'Do not batch scanner v21. Produce narrow v22 recursive-capability assignment-target correction, then obtain independent pre-landing PASS and exact final-candidate execution.'
        : 'Do not treat product/evidence separation as closed. CTO scanner-boundary doctrine terminates shape-patch iteration: the next candidate must state and enforce a bounded evidence-input grammar or fail closed by construction, then receive independent pre-landing PASS and exact final-candidate execution.'
  });

  const angelBatchConvergence = readFileAt(ref, 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md') || '';
  const scannerSilentSuccessFlagged = angelBatchConvergence.includes('scanner silent-success is a fail-open shape') && angelBatchConvergence.includes('silently exits 0 with zero output');
  const scannerExecutionWitnessCovered = /non-empty execution witness|files-scanned count|filesScanned|scan-root identity/i.test(latestScannerProposal);
  const scannerV24WitnessReview = readFileAt(ref, 'lane-evidence/viktor/scanner-v24-witness-review/WITNESS-SCOPED-REVIEW.md') || '';
  const scannerWitnessScopedPass = scannerV24WitnessReview.includes('VERDICT: PASS (witness scope)') && scannerV24WitnessReview.includes('da941f8baa7c5205216c53e826f2450d110afa0cfb78487c7036c1a26f88c4d4');
  if (scannerWitnessScopedPass) positive('validation-scanner-witness-v24-scoped-pass', 'Viktor independently PASSed the validation-witness portion of scanner v24 within an explicitly narrow witness scope, while leaving evasion containment to Pluto/second-lane review', {
    review: 'lane-evidence/viktor/scanner-v24-witness-review/WITNESS-SCOPED-REVIEW.md',
    verifiedScope: ['executable identity/hash/version witness', 'minimal child environment without credential defaults', 'output containment and atomic no-replace publication', 'provenance sufficiency for schema/self/executable/log inputs'],
    nonblockingObservations: ['cwd-relative containment/repo identity weakness', 'no git HEAD binding', 'no dedicated witness control suite in patch', 'Windows wrapper/TOCTOU/SystemRoot minor observations'],
    boundary: 'does not PASS scanner evasion containment and does not validate later scanner revisions byte-for-byte'
  });
  if (scannerSilentSuccessFlagged) upsertFinding({
    id: 'AW-VALIDATION-SCANNER-SILENT-SUCCESS-FAILOPEN',
    class: 'validation-evidence', severity: 'high', status: scannerExecutionWitnessCovered ? (latestReviewedFail ? 'tracked-active-repair' : 'tracked-batch-candidate') : 'active',
    title: scannerExecutionWitnessCovered
      ? latestReviewedFail
        ? `scanner execution-witness hardening is present in ${latestScannerVersion || 'the latest proposal'}, but that artifact failed independent review; the witness control must survive into the next passing revision`
        : 'scanner silent-success fail-open hardening is present in the latest proposal but still unlanded/unreviewed'
      : 'evidence-dependency scanner can silently exit 0 with zero output; scanner non-execution is indistinguishable from a clean scan',
    owner: 'Noe/CI Doctor scanner owners; independent reviewer; CTO batch coordination', refs: { integration: ref },
    evidence: {
      source: 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md update ~12:30 UTC',
      observedShape: 'scripts/evidence-dependency-scan.ts silently exited 0 with zero output in an environmentally confused lane; the same behavior reproduced with the unpatched scanner, so this is a machinery fail-open shape rather than evidence of a v16 regression',
      certificationImpact: 'CI or operator review can read a scanner non-execution as a green boundary scan because no execution witness is emitted',
      latestScannerVersion,
      latestScannerHash,
      executionWitnessInLatestProposal: scannerExecutionWitnessCovered,
      latestArtifactReviewedFail: latestReviewedFail,
      v24WitnessScopedIndependentPass: scannerWitnessScopedPass ? 'lane-evidence/viktor/scanner-v24-witness-review/WITNESS-SCOPED-REVIEW.md PASSes witness machinery scope on exact v24 bytes with four nonblocking observations; it does not cover evasion containment or prove later v25/v26 bytes' : null,
      requiredWitnessFields: ['schema/version', 'scan-root identity', 'files-scanned count', 'findings count', 'verdict']
    },
    recommendedAction: 'Carry the witness hardening forward into the current terminal scanner candidate and obtain exact-current-byte independent witness confirmation as part of composed-batch review: every invocation must emit a non-empty structured execution witness, and zero output must be treated as scanner non-execution/failure. Preserve/close Viktor\'s scoped PASS observations where feasible, especially repository identity/HEAD binding and dedicated witness controls.'
  });

  const scriptEvidenceReview = readFileAt(ref, 'lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md') || '';
  const seR3Failed = scriptEvidenceReview.includes('Verdict: FAIL for SE-R3 closure');
  const seR3Passed = /Verdict:\s*PASS for SE-R3 closure/i.test(scriptEvidenceReview);
  const seR3ViktorReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/SE-R3-R13-R19-REVIEW.md') || '';
  const seR3PatReview = readFileAt(ref, 'lane-evidence/pat/v5-conformance-delta15-2026-12-17.md') || '';
  const seR3ViktorPassed = seR3ViktorReview.includes('VERDICT: PASS') && seR3ViktorReview.includes('SE-R3-R13') && seR3ViktorReview.includes('10/10 PASS') && seR3ViktorReview.includes('5/5 PASS');
  const seR3PatPassed = seR3PatReview.includes('SE-R3') && seR3PatReview.includes('second independent review') && seR3PatReview.includes('PASS');
  const seR3IndependentPassed = seR3Passed || seR3ViktorPassed;
  if (seR3Failed && !seR3IndependentPassed) upsertFinding({
    id: 'AW-VALIDATION-SE-R3-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'SE-R3 script-evidence packaging remains independently FAILed; atomic emission/run-identity/reproducibility closure is not established',
    owner: 'Atlas implementation; Pluto independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md',
      reproducedResiduals: ['nonempty output merged rather than refused', 'partial evidence remains after refusal', 'missing driver canonicalized to unknown-driver', 'invalid run identity accepted', 'host-local mutable proof inputs', 'host-specific freeze-env generator'],
      convergenceRunbookPrecondition: 'A1 freeze residuals include SE-R3 closure'
    },
    recommendedAction: 'Do not treat freeze-script evidence as certification-grade until Pluto or another independent reviewer passes exact repair revision with the required positive controls.'
  });
  else if (seR3IndependentPassed) positive('validation-se-r3-independent-pass', 'SE-R3 emission machinery has independent PASS coverage; Viktor reproduced 10/10 positive controls and 5/5 true binding-path fixture controls', {
    review: seR3ViktorPassed ? 'lane-evidence/viktor/fm-r1-r8-review/SE-R3-R13-R19-REVIEW.md' : 'lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md',
    secondReviewPresent: seR3PatPassed,
    scope: 'emission machinery only; FM-V1 producer self-certification and lane-harness governance remain separate findings'
  });

  const ivcReview = readFileAt(ref, 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md') || '';
  const angelIvcSecondReview = readFileAt(ref, 'lane-evidence/angel/ivc-r9-r11-second-review-2026-12-17.md') || '';
  const viktorRepairVerification = readFileAt(ref, 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md') || '';
  const ivcR5R8OpenInPlutoReview = ivcReview.includes('IVC-R5') && ivcReview.includes('IVC-R8');
  const ivcR5R8PlutoSubstantialClosure = ivcReview.includes('substantial technical closure of the four named residuals');
  const ivcR9R11Open = ivcReview.includes('IVC-R9') && ivcReview.includes('IVC-R10') && ivcReview.includes('IVC-R11');
  const ivcR5R8IndependentPass = viktorRepairVerification.includes('71f74693') && /IVC-R5\.\.R8:\s*\*\*PASS\*\*/.test(viktorRepairVerification);
  if (ivcR5R8PlutoSubstantialClosure) positive('validation-ivc-r5-r8-technical-closure-reproduced', 'Pluto independently reproduces substantial technical closure of the four named IVC-R5..R8 residuals; certification remains blocked by newer R9..R11 amendments and other validation blockers', {
    review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
    procedureCaveat: 'CTO propagation-window ruling adjudicates the in-flight 71f74693 landing as not a violation; the no-precedent forward rule still applies after the enforcement clock'
  });
  else if (ivcR5R8IndependentPass) positive('validation-ivc-r5-r8-independent-pass-present', 'Viktor wave-6 records PASS for the landed IVC-R5..R8 repair; procedural freeze compliance is tracked separately because the PASS is post-landing', {
    review: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md',
    procedureCaveat: 'CTO forward rule requires pre-landing PASS; post-landing PASS does not cure a procedure violation'
  });
  else if (ivcR5R8OpenInPlutoReview) upsertFinding({
    id: 'AW-VALIDATION-IVC-R5-R8-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'integrated-validation collector IVC-R5..R8 residuals lack an independent closure PASS',
    owner: 'Release Tester implementation; Pluto/Viktor independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
      residualClasses: ['write-time artifact containment escape', 'mutable authority/matrix input rereads', 'predictable/non-unique staging', 'post-rename refusal leaves emitted bundle'],
      convergenceRunbookPrecondition: 'A1 freeze residuals include IVC closure'
    },
    recommendedAction: 'Keep convergence/pin blocked until the exact repair revision has independent closure evidence and freeze-procedure compliance.'
  });
  const ivcR9R11ScopedPass = ivcReview.includes('PASS-with-amendments for the scoped R9') && ivcReview.includes('8f1c06d05f5511c3');
  const ivcR9R11SecondPass = angelIvcSecondReview.includes('PASS — eligible as batch material') && angelIvcSecondReview.includes('8f1c06d05f5511c3');
  if (ivcR9R11ScopedPass) positive('validation-ivc-r9-r11-scoped-staged-pass', ivcR9R11SecondPass ? 'IVC-R9..R11 staged repair now carries Pluto PASS-with-amendments plus Angel second independent PASS; final certification still awaits batch landing, collector-byte review, and exact-pack execution' : 'Pluto independently gives PASS-with-amendments to the staged IVC-R9..R11 machinery patch; final certification still awaits second review, batch landing, collector-byte review, and exact-pack execution', {
    review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
    secondReview: ivcR9R11SecondPass ? 'lane-evidence/angel/ivc-r9-r11-second-review-2026-12-17.md' : null,
    patchSha256Prefix: '8f1c06d05f5511c3',
    cleanupSurfacingRuling: ivcR9R11SecondPass ? 'Angel rules cleanup-failure surfacing NONBLOCKING; verified amendment may ride as hardening' : null
  });
  if (ivcR9R11Open) upsertFinding({
    id: 'AW-VALIDATION-IVC-R9-R11-OPEN',
    class: 'validation-evidence', severity: ivcR9R11SecondPass ? 'medium' : 'high', status: ivcR9R11SecondPass ? 'tracked-batch-candidate' : 'tracked-active-repair',
    title: ivcR9R11SecondPass
      ? 'IVC-R9..R11 staged repair has two independent PASS reviews; final collector/certification closure remains pending batch execution'
      : ivcR9R11ScopedPass
        ? 'IVC-R9..R11 staged repair has scoped Pluto PASS-with-amendments, but final collector/certification closure remains pending batch execution'
        : 'integrated-validation collector still has Pluto IVC-R9..R11 amendments after the R5..R8 repair',
    owner: 'Release Tester implementation; Pluto independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
      residualClasses: ['duplicate artifact identity not rejected before write', 'staging cleanup not exception-safe across all pre-commit failure paths', 'quarantine identity remains PID-predictable'],
      stagedRepair: ivcR9R11ScopedPass ? 'patch sha256 prefix 8f1c06d05f5511c3 independently PASS-with-amendments; not final closure' : null,
      secondIndependentPass: ivcR9R11SecondPass ? 'Angel reproduced 73/73 suites plus own R9 collision construction and ruled cleanup surfacing NONBLOCKING' : null,
      proceduralStatus: 'CTO propagation-window ruling adjudicates 71f74693 as not a violation because it landed inside the bounded 15-minute propagation window; subsequent unreviewed landings are zero-tolerance'
    },
    recommendedAction: ivcR9R11SecondPass ? 'Include the exact reviewed patch in the governed batch without refreshing collector allowances prematurely; final closure requires batch landing, final collector-byte review, and exact-pack execution at the landed commit.' : 'Do not treat IVC as certification-closed until R9..R11 are repaired and independently passed. Any new repair landing after the enforcement clock must have pre-landing independent PASS.'
  });

  const integratedCollector = readFileAt(ref, 'lib/integrated-validation-collector.ts') || '';
  const integratedCli = readFileAt(ref, 'scripts/integrated-validation-collect.ts') || '';
  const hasFailClosedDoctrine = /no skip-if-missing/i.test(integratedCollector) && /no skip-if-missing/i.test(integratedCli);
  if (hasFailClosedDoctrine) positive('validation-collector-failclosed-doctrine-present', 'integrated-validation collector/CLI retain explicit no-skip-if-missing fail-closed doctrine comments');
  else upsertFinding({
    id: 'AW-VALIDATION-COLLECTOR-DOCTRINE-MISSING', class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'integrated-validation collector/CLI no longer carries the expected fail-closed doctrine marker',
    owner: 'Release Tester / CTO', refs: { integration: ref }, evidence: { collectorBytes: integratedCollector.length, cliBytes: integratedCli.length },
    recommendedAction: 'Inspect implementation behavior, not just comments; doctrine-marker loss is a drift tripwire requiring exact review.'
  });

  const witness = readFileAt(ref, 'scripts/validation-witness.mjs');
  if (witness) {
    const hostPathLine = firstLineEvidence(witness, 'C:/Users/');
    const credentialFallbackLine = firstLineEvidence(witness, "PGPASSWORD: process.env.PGPASSWORD || 'lpos'");
    const fullEnvironmentLine = firstLineEvidence(witness, 'env: { ...process.env') || firstLineEvidence(witness, 'env: process.env');
    const directOutputWriteLine = firstLineEvidence(witness, "writeFileSync(args.get('out'");
    const executableProvenancePresent = witness.includes('psql_sha256') || witness.includes('executableProvenance');
    const narrowRepairPass = viktorRepairVerification.includes('6a0de204') && /validation-witness PGPASSWORD removal — verdict: PASS/.test(viktorRepairVerification);
    if (narrowRepairPass) positive('validation-witness-narrow-host-credential-pass', 'Viktor assigned verification records PASS for the narrow host-path/credential-fallback repair arc; broader artifact-legitimacy residuals are tracked separately', {
      review: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md'
    });
    if (hostPathLine || credentialFallbackLine || fullEnvironmentLine || directOutputWriteLine || !executableProvenancePresent) upsertFinding({
      id: 'AW-VALIDATION-WITNESS-HOST-CREDENTIAL-DRIFT',
      class: 'validation-evidence', severity: 'high', status: 'active',
      title: hostPathLine
        ? 'validation-witness machinery contains host-specific executable fallback, credential fallback, and/or full-environment propagation'
        : narrowRepairPass
          ? 'validation-witness narrow host/credential repair is PASS, but the landed artifact still lacks certification-grade containment and executable provenance'
          : 'validation-witness machinery still contains credential fallback and/or full-environment propagation after host-path repair',
      owner: 'Metric / Viktor / CTO; Pluto independent artifact-legitimacy review', refs: { integration: ref },
      evidence: {
        file: 'scripts/validation-witness.mjs',
        hostPathLine,
        credentialFallbackLine,
        fullEnvironmentLine,
        directOutputWriteLine,
        executableProvenancePresent,
        narrowRepairPass,
        viktorReview: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md wave-9 narrow PASS verdict',
        plutoReview: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md scanner v7/v8 review witness legitimacy residuals',
        operationalEffect: hostPathLine
          ? 'current integration fails host-path scan and the artifact is not legitimate certification machinery'
          : 'host-path defect appears repaired, but one or more legitimacy tripwires remain: credential fallback, whole-process-environment propagation, direct uncontained output write, or missing executable provenance'
      },
      recommendedAction: 'Complete the CTO-ordered repair before pin selection: no credential fallback, minimal explicit environment, executable identity witness, contained/atomic output; obtain independent verification through the required pre-landing process for any further validation-machinery landing.'
    });
    else positive('validation-witness-host-credential-boundary', 'validation-witness machinery has no mechanical host-path/credential-fallback/full-environment tripwire');
  }
  const g14Materiality = readFileAt(ref, 'lane-evidence/noe/rt-g24v-01-applicability-materiality-2026-12-17.md') || '';
  const rtG24Ruling = readFileAt(ref, 'lane-evidence/cto/rt-g24v-01-disposition-ruling-2026-12-17.md') || '';
  const rtG24RepairRuled = rtG24Ruling.includes('REPAIR REQUIRED') && rtG24Ruling.includes('waiver rejected');
  const rtG24RepairNotice = readFileAt(ref, 'lane-evidence/release-tester/rt-g24v-01-repair-closure-2026-12-17.md') || '';
  const rtG24RepairPatch = readFileAt(ref, 'lane-evidence/release-tester/rt-g24v-01-repair-staged.patch');
  const rtG24RepairStaged = Boolean(rtG24RepairPatch && rtG24RepairNotice.includes('repair staged off-branch') && rtG24RepairNotice.includes('54/54'));
  const rtG24RepairSha256 = rtG24RepairPatch ? crypto.createHash('sha256').update(Buffer.from(rtG24RepairPatch, 'utf8')).digest('hex') : null;
  const rtG24RepairHashMention = rtG24RepairSha256 ? rtG24RepairSha256.slice(0, 20) : null;
  const rtG24HashReferences = rtG24RepairHashMention
    ? [...new Set(lines(git(['grep', '-l', rtG24RepairHashMention, ref, '--', 'lane-evidence'], { allowFailure: true }).stdout).map((line) => line.slice(line.indexOf(':') + 1)))]
    : [];
  const rtG24ReviewCandidates = rtG24HashReferences
    .filter((file) => !/^lane-evidence\/(release-tester|anomaly-watcher|cto|noe)\//.test(file))
    .map((file) => ({ file, lane: file.split('/')[1] || null, text: readFileAt(ref, file) || '' }));
  const rtG24QualifiedReviewers = new Set(['pluto', 'angel', 'alva', 'viktor']);
  const rtG24IndependentPasses = rtG24ReviewCandidates.filter((review) => rtG24QualifiedReviewers.has(review.lane) && /rt-?g24v?-?01|g14_cross_reference/i.test(review.text) && /verdict[\s\S]{0,160}\bPASS\b/i.test(review.text));
  const rtG24IndependentPassLanes = [...new Set(rtG24IndependentPasses.map((review) => review.lane))];
  const rtG24PlutoPrimaryPassed = rtG24IndependentPassLanes.includes('pluto');
  const rtG24QualifiedSecondPassed = rtG24IndependentPassLanes.some((lane) => ['angel', 'alva', 'viktor'].includes(lane));
  const rtG24IndependentReviewComplete = rtG24PlutoPrimaryPassed && rtG24QualifiedSecondPassed;
  const rtG24ReviewClaims = rtG24ReviewCandidates.filter((review) => /\bclaim(?:ed|s)?\b|claim-before-execute/i.test(review.text)).map((review) => ({ file: review.file, lane: review.lane }));
  if (rtG24RepairStaged) positive('validation-rt-g24v01-repair-artifact-staged', 'RT-G24V-01 repair now exists as a freeze-compliant off-branch patch artifact with implementer composition verification and live positive-control evidence', {
    notice: 'lane-evidence/release-tester/rt-g24v-01-repair-closure-2026-12-17.md',
    patch: 'lane-evidence/release-tester/rt-g24v-01-repair-staged.patch',
    sha256: rtG24RepairSha256,
    implementerVerification: '54/54 tests green; tsc clean; git apply composition clean; byte-exact rederivation control fired against real CRLF mutation before LF renormalization',
    canonShape: '20/37 applicable EG effect-class canon with explicit fail-safe over-inclusion rationales'
  });
  if (g14Materiality.includes('zero-applicability waiver is impossible') && g14Materiality.includes('production CLI')) upsertFinding({
    id: 'AW-VALIDATION-RT-G24V-01-LIVE-CONTROL-DEAD',
    class: 'validation-evidence', severity: rtG24IndependentReviewComplete ? 'medium' : 'high', status: rtG24RepairRuled ? 'tracked-batch-candidate' : 'active',
    title: rtG24RepairStaged
      ? rtG24IndependentReviewComplete
        ? 'RT-G24V-01 repair artifact is staged and carries dual independent PASS coverage; governed batch landing and exact-SHA execution remain open'
        : 'RT-G24V-01 repair artifact is staged off-branch with implementer verification, but independent exact-bytes review is still incomplete'
      : rtG24RepairRuled ? 'RT-G24V-01 waiver is rejected and repair is CTO-required before binding RC; production rollup CLI still lacks the required g14 applicability injection' : 'RT-G24V-01 is materially applicable but the production rollup CLI lacks required g14 applicability injection; a live consequential-mutation control is dead outside tests',
    owner: 'CTO / Release Tester / batch implementation owner', refs: { integration: ref },
    evidence: {
      materialityFact: 'lane-evidence/noe/rt-g24v-01-applicability-materiality-2026-12-17.md',
      minimumCertainApplicableScripts: ['EG-01', 'EG-02', 'EG-04', 'EG-15', 'EG-16', 'EG-33'],
      consequence: 'zero-applicability waiver is impossible; binding RC validation cannot rely on the current production-path g14_cross_reference control until the repair is reviewed, landed, and executed at exact SHA',
      requiredRepairShape: ['canon/hash-bound applicability derivation', 'production CLI injection of g14ApplicableScriptIds', 'positive control fails when required cross-reference is absent', 'positive control passes only when correct cross-reference exists'],
      batchManifestState: 'Noe batch-manifest candidate classifies RT-G24V-01 repair/waiver decision as required before manifest freeze',
      ctoDisposition: rtG24RepairRuled ? 'lane-evidence/cto/rt-g24v-01-disposition-ruling-2026-12-17.md rejects waiver and requires hash-bound applicability derivation plus production-path positive controls before binding RC' : null,
      repairArtifact: rtG24RepairStaged ? {
        patch: 'lane-evidence/release-tester/rt-g24v-01-repair-staged.patch',
        sha256: rtG24RepairSha256,
        hashMatchesImplementerNotice: rtG24RepairNotice.includes(rtG24RepairHashMention),
        implementerVerification: '54/54 tests green on patched renormalized tree; patch applies cleanly; live CRLF mutation caused the byte-exact rederivation control to refuse validation, proving non-vacuity',
        semanticReviewSurface: '20/37 applicability mapping rationales are explicitly reviewer-attention surface under the CTO assignment'
      } : null,
      independentReview: {
        requiredShape: 'Pluto primary plus one of Angel/Alva/Viktor under claim-before-execute; exact patch bytes, clean-tree application, positive controls, derivation adversarial probes, and semantic canon mapping',
        passLanes: rtG24IndependentPassLanes,
        plutoPrimaryPassed: rtG24PlutoPrimaryPassed,
        qualifiedSecondPassed: rtG24QualifiedSecondPassed,
        passFiles: rtG24IndependentPasses.map((review) => review.file),
        claims: rtG24ReviewClaims,
        complete: rtG24IndependentReviewComplete
      }
    },
    recommendedAction: rtG24RepairStaged
      ? 'Complete Pluto primary plus one independent Angel/Alva/Viktor exact-bytes review before inclusion. Then land only through the governed batch, execute the real CLI at the exact final SHA, and produce the machine-readable repaired disposition artifact before binding RC validation.'
      : 'Treat RT-G24V-01 as certification-blocking. Do not waive as vacuous. Implement the applicability-input repair off-branch, independently review exact bytes, and include it in the governed batch or an explicitly sequenced follow-up before binding RC validation.'
  });

  const fmReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/VERDICT.md') || '';
  const fmClosureEvidence = readFileAt(ref, 'lane-evidence/atlas/fm-r1-r8-closure-evidence-2026-12-17.md') || '';
  const fmReReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md') || '';
  const angelFmReproduction = readFileAt(ref, 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md') || '';
  const fmHardeningNotice = readFileAt(ref, 'lane-evidence/atlas/fm-v3-v4-obs1-hardening-notice-2026-12-17.md') || '';
  const fmV3Review = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/FM-V3-V4-OBS1-REVIEW.md') || '';
  const fmCiDoctorReview = readFileAt(ref, 'lane-evidence/ci-doctor/fm-v3-v4-obs1-review-2026-12-17.md') || '';
  const fmCiRepairNotice = readFileAt(ref, 'lane-evidence/atlas/ci-fm-hardening-closure-notice-2026-12-17.md') || '';
  const fmCiClosureReview = readFileAt(ref, 'lane-evidence/ci-doctor/ci-fm-closure-review-2026-12-17.md') || '';
  const fmViktorCiAddendum = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/CI-FM-HARDENING-ADDENDUM.md') || '';
  const canonicalNameReview = readFileAt(ref, 'lane-evidence/ci-doctor/atlas-canonical-name-review-2026-12-17.md') || '';
  const fmRepairClaimsClosure = fmClosureEvidence.includes('repairs complete and control-verified') && fmClosureEvidence.includes('11/11 pass');
  const fmV1Open = fmReview.includes('VERDICT: FAIL') && fmReview.includes('FM-V1') && fmReview.includes('operator self-certification channel');
  const fmReReviewPass = fmReReview.includes('VERDICT: PASS') && fmReReview.includes('15/15 PASS');
  const fmSecondIndependentPass = angelFmReproduction.includes('15/15 PASS reproduced') && angelFmReproduction.includes('FM-C15');
  const fmPostReviewHardening = fmHardeningNotice.includes('58ebc3d9') && fmHardeningNotice.includes('19/19');
  const fmMachineryLastChange = lastCommitTimeSeconds(ref, 'lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs');
  const fmViktorReviewTime = commitTimeSeconds('b5a33287');
  const fmAngelReviewTime = commitTimeSeconds('bad1dbc4');
  const fmReviewsStale = Boolean(fmPostReviewHardening && fmMachineryLastChange && fmViktorReviewTime && fmAngelReviewTime && fmMachineryLastChange > fmViktorReviewTime && fmMachineryLastChange > fmAngelReviewTime);
  const fmCurrentViktorPass = fmV3Review.includes('VERDICT: PASS') && fmV3Review.includes('19/19 PASS') && fmV3Review.includes('FM-C16..C19');
  const fmCurrentCiDoctorPass = fmCiDoctorReview.includes('second independent PASS') && fmCiDoctorReview.includes('PASS — 19/19') && fmCiDoctorReview.includes('CI-FM-1');
  const fmCurrentHardeningResidualsOpen = fmCiDoctorReview.includes('CI-FM-1') && fmCiDoctorReview.includes('CI-FM-2') && fmCiDoctorReview.includes('CI-FM-3');
  const fmCiRepairPublished = fmCiRepairNotice.includes('29f73b09') && fmCiRepairNotice.includes('22/22') && fmCiRepairNotice.includes('CI-FM-1/2/3');
  const fmFinalCiDoctorPass = fmCiClosureReview.includes('PASS') && fmCiClosureReview.includes('22/22');
  const fmFinalViktorPass = fmViktorCiAddendum.includes('VERDICT: PASS on final landed bytes') && fmViktorCiAddendum.includes('22/22');
  const fmFinalDualPass = fmFinalCiDoctorPass && fmFinalViktorPass;
  const fmPass = /VERDICT:\s*PASS/i.test(fmReview) || fmReReviewPass || (fmClosureEvidence.includes('Independent') && fmClosureEvidence.includes('VERDICT: PASS'));
  if (fmV1Open && !fmPass) upsertFinding({
    id: 'AW-VALIDATION-FM-V1-SELF-CERT-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: fmRepairClaimsClosure ? 'freeze-member journal/producer FM repair claims closure but still lacks independent pre-landing PASS for binding use' : 'freeze-member journal/producer still leaves scans.* as an operator self-certification channel',
    owner: 'Atlas implementation; Viktor independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/viktor/fm-r1-r8-review/VERDICT.md',
      reproducedChain: ['operator scans.* facts accepted outside CERTIFICATION_KEYS', 'harnessProvenance copies journal.scans verbatim', 'rollup carries verbatim values', 'validator gates on scalar values without parsing harnessScanRef content'],
      observationalResiduals: ['prototype-pollution dotted-key segment guard missing', 'checkout-clean witness does not bind pin', 'mark timestamps operator-asserted'],
      positiveControlStatus: 'Viktor reproduces 11/11 controls PASS but verdict remains FAIL for FM-V1',
      atlasRepair: fmRepairClaimsClosure ? 'lane-evidence/atlas/fm-r1-r8-closure-evidence-2026-12-17.md claims FM-R1..R8 closure with 11/11 producer controls plus live smoke; independent review still required' : null,
      repairCommit: fmRepairClaimsClosure ? '2562e80e/c91c5e47 lane-evidence machinery+evidence; lane-evidence landing is freeze-allowed but not certification proof' : null
    },
    recommendedAction: fmRepairClaimsClosure ? 'Independent reviewer must reproduce the 11/11 journal/producer controls and binding-path behavior against the exact post-repair bytes before any certification reliance; keep FM output non-binding until that PASS and batch inclusion.' : 'Do not treat freeze-member producer output as binding-usable until scans.* is witness/machine-derived or validator parses and verifies harnessScanRef content; repair through the off-branch batch path with independent PASS.'
  });
  else if (fmPass) positive('validation-freeze-member-producer-independent-pass', fmReReviewPass ? (fmReviewsStale ? 'Viktor re-review PASSed the pre-hardening FM-V1/V2 repair bytes with 15/15 controls; that PASS is stale for current post-58ebc3d9 machinery' : 'Viktor re-review PASSes the FM-V1/V2 forgery-channel repair at exact landed bytes with 15/15 controls and original PoC refusals') : 'Viktor independent review records PASS for freeze-member producer/journal machinery', {
    review: fmReReviewPass ? 'lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md' : 'lane-evidence/viktor/fm-r1-r8-review/VERDICT.md'
  });
  if (fmSecondIndependentPass && !fmReviewsStale) positive('validation-freeze-member-producer-second-independent-pass', 'Angel independently reproduced the FM-V1/V2 closure controls 15/15 on landed bytes, completing the second non-implementer verification layer', {
    review: 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md'
  });
  if (fmCurrentViktorPass) positive('validation-freeze-member-producer-current-bytes-independent-pass', fmCiRepairPublished ? 'Viktor independently PASSed the pre-repair 19/19 post-hardening bytes; that PASS is stale for the current 22/22 CI-FM repair bytes' : 'Viktor independently PASSes the current post-hardening freeze-member producer bytes with 19/19 controls, closing FM-V3/FM-V4/OBS-1 standing observations', {
    review: 'lane-evidence/viktor/fm-r1-r8-review/FM-V3-V4-OBS1-REVIEW.md',
    scope: 'first independent PASS on current 19/19 machinery bytes; second independent PASS still required for batch/binding reliance',
    residual: 'journal authenticity remains procedural rather than cryptographic; witness headSha presence requirement is a cosmetic hardening observation'
  });
  if (fmReviewsStale && !fmCurrentViktorPass) upsertFinding({
    id: 'AW-VALIDATION-FM-CURRENT-BYTES-UNREVIEWED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'freeze-member producer machinery changed after both independent PASSes; current FM bytes have no independent pre-reliance review',
    owner: 'Atlas / assigned independent reviewer / CTO certification gate', refs: { integration: ref },
    evidence: {
      postReviewHardeningCommit: '58ebc3d9',
      hardeningNotice: 'lane-evidence/atlas/fm-v3-v4-obs1-hardening-notice-2026-12-17.md',
      stalePasses: ['Viktor b5a33287 reviewed pre-hardening 15/15 bytes', 'Angel bad1dbc4 reproduced pre-hardening 15/15 bytes'],
      machineryLastChangeEpoch: fmMachineryLastChange,
      viktorReviewEpoch: fmViktorReviewTime,
      angelReviewEpoch: fmAngelReviewTime,
      canonInconsistency: 'Atlas notice calls Viktor the first PASS on final bytes even though the hardening commit postdates that review; current 19/19-control bytes are not the reviewed 15/15 bytes',
      claimedNewControls: 'FM-C16..C19 cover pin-bound checkout witness, timestamp fabrication bounds, and scalar/artifact agreement'
    },
    recommendedAction: 'Treat all pre-hardening FM PASS evidence as historical. Require independent review of the exact current 19/19 machinery bytes before any certification reliance, and correct the canon claim that Viktor reviewed final bytes.'
  });
  if (fmCurrentCiDoctorPass) positive('validation-freeze-member-producer-current-bytes-second-pass', fmCiRepairPublished ? 'CI Doctor independently reproduced the pre-repair 19/19 machinery as a second PASS-with-residuals; that PASS is stale for the current 22/22 CI-FM repair bytes' : 'CI Doctor independently reproduces 19/19 journal/producer controls plus emission/containment/end-to-end suites and counts as a second non-implementer machinery PASS, while explicitly narrowing hardening closure', {
    review: 'lane-evidence/ci-doctor/fm-v3-v4-obs1-review-2026-12-17.md',
    caveat: 'PASS covers machinery logic/controls, not real-DB smoke; CI-FM-1..CI-FM-3 cheap hardening residuals remain open'
  });
  const canonicalNameBindingFailed = canonicalNameReview.includes('FAIL closure') && canonicalNameReview.includes('CI-CN-1') && canonicalNameReview.includes('CI-CN-2');
  const ciCnEndToEndReview = readFileAt(ref, 'lane-evidence/ci-doctor/atlas-cicn-repair-verification-2026-12-17.md') || '';
  const ciCnArmanSecondVerification = readFileAt(ref, 'lane-evidence/arman/cicn-repair-second-lane-verification-2026-12-17.md') || '';
  const ciCnArmanSecondFail = ciCnArmanSecondVerification.includes('FAIL for binding reliance') && ciCnArmanSecondVerification.includes('ARMAN-CI-CN-1');
  const ciCnEndToEndFailed = ciCnEndToEndReview.includes('Verdict:** **FAIL') && ciCnEndToEndReview.includes('CI-ATLAS-CN-1') && ciCnEndToEndReview.includes('binding execution is still not viable end-to-end');
  const ciCnClosureEvidence = readFileAt(ref, 'lane-evidence/atlas/ci-cn-closure-evidence-2026-12-17.md') || '';
  const ciCnRepairPublished = ciCnClosureEvidence.includes('65caa372') && ciCnClosureEvidence.includes('CI-CN-1') && ciCnClosureEvidence.includes('CI-CN-2') && ciCnClosureEvidence.includes('CLOSED');
  const ciCnReferencePaths = ciCnRepairPublished ? Array.from(new Set(gitGrepAt(ref, '65caa372', ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const ciCnIndependentPassFiles = ciCnReferencePaths.filter((file) => {
    if (file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    const text = readFileAt(ref, file) || '';
    return text.includes('CI-CN-1') && text.includes('CI-CN-2') && /verdict[^\n]{0,120}\bPASS\b/i.test(text);
  });
  const ciCnArmanClosureEvidence = readFileAt(ref, 'lane-evidence/atlas/arman-cicn-closure-evidence-2026-12-17.md') || '';
  const ciCnEndRepairPublished = ciCnArmanClosureEvidence.includes('Repair commit `055734cc`') && ciCnArmanClosureEvidence.includes('ARMAN-CI-CN-1') && ciCnArmanClosureEvidence.includes('CLOSED');
  const ciCnEndRepairReferencePaths = ciCnEndRepairPublished ? Array.from(new Set(gitGrepAt(ref, '055734cc', ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const ciCnEndRepairReviewFiles = ciCnEndRepairReferencePaths.filter((file) => !file.startsWith('lane-evidence/atlas/') && !file.startsWith('lane-evidence/anomaly-watcher/') && !/heartbeats\.md$/.test(file));
  const ciCnEndRepairIndependentPassFiles = ciCnEndRepairReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return /ARMAN-CI-CN|CI-ATLAS-CN|canonical.*db|compositional preflight/i.test(text) && /verdict[\s\S]{0,180}\bPASS\b/i.test(text);
  });
  const ciCnEndRepairIndependentFailFilesRaw = ciCnEndRepairReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return /ARMAN-CI-CN|CI-ATLAS-CN|canonical.*db|compositional preflight/i.test(text) && /verdict[\s\S]{0,180}\bFAIL\b/i.test(text);
  });
  const viktorArmanReReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md') || '';
  const ciCnEndRepairVerifiedWithConsumerResidual = viktorArmanReReview.includes('repairs are correct and verified') && viktorArmanReReview.includes('ARMAN-CN-4') && viktorArmanReReview.includes('lib/rc-g24-uat-rollup.ts');
  const ciCnEndRepairIndependentFailFiles = ciCnEndRepairIndependentFailFilesRaw.filter((file) => file !== 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md');
  const ciCnEndToEndOpen = ciCnEndToEndFailed && (!ciCnEndRepairPublished || ciCnEndRepairIndependentFailFiles.length > 0 || (!ciCnEndRepairVerifiedWithConsumerResidual && ciCnEndRepairIndependentPassFiles.length === 0));
  const ciCnEndToEndSatisfied = !ciCnEndToEndFailed || (ciCnEndRepairIndependentFailFiles.length === 0 && (ciCnEndRepairVerifiedWithConsumerResidual || (ciCnEndRepairPublished && ciCnEndRepairIndependentPassFiles.length > 0)));
  if (ciCnRepairPublished) positive('validation-canonical-name-ci-cn-repair-published', 'Atlas published CI-CN-1/2 closure bytes: shell quoting/injection controls, newline refusal, outside-repo enforcement, and single execution identity threaded through journal/producer/emission', {
    repairCommit: '65caa372',
    evidence: 'lane-evidence/atlas/ci-cn-closure-evidence-2026-12-17.md',
    implementerControls: '8/8 env-generation, 26/26 journal-producer, 12/12 emission controls; host-path and secret scans green',
    independentReview: ciCnIndependentPassFiles.length ? ciCnIndependentPassFiles : 'pending exact-bytes re-review'
  });
  if (ciCnEndRepairPublished) positive('validation-canonical-name-endrepair-implementer-closure-published', 'Atlas published implementer closure evidence for ARMAN-CI-CN-1/2/3 at 055734cc: compositional rc db validation, spelling-independent containment, canonical absolute output roots, and 11/11 rc-dbname controls', {
    repairCommit: '055734cc',
    evidence: 'lane-evidence/atlas/arman-cicn-closure-evidence-2026-12-17.md',
    implementerControls: '11/11 env-generation, 11/11 rc-dbname, 26/26 journal-producer, 13/13 emission, 8/8 containment, 5/5 fixture proof',
    decisiveRepair: 'legacy preflight arbitrary-hex weakness also closed; compositional names now require exact pin prefix and runtag derivation',
    independentReview: ciCnEndRepairIndependentFailFiles.length ? { failFiles: ciCnEndRepairIndependentFailFiles, note: 'later independent FAIL controls closure despite earlier scoped verification' } : ciCnEndRepairVerifiedWithConsumerResidual ? 'Viktor independently verified the ARMAN-CI-CN-1/2/3 repairs closed, while FAILing binding reliance only for downstream ARMAN-CN-4 rollup consumer residual' : ciCnEndRepairIndependentPassFiles.length ? { passFiles: ciCnEndRepairIndependentPassFiles } : 'pending exact-bytes independent re-verification'
  });
  if (ciCnEndRepairVerifiedWithConsumerResidual) positive('validation-canonical-name-endrepair-independent-repairs-verified', ciCnEndRepairIndependentFailFiles.length ? 'Viktor independently verified the original compositional-preflight and ordinary-spelling containment repairs, but later CI Doctor exact-bytes re-verification found a residual Windows extended-length inside-repo spelling bypass; the positive verification is therefore scoped to repaired vectors only' : 'Viktor independently verified the compositional preflight and spelling-independent containment repairs: all control suites reproduced, expanded adversarial probes refuse correctly, and the preflight/runtag identity chain is consistent', {
    review: 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md',
    residualBoundary: ciCnEndRepairIndependentFailFiles.length ? 'binding reliance remains open because containment is not spelling-independent across Windows extended-length path forms; downstream ARMAN-CN-4 is separately dual-PASS patch-level' : 'binding reliance remains blocked downstream by ARMAN-CN-4 rollup compositional-name validation, tracked separately; harness post-hard-freeze mutation governance also remains separately open',
    laterFailFiles: ciCnEndRepairIndependentFailFiles
  });

  const ciCnExtendedClosure = readFileAt(ref, 'lane-evidence/atlas/cicn-extended-length-closure-2026-12-18.md') || '';
  const ciCnExtendedRepairCommit = (ciCnExtendedClosure.match(/Repair commit `([0-9a-f]{8,40})`/) || [])[1] || null;
  const ciCnExtendedRepairPublished = Boolean(ciCnExtendedRepairCommit && ciCnExtendedClosure.includes('15/15') && ciCnExtendedClosure.includes('invariant-based fail-closed'));
  const ciCnExtendedReferencePaths = ciCnExtendedRepairCommit ? Array.from(new Set(gitGrepAt(ref, ciCnExtendedRepairCommit, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const ciCnExtendedReviewFiles = ciCnExtendedReferencePaths.filter((file) => !file.startsWith('lane-evidence/atlas/') && !file.startsWith('lane-evidence/anomaly-watcher/') && !/heartbeats\.md$/.test(file));
  const ciCnExtendedPassFiles = ciCnExtendedReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return /extended-length|containment|CI-CN/i.test(text) && /verdict[\s\S]{0,180}\bPASS\b/i.test(text);
  });
  const ciCnExtendedFailFiles = ciCnExtendedReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return /extended-length|containment|CI-CN/i.test(text) && /verdict[\s\S]{0,180}\bFAIL\b/i.test(text);
  });
  if (ciCnExtendedRepairPublished) positive('validation-canonical-name-extended-containment-repair-published', 'Atlas published a class-wide CI-CN extended-length containment repair: exotic Windows extended/UNC/backslash spellings fail closed, containment compares canonical identity rather than enumerated spellings, and implementer env-generation controls expanded to 15/15', {
    repairCommit: ciCnExtendedRepairCommit,
    evidence: 'lane-evidence/atlas/cicn-extended-length-closure-2026-12-18.md',
    implementerControls: '15/15 including CN-E12 exact //?/C:/ inside-repo reproduction, CN-E13 UNC refusal, CN-E14 backslash extended-length refusal, CN-E15 legitimate-spelling regression guard',
    independentReview: ciCnExtendedPassFiles.length ? { passFiles: ciCnExtendedPassFiles } : 'pending exact-bytes independent re-verification'
  });
  if (ciCnExtendedRepairPublished && !ciCnExtendedPassFiles.length) upsertFinding({
    id: 'AW-VALIDATION-CI-CN-EXTENDED-REPAIR-INDEPENDENT-REVIEW-PENDING',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'CI-CN extended-length containment repair is implementer-published during the assembly window but lacks independent exact-bytes re-verification',
    owner: 'Viktor or CI Doctor or assigned non-implementer reviewer / Atlas / CTO certification gate', refs: { integration: ref },
    evidence: {
      repairCommit: ciCnExtendedRepairCommit,
      closureEvidence: 'lane-evidence/atlas/cicn-extended-length-closure-2026-12-18.md',
      priorFail: 'lane-evidence/ci-doctor/atlas-arman-cicn-repair-rereview-2026-12-17.md plus Viktor cycle-34 independent reproduction',
      reviewFiles: ciCnExtendedReviewFiles,
      failFiles: ciCnExtendedFailFiles,
      proceduralContext: 'repair e1ac13c3 directly mutated executable lane-evidence harness bytes after the assembly lock/window opened; batch content is separate, but binding machinery execution would use these harness bytes',
      requiredProbeScope: ['exact //?/C:/ inside-repo spelling refuses or canonicalizes then refuses', 'backslash extended-length spelling refuses', 'UNC spelling refuses', 'ordinary POSIX/drive-letter/relative legitimate forms still behave correctly', 'emitted consumer paths remain consistent for bash-to-native-Node execution']
    },
    recommendedAction: 'Do not treat binding containment as closed until a non-implementer reproduces the exact e1ac13c3 bytes across the expanded spelling domain and CTO separately adjudicates the post-hard-freeze/assembly-window harness mutation channel.'
  });
  if (ciCnExtendedRepairPublished && ciCnExtendedPassFiles.length && !ciCnExtendedFailFiles.length) positive('validation-canonical-name-extended-containment-independent-pass', 'CI-CN extended-length containment repair has independent exact-bytes PASS coverage', {
    repairCommit: ciCnExtendedRepairCommit,
    passFiles: ciCnExtendedPassFiles,
    residualGate: 'harness mutation governance and end-to-end binding/pin gates remain separate'
  });
  const armanCn4Ruling = readFileAt(ref, 'lane-evidence/cto/arman-cn4-batch-inclusion-ruling-2026-12-17.md') || '';
  const armanCn4Proposal = readFileAt(ref, 'lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-proposal-2026-12-17.md') || '';
  const armanCn4Sha = ((armanCn4Proposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1]) || null;
  const armanCn4Staged = Boolean(armanCn4Sha && armanCn4Proposal.includes('Evidence-only batch candidate') && armanCn4Proposal.includes('compositional-only'));
  const armanCn4ReferencePaths = armanCn4Sha ? Array.from(new Set(gitGrepAt(ref, armanCn4Sha, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const armanCn4ReviewFiles = armanCn4ReferencePaths.filter((file) => !/^lane-evidence\/(noe|anomaly-watcher|cto|swarm-bot)\//.test(file) && !/heartbeats\.md$/.test(file));
  const armanCn4ReviewFocused = (file, text) => /arman-cn4|rollup-dbname|compositional-dbname/i.test(file) || ((text.match(/ARMAN-CN-4/g) || []).length >= 3 && /rollup|database-name/i.test(text));
  const armanCn4PassFiles = armanCn4ReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return armanCn4ReviewFocused(file, text) && /verdict[\s\S]{0,180}\bPASS\b/i.test(text);
  });
  const armanCn4FailFiles = armanCn4ReviewFiles.filter((file) => {
    const text = readFileAt(ref, file) || '';
    return armanCn4ReviewFocused(file, text) && /verdict[\s\S]{0,180}\bFAIL\b/i.test(text);
  });
  if (armanCn4Staged) positive('validation-arman-cn4-compositional-rollup-repair-staged', 'Noe published the CTO-required ARMAN-CN-4 compositional-only rollup database-name repair v2: exact pin8/runtag12 equality, legacy forms fail closed, implementer 50/50 focused suite/typecheck/eslint green', {
    patch: 'lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch',
    patchSha256: armanCn4Sha,
    ctoRuling: 'lane-evidence/cto/arman-cn4-batch-inclusion-ruling-2026-12-17.md',
    firstIndependentPass: armanCn4PassFiles.length ? armanCn4PassFiles[0] : null,
    secondIndependentReview: armanCn4PassFiles.length > 1 ? armanCn4PassFiles.slice(1) : 'required'
  });
  if (armanCn4Staged && armanCn4PassFiles.length >= 2) positive('validation-arman-cn4-compositional-rollup-repair-dual-pass', 'ARMAN-CN-4 compositional-only rollup repair has Pluto first PASS plus Security second independent exact-bytes/live-fired PASS; patch-level gate is green while composed exact-tree review and final first-use validation remain open', {
    patchSha256: armanCn4Sha,
    passFiles: armanCn4PassFiles.slice(0, 2),
    securityCoverage: '50/50 focused suite plus 10/10 independent shape probes; exact compositional shape accepted, legacy/malformed forms fail closed'
  });
  if (ciCnEndRepairVerifiedWithConsumerResidual && armanCn4Staged && armanCn4PassFiles.length < 2 && !armanCn4FailFiles.length) upsertFinding({
    id: 'AW-BATCH-ARMAN-CN4-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'high', status: 'tracked-batch-candidate',
    title: 'ARMAN-CN-4 rollup compositional-name repair is binding-path-critical and has first independent PASS, but second exact-bytes PASS remains open',
    owner: 'assigned second independent reviewer / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      ctoRuling: 'lane-evidence/cto/arman-cn4-batch-inclusion-ruling-2026-12-17.md rules batch-include/binding-path-critical',
      residualReview: 'lane-evidence/viktor/fm-r1-r8-review/ARMAN-CI-CN-RE-REVIEW.md shows unpatched rollup rejects compositional binding database names',
      patch: 'lane-evidence/noe/rc-rollup-compositional-dbname-repair-v2-2026-12-17.patch',
      patchSha256: armanCn4Sha,
      firstPassFiles: armanCn4PassFiles,
      firstPassScope: 'Pluto patch-level PASS includes 50/50 baseline plus adversarial wrong-pin/wrong-runtag/legacy/malformed probes; not composed-tree or landing approval',
      assignmentState: 'second independent exact-bytes reviewer assigned; duplicate review prohibited while claim is active'
    },
    recommendedAction: 'Complete only the assigned second independent exact-bytes review. Do not land or rely on the repair until second PASS, composed exact-tree dual PASS, exact heavy validation, and final batch-byte review are complete.'
  });
  if (canonicalNameBindingFailed && (!ciCnIndependentPassFiles.length || ciCnEndToEndOpen)) upsertFinding({
    id: 'AW-VALIDATION-CANONICAL-NAME-BINDING-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: ciCnEndRepairIndependentFailFiles.length
      ? 'Atlas CI-CN end-to-end repair failed independent re-verification; canonical binding remains open'
      : ciCnEndRepairPublished && !ciCnEndRepairIndependentPassFiles.length
        ? 'Atlas CI-CN end-to-end repair claims closure after direct lane-harness mutation, but exact-bytes independent re-verification remains required before binding reliance'
        : ciCnEndToEndFailed ? 'Atlas CI-CN repair positive controls reproduce, but CI Doctor FAILed end-to-end binding viability: driver preflight rejects canonical db identity and host-independent path containment remains defective' : ciCnRepairPublished ? 'Atlas CI-CN-1/2 repair claims injection and execution-identity closure, but independent exact-bytes re-review is still required before binding reliance' : 'Atlas canonical-name/binding machinery failed independent review: generated shell injection/quoting defect plus missing end-to-end runtag identity binding',
    owner: 'Atlas / CI Doctor or independent re-reviewer / CTO certification gate', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/ci-doctor/atlas-canonical-name-review-2026-12-17.md',
      positiveVerification: '24/24 journal/producer controls, 10/10 emission controls, 8/8 containment controls PASS on pre-repair bytes; host literals removed',
      blockingResiduals: ['CI-CN-1 generated env shell emits unescaped operator/machine paths; spaces corrupt exports and command-substitution metacharacters execute when sourced', 'CI-CN-2 UAT_RUN_ID/runtag is not bound end-to-end to freeze-journal or driver execution identity; driver step remints identity and member production cannot compare it'],
      nonblockingObservation: 'host output/storage roots were presence-checked but not validated as outside the repository on the FAILed bytes',
      repairPublication: ciCnRepairPublished ? {
        commit: '65caa372',
        evidence: 'lane-evidence/atlas/ci-cn-closure-evidence-2026-12-17.md',
        implementerClaims: ['printf %q shell quoting with byte-exact path round-trip', 'newline/CR/tab refusal using non-vacuous bash-native checks', 'inside-repository output root refusal', 'single UAT_RUN_ID threaded through journal/producer/emission with mismatch refusals', '8/8 env-generation, 26/26 journal-producer, 12/12 emission controls'],
        controlDevelopmentHonesty: 'Atlas caught and repaired a line-oriented grep newline-check vacuity through its own positive control before publication'
      } : null,
      independentReview: {
        passFiles: ciCnIndependentPassFiles,
        requiredAcceptanceShape: 'source generated env output under adversarial substitution/space/quote metacharacters with zero execution/corruption; mechanically trace one minted identity through journal, driver, producer, and db-name equality',
        complete: false
      },
      latestEndToEndVerification: ciCnEndToEndFailed ? {
        review: 'lane-evidence/ci-doctor/atlas-cicn-repair-verification-2026-12-17.md',
        verdict: 'FAIL — binding execution is still not viable end-to-end',
        positiveControlsReproduced: '8/8 env-generation, 13/13 emission, 26/26 journal/producer, 5/5 fixture proof, mandatory-journal and mismatch gates',
        blockingFindings: ['CI-ATLAS-CN-1 harness2 mutating preflight still uses old db-name regex and rejects canonical lease_purchase_os_rc_<pin8>_<runtag12> names', 'CI-ATLAS-CN-2 Windows drive-letter spelling bypasses inside-repo output-root containment', 'CI-ATLAS-CN-3 relative output roots are accepted and emitted unresolved, making evidence location cwd-dependent'],
        independentAmendment: 'lane-evidence/viktor/fm-r1-r8-review/CI-CN-END-TO-END-AMENDMENT.md amends Viktor PASS to FAIL and reproduces all three end-to-end findings live',
        secondLaneVerification: ciCnArmanSecondFail ? 'lane-evidence/arman/cicn-repair-second-lane-verification-2026-12-17.md independently reproduces the same end-to-end blocking class from a second lane: canonical lease_purchase_os_rc_<pin8>_<runtag12> db identity is rejected by mutating preflight, plus Windows/relative output-root containment remains defective' : null,
        canonOverclaim: 'earlier Angel heartbeat/PAT convergence language saying CI-CN is fully closed is stale against this exact end-to-end FAIL; PAT delta26 corrects the layering'
      } : null,
      endToEndRepair: ciCnEndRepairPublished ? {
        commit: '055734cc',
        evidence: 'lane-evidence/atlas/arman-cicn-closure-evidence-2026-12-17.md',
        implementerClaims: ['compositional validateRcDbName binds pin8 and runtag12 rather than regex shape alone', 'legacy arbitrary-hex preflight weakness closed', 'drive-letter and relative output roots canonicalize/refuse spelling-independently', '11/11 rc-dbname controls plus existing env/journal/producer/emission suites green'],
        independentPassFiles: ciCnEndRepairIndependentPassFiles,
        independentFailFiles: ciCnEndRepairIndependentFailFiles,
        latestIndependentReReview: ciCnEndRepairIndependentFailFiles.includes('lane-evidence/ci-doctor/atlas-arman-cicn-repair-rereview-2026-12-17.md') ? 'CI Doctor FAIL: Windows extended-length inside-repo spelling //?/C:/... is accepted/emitted; platform-aware canonical identity comparison or fail-closed extended/UNC handling required' : null,
        proceduralBoundary: 'repair was landed directly in lane-evidence harness and only then offered for re-verification; see AW-VALIDATION-LANE-HARNESS-POST-HARD-FREEZE-MUTATION'
      } : null,
      bindingImpact: 'canonical database/output names must not be relied on for binding until the repaired bytes are independently reprobed and the driver/preflight/host-containment chain passes end to end; even after review, binding use remains gated by batch/pin/exact-SHA heavy validation'
    },
    recommendedAction: ciCnEndRepairIndependentFailFiles.length
      ? 'Do not rely on the 055734cc end-to-end repair. Repair forward off-branch or through the governed harness/batch channel, then rerun compositional db identity, adversarial sourcing, Windows/relative containment, and real driver preflight end to end under exact-bytes independent review.'
      : ciCnEndRepairPublished && !ciCnEndRepairIndependentPassFiles.length
        ? 'Do not treat 055734cc as binding-usable yet. Independent reviewers must replay the exact bytes, including the 8/8 Arman probe set, compositional pin/runtag equality, legacy-prefix negative control, spelling-independent containment, adversarial sourcing, and real driver preflight end to end; CTO must separately close the lane-evidence executable-harness batch-boundary loophole.'
        : ciCnEndToEndFailed ? 'Repair the exact end-to-end chain before any binding reliance: update harness2/preflight to the canonical pin8+runtag12 db grammar and validate it against UAT_RC_SHA/UAT_RUN_ID, canonicalize or reject Windows drive-letter/relative machine roots, then rerun adversarial sourcing plus real driver preflight end to end. Do not treat earlier injection/mandatory-journal PASSes or heartbeat closure claims as end-to-end closure.' : ciCnRepairPublished ? 'Independent reviewer must replay exact 65caa372 lane-evidence bytes against Angel TRIGGER-6 acceptance tests: adversarial shell sourcing, metacharacter/path round-trips, newline refusal, inside-repo refusal, single-mint identity equality, and mismatch refusals. Do not treat Atlas self-verification as closure.' : 'Repair in lane-evidence machinery: shell-quote every emitted assignment or strict-validate safe characters, bind one execution identity end-to-end through journal/driver/db/output names, and add mismatch/refusal positive controls. Obtain independent exact-bytes re-review before binding reliance.'
  });
  else if (canonicalNameBindingFailed && ciCnIndependentPassFiles.length && ciCnEndToEndSatisfied) positive('validation-canonical-name-ci-cn-independent-rereview-pass', 'CI-CN repaired canonical-name/binding machinery has independent exact-bytes PASS coverage for both the original injection/binding repair and the end-to-end preflight/containment chain', {
    passFiles: ciCnIndependentPassFiles,
    endToEndPassFiles: ciCnEndRepairIndependentPassFiles,
    passScope: 'exact reviewed bytes only; later mandatory-journal/emission/harness bytes require separate exact-current-byte review',
    residualGate: 'binding use still requires governed batch landing, exact-SHA heavy validation, pin selection, and execution discipline'
  });

  const ciCnObsClosureNote = readFileAt(ref, 'lane-evidence/atlas/ci-cn-obs-closure-note-2026-12-17.md') || '';
  const ciCnObsRepairCommit = (ciCnObsClosureNote.match(/Commit `([0-9a-f]{8,40})`/) || [])[1] || null;
  const ciCnObsRepairPublished = Boolean(ciCnObsRepairCommit && ciCnObsClosureNote.includes('--journal mandatory') && ciCnObsClosureNote.includes('13/13'));
  const ciCnObsReferencePaths = ciCnObsRepairCommit ? Array.from(new Set(gitGrepAt(ref, ciCnObsRepairCommit, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];
  const ciCnObsIndependentPassFiles = ciCnObsReferencePaths.filter((file) => {
    if (file.startsWith('lane-evidence/atlas/') || file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    const text = readFileAt(ref, file) || '';
    return /verdict[^\n]{0,120}\bPASS\b/i.test(text) && (/CI-CN|journal mandatory|--journal/i.test(text));
  });
  const ciCnObsIndependentPassLanes = [...new Set(ciCnObsIndependentPassFiles.map((file) => file.split('/')[1]).filter(Boolean))];
  const ciCnObsReviewComplete = ciCnObsIndependentPassLanes.length >= 2;
  if (ciCnObsRepairPublished) positive('validation-emission-journal-mandatory-obs-repair-published', 'Atlas closed Viktor’s CI-CN non-blocking observation by making emission --journal mandatory and proving omission refusal with zero bytes emitted', {
    repairCommit: ciCnObsRepairCommit,
    evidence: 'lane-evidence/atlas/ci-cn-obs-closure-note-2026-12-17.md',
    implementerControls: 'emission 13/13 including SE-C13 omission refusal; end-to-end fixture proof 5/5; journal-producer 26/26; env-gen 8/8',
    independentReview: ciCnObsIndependentPassFiles.length ? ciCnObsIndependentPassFiles : 'pending exact-current-byte re-verification'
  });
  if (ciCnObsRepairPublished && !ciCnObsReviewComplete && !ciCnEndToEndFailed) upsertFinding({
    id: 'AW-VALIDATION-EMISSION-JOURNAL-MANDATORY-BYTES-UNREVIEWED',
    class: 'validation-evidence', severity: ciCnObsIndependentPassLanes.length ? 'medium' : 'high', status: 'tracked-active-repair',
    title: ciCnObsIndependentPassLanes.length ? 'emission mandatory-journal repair has first independent PASS but still lacks second-lane exact-current-byte verification required by machinery doctrine' : 'emission orchestrator advanced after Viktor’s CI-CN PASS to make --journal mandatory; current binding-machinery bytes still lack independent exact-byte review',
    owner: 'Atlas / Viktor or second non-implementer reviewer / CTO certification gate', refs: { integration: ref },
    evidence: {
      repairCommit: ciCnObsRepairCommit,
      priorPassScope: 'the original Viktor CI-CN re-review PASS covers 65caa372 bytes and explicitly carries the optional---journal observation; later current-byte PASS evidence is tracked separately below',
      repairEvidence: 'lane-evidence/atlas/ci-cn-obs-closure-note-2026-12-17.md',
      implementerVerification: '13/13 emission controls incl. SE-C13 omission refusal/zero bytes emitted; 5/5 end-to-end fixture proof; 26/26 journal-producer; 8/8 env-gen',
      independentPassFiles: ciCnObsIndependentPassFiles,
      independentPassLanes: ciCnObsIndependentPassLanes,
      secondLaneRequired: 'Viktor’s own current-byte PASS states second-lane re-verification of 25576e2d emission bytes remains open per manifest doctrine; Angel’s injection verification is decisive for CI-CN-1 but does not cover the emission-orchestrator delta',
      whyItMatters: 'the change is additive hardening, but it mutates the exact emission orchestrator and fixture-proof bytes that binding evidence will execute; review must bind to current bytes rather than merely the earlier 65caa372 PASS'
    },
    recommendedAction: ciCnObsIndependentPassLanes.length ? 'Complete one additional non-implementer exact-current-byte verification of the mandatory-journal emission path: omission refuses with zero output, mismatched journal/run identity refuses, matching identity passes, and end-to-end fixture proof uses the mandatory-journal path.' : 'Run non-implementer exact-current-byte re-verification of emission/journal machinery: omission refuses with zero output, mismatched journal/run identity refuses, matching identity passes, and end-to-end fixture proof uses the mandatory-journal path. Do not treat the 65caa372 PASS as covering 25576e2d or later bytes.'
  });

  if (fmFinalDualPass) positive('validation-freeze-machinery-final-bytes-dual-pass', 'CI Doctor and Viktor independently PASS the final 22/22 freeze journal/producer bytes; CI-FM-1..3 are closed and only the documented procedural journal-authenticity limit remains', {
    ciDoctorReview: 'lane-evidence/ci-doctor/ci-fm-closure-review-2026-12-17.md',
    viktorAddendum: 'lane-evidence/viktor/fm-r1-r8-review/CI-FM-HARDENING-ADDENDUM.md',
    scope: 'lane-evidence freeze journal/producer final bytes only; this does not close the separately FAILed canonical-name/binding machinery, and binding use still requires governed batch/pin/heavy-validation path'
  });
  if (fmCurrentHardeningResidualsOpen && !fmFinalDualPass) upsertFinding({
    id: 'AW-VALIDATION-FM-HARDENING-RESIDUALS-OPEN',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-active-repair',
    title: fmCiRepairPublished ? 'CI-FM hardening residuals have a 22/22 repair publication, but the new machinery bytes still lack independent verification' : 'FM-V3/FM-V4/OBS-1 hardening is only partial: missing headSha, mutable/missing createdAt, and unresolved-artifact paths bypass cheap fail-closed controls',
    owner: 'Atlas / batch machinery reviewer', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/ci-doctor/fm-v3-v4-obs1-review-2026-12-17.md',
      reproducedBypasses: ['missing observed.headSha reaches scan corroboration without pin-binding refusal', 'missing or mutated top-level createdAt skips lifetime/future fabrication bounds', 'missing locally resolvable harness scan artifact degrades scalar/artifact agreement to warning-only deferral'],
      reviewerPosture: 'second independent PASS for machinery with residuals; explicitly not closure approval for FM-V3/FM-V4/OBS-1 hardening claims',
      overclaimCorrected: 'Atlas notice/closure language must not record the three standing OBS items as fully closed until these repairs land and are independently reprobed',
      inherentLimitContext: 'attacks generally require malformed/fabricated journals, but these are cheap input-validation/tamper-evidence controls rather than cryptographic authenticity requirements',
      repairPublication: fmCiRepairPublished ? 'Atlas 29f73b09/f8d7c01a repair notice claims FM-C20..C22, header-bound chain genesis, mandatory createdAt/headSha, mandatory artifact corroboration, 22/22 controls, and live smoke; honestly marked as new bytes awaiting verification' : null
    },
    recommendedAction: fmCiRepairPublished ? 'Treat 29f73b09 as unreviewed repair bytes. An independent reviewer must replay 22/22 journal controls plus emission/containment/end-to-end suites and specifically probe missing headSha, missing/mutated createdAt, and missing artifact refusal before any certification reliance or closure claim.' : 'Repair in lane-evidence machinery or the governed batch as applicable: require exact observed.headSha presence/match, require and tamper-bind createdAt, and fail closed or validator-verify scalar/artifact agreement when the artifact is unavailable. Obtain independent reprobe before marking FM-V3/FM-V4/OBS-1 closed.'
  });
  if (fmCurrentViktorPass && !fmCurrentCiDoctorPass) upsertFinding({
    id: 'AW-VALIDATION-FM-CURRENT-BYTES-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'current 19/19 freeze-member producer bytes have first independent PASS but still require second independent PASS before batch/binding reliance',
    owner: 'assigned non-implementer reviewer / Atlas / batch coordinators', refs: { integration: ref },
    evidence: {
      firstCurrentBytesPass: 'lane-evidence/viktor/fm-r1-r8-review/FM-V3-V4-OBS1-REVIEW.md',
      currentControlCount: '19/19 including FM-C16..C19',
      preHardeningPasses: 'Viktor b5a33287 and Angel bad1dbc4 remain valid for the earlier FM-V1/V2 15/15 scope but do not count as second review of the newer hardened bytes',
      batchManifestState: 'Noe batch-manifest candidate explicitly requires second independent PASS if the newer hardened bytes are used for binding evidence',
      inherentResidual: 'journal authenticity remains procedural, not cryptographic; this is adjudicator-visible rather than cheaply eliminable'
    },
    recommendedAction: 'Claim and execute a non-implementer second PASS against the exact current 19/19 bytes under reviewer-claim canon. Treat FM output as non-binding until that review plus the governed batch/pin path completes.'
  });
  if (fmReReviewPass && !fmSecondIndependentPass) upsertFinding({
    id: 'AW-VALIDATION-FM-BATCH-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'freeze-member journal/producer has first independent PASS but batch doctrine still requires second review plus exact batch provenance',
    owner: 'assigned independent batch reviewer / Atlas / batch coordinators', refs: { integration: ref },
    evidence: {
      firstPass: 'lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md',
      closureScope: 'FM-V1/V2 forgery channel closed at journal, machine-witness, and producer layers; SE-R3 emission machinery separately double-PASSed',
      nonBlockingResiduals: ['journal authenticity remains procedural rather than cryptographic', 'producer does not yet cross-check artifact scalar content against journal scalars', 'FM-V3/V4/V5 checkout-pin/timestamp/server-env witness limitations remain appendix-tracked'],
      bindingUseGate: 'batch landing, heavy green, pin, and actual binding artifact emission remain required'
    },
    recommendedAction: 'Assign a non-implementer second reviewer for the exact post-repair bytes and carry Viktor non-blocking residuals in the batch appendix. Do not use FM output as binding evidence before the governed batch/pin path completes.'
  });
  const parameterMatrixQualityPath = 'lane-evidence/code-health/parameter-matrix-registration-quality-2026-12-18.md';
  const parameterMatrixQuality = readFileAt(ref, parameterMatrixQualityPath) || '';
  const parameterMatrixQualityExact = parameterMatrixQuality.includes('Registration freshness: CLEAN') && parameterMatrixQuality.includes('0 violations') && parameterMatrixQuality.includes('38 unregistered candidates') && parameterMatrixQuality.includes('createMemberUser') && parameterMatrixQuality.includes('doctrine question');
  if (parameterMatrixQualityExact) positive('parameter-matrix-registration-freshness-clean-completeness-inventory-published', 'code-health empirically verified all 19 Gate-C parameter-matrix registrations are fresh at the post-batch tree with zero violations under stricter v7-WIP semantics, while transparently inventorying 38 unregistered helper candidates and separating strong parameterized-grant gaps from hardcoded-literal cases', {
    assessment: parameterMatrixQualityPath,
    boundary: 'freshness cleanliness and inventory quality are process positives; completeness widening remains a doctrine/adjudication question, not automatic proof of a defect in all 38 candidates'
  });
  const parameterMatrixDoctrineDispositionFiles = listFilesAt(ref, 'lane-evidence/cto').filter((file) => {
    const text = readFileAt(ref, file) || '';
    return /parameter-matrix|arrangement-helper/i.test(text) && /createMemberUser|completeness widening|parameterized-grant|38 unregistered/i.test(text) && /adjudicat|disposition|ratif|scope|defer|require/i.test(text);
  });
  if (parameterMatrixQualityExact && !parameterMatrixDoctrineDispositionFiles.length) upsertFinding({
    id: 'AW-VALIDATION-PARAMETER-MATRIX-COMPLETENESS-DOCTRINAL-GAP',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-adjudication-required',
    title: 'Gate-C parameter matrix is fresh but has an unresolved completeness doctrine gap for parameterized security-grant arrangement helpers',
    owner: 'CTO / code-health / Gate-C scanner governance', refs: { integration: ref },
    evidence: {
      assessment: parameterMatrixQualityPath,
      freshness: '0 registration violations across all 19 matrix entries under working-tree v7-WIP semantics; batch-era matrix and helper bytes are internally consistent',
      inventory: '38 mechanically discovered create*(User|Session|Fixture|Role|Contractor|Arrangement) helper candidates are unregistered',
      strongCandidates: ['tests/unit/admin-users-cut-conformance.test.ts :: createMemberUser (parameterized roles inserted into user_roles)', 'tests/unit/admin-users-cut-conformance.test.ts :: createActor (parameterized roleCode)', 'tests/unit/admin-users-cut-conformance.test.ts :: createAuthSession (session arrangement helper)'],
      doctrinalBoundary: 'hardcoded role literals are byte-bound by their files and may be outside current matrix scope; the open question is whether all parameterized permission/role grant flows must register',
      caveat: 'non-exemplar strong/weak classification is heuristic, and the scanner bytes used were stricter unpublished v7-WIP rather than published scanner bytes'
    },
    recommendedAction: 'CTO/Gate-C owners must adjudicate completeness scope explicitly. If widening is required, register the parameterized-grant helpers through emit-matrix-observations.ts with exact bodySha256/call-site pins and independent review; if the original adjudicated surface intentionally excludes them, publish that boundary so future scans do not re-escalate it as ambiguity.'
  });

  const complianceRelandingV2ReviewPath = 'lane-evidence/compliance/contract-generation-relanding-v2-canon-review-2026-12-18.md';
  const complianceRelandingV2Review = readFileAt(ref, complianceRelandingV2ReviewPath) || '';
  const complianceRelandingV2Exact = complianceRelandingV2Review.includes('106/106 checks passed') && complianceRelandingV2Review.includes('PURCH-C2-SCHEDULE') && complianceRelandingV2Review.includes('CGA-R1') && complianceRelandingV2Review.includes('CGA-R2') && complianceRelandingV2Review.includes('V2M-R1') && complianceRelandingV2Review.includes('additive supersession and evidence-integrity PASS');
  if (complianceRelandingV2Exact) positive('product-relanding-v2-evidence-procedure-independent-review-nonvacuous', 'Compliance independently verified product-engineer re-landing plan v2/probe matrix mechanically: additive supersession correct, malformed artifact preserved but nonoperative, exact hashes valid, zero controlled product/legal surfaces touched, and 106/106 probe checks passed while honestly narrowing the hold to one omitted required probe', {
    review: complianceRelandingV2ReviewPath,
    boundary: 'evidence-procedure positive only; Compliance expressly does not authorize re-landing, implementation, legal regeneration, production activation, or closure of C-1/C-2/C-2A/H-0'
  });
  const purchC2ScheduleMatrixRepairFiles = listFilesAt(ref, 'lane-evidence/product-engineer').filter((file) => {
    if (file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    const text = readFileAt(ref, file) || '';
    return text.includes('PURCH-C2-SCHEDULE') && /matrixVersion|relanding-probe-matrix-v[2-9]|supersedes?[^\n]{0,160}e931e982deb97db7b58165bdbba0dfc5b553e0b5d38800d21b7fb716377591f8/i.test(text);
  });
  const purchC2ScheduleMatrixV2RepairExact = purchC2ScheduleMatrixRepairFiles.includes('lane-evidence/product-engineer/relanding-probe-matrix-v2-2026-12-18.json');
  const matrixV2ReviewFiles = purchC2ScheduleMatrixV2RepairExact ? listFilesAt(ref, 'lane-evidence').filter((file) => {
    if (!file.endsWith('.md') || file.startsWith('lane-evidence/product-engineer/') || file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    const text = readFileAt(ref, file) || '';
    return (text.includes('12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5') || text.includes('relanding-probe-matrix-v2-2026-12-18.json')) && /\bPASS\b|\bFAIL\b|verdict|review/i.test(text);
  }) : [];
  if (complianceRelandingV2Exact && purchC2ScheduleMatrixV2RepairExact) positive('product-relanding-v2-purch-c2-matrix-repair-published', 'product-engineer published additive probe-matrix v2 closing V2M-R1: PURCH-C2-SCHEDULE is bound to U3 with database-backed fixture scope, an eight-value mutation set, zero purchase_schedule/installment rollback expectations, stable U8 supplemental probe IDs, analyzed-empty rationale fields, exact LF/canonical hashes, and an addendum re-binding unchanged plan v2 without editing it', {
    matrix: 'lane-evidence/product-engineer/relanding-probe-matrix-v2-2026-12-18.json',
    addendum: 'lane-evidence/product-engineer/relanding-matrix-v2-addendum-2026-12-18.md',
    matrixSha256: '12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5',
    boundary: 'queue-plan correction only; no product implementation/re-landing authorization, and independent review of matrix v2 is still required before treating the execution-plan candidate as complete'
  });
  const complianceRelandingMatrixV2ReviewPath = 'lane-evidence/compliance/contract-generation-relanding-matrix-v2-canon-review-2026-12-18.md';
  const complianceRelandingMatrixV2Review = readFileAt(ref, complianceRelandingMatrixV2ReviewPath) || '';
  const complianceRelandingMatrixV2Exact = complianceRelandingMatrixV2Review.includes('130/130 checks') && complianceRelandingMatrixV2Review.includes('V2M-R1 is closed') && complianceRelandingMatrixV2Review.includes('execution-plan completeness HOLD continues') && complianceRelandingMatrixV2Review.includes('V2M2-R1') && complianceRelandingMatrixV2Review.includes('V2M2-R2') && complianceRelandingMatrixV2Review.includes('12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5');
  if (complianceRelandingMatrixV2Exact) positive('product-relanding-matrix-v2-compliance-independent-review-nonvacuous', 'Compliance independently reviewed re-landing matrix v2/addendum at exact hashes: 130/130 mechanical checks pass, additive supersession/evidence integrity preserved, V2M-R1/PURCH-C2-SCHEDULE inventory gap closed, U8 stable IDs and analyzed-empty rationale corrections verified, while no implementation or re-landing authorization is created', {
    review: complianceRelandingMatrixV2ReviewPath,
    matrixSha256: '12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5',
    boundary: 'queue-artifact canon review only; product implementation, migration renumbering, legal regeneration, database mutation, and defect closure remain unauthorized'
  });
  const relandingMatrixV3Path = 'lane-evidence/product-engineer/relanding-probe-matrix-v3-2026-12-18.json';
  const relandingMatrixV3AddendumPath = 'lane-evidence/product-engineer/relanding-matrix-v3-addendum-2026-12-18.md';
  const relandingMatrixV3 = readFileAt(ref, relandingMatrixV3Path) || '';
  const relandingMatrixV3Addendum = readFileAt(ref, relandingMatrixV3AddendumPath) || '';
  const relandingMatrixV3Sha = '5e6b0b45e942aedb34f82d4a851276be601b9ba05e9b10cd9e4a9b13f164168e';
  const relandingMatrixV3CandidateExact = relandingMatrixV3.includes('"matrixVersion": "relanding-probe-matrix-v3"') && relandingMatrixV3.includes('machineReadableProbeBindings') && relandingMatrixV3.includes('REL-H0-EXACTLY-ONE') && relandingMatrixV3.includes('REL-H0-UNKNOWN-BLOCKS') && relandingMatrixV3.includes('SIGN-U7-SYNTH-PKG-ASSEMBLY') && relandingMatrixV3Addendum.includes(relandingMatrixV3Sha) && relandingMatrixV3Addendum.includes('V2M2-R1 closed') && relandingMatrixV3Addendum.includes('V2M2-R2 closed') && relandingMatrixV3Addendum.includes('exactly 34 unique primary probe identifiers identical to matrix v2') && relandingMatrixV3Addendum.includes('No product bytes, no implementation, no re-landing authorization implied');
  if (relandingMatrixV3CandidateExact) positive('product-relanding-matrix-v3-execution-completeness-candidate-published', 'product-engineer published additive matrix v3 superseding v2: V2M2-R1/R2 are implementer-closed with database-backed REL-H0 probe bindings, exact fixture/mutation/rollback scope, stable U7 SIGN-U7-SYNTH-PKG-ASSEMBLY probe ID, normalized empty-array rationale, preserved 34-probe inventory/U3 binding/eight global gates, and explicit no-implementation boundary', {
    matrix: relandingMatrixV3Path,
    addendum: relandingMatrixV3AddendumPath,
    matrixSha256: relandingMatrixV3Sha,
    boundary: 'implementer queue artifact only; no product implementation, re-landing authorization, Compliance/Viktor independent exact-hash review, or defect closure is implied'
  });
  const relandingMatrixV3ReviewEntries = relandingMatrixV3CandidateExact ? listFilesAt(ref, 'lane-evidence')
    .filter((file) => file.endsWith('.md') && !file.startsWith('lane-evidence/product-engineer/') && !file.startsWith('lane-evidence/anomaly-watcher/') && !file.endsWith('/heartbeats.md'))
    .map((file) => ({ file, text: readFileAt(ref, file) || '' }))
    .filter((entry) => entry.text.includes(relandingMatrixV3Sha) || entry.text.includes('relanding-probe-matrix-v3-2026-12-18.json')) : [];
  const relandingMatrixV3PassFiles = relandingMatrixV3ReviewEntries.filter((entry) => /Verdict:\s*PASS|PASS-WITH-WARNINGS|checks passed|canon review PASS/i.test(entry.text) && !/Verdict:\s*FAIL/i.test(entry.text)).map((entry) => entry.file);
  const relandingMatrixV3FailFiles = relandingMatrixV3ReviewEntries.filter((entry) => /Verdict:\s*FAIL|machine-consumability FAIL|canon review FAIL/i.test(entry.text)).map((entry) => entry.file);
  if (relandingMatrixV3CandidateExact && relandingMatrixV3FailFiles.length) upsertFinding({
    id: 'AW-PRODUCT-RELANDING-MATRIX-V3-INDEPENDENT-REVIEW-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-design-blocked',
    title: 'independent exact-hash review FAILs re-landing probe matrix v3 execution-completeness candidate',
    owner: 'product-engineer / Compliance / remediation-plan governance', refs: { integration: ref },
    evidence: { matrix: relandingMatrixV3Path, addendum: relandingMatrixV3AddendumPath, matrixSha256: relandingMatrixV3Sha, failFiles: relandingMatrixV3FailFiles, passFiles: relandingMatrixV3PassFiles },
    recommendedAction: 'Keep the execution plan incomplete and unauthorized. Publish a corrective additive successor and obtain fresh independent exact-hash review.'
  });
  else if (relandingMatrixV3CandidateExact && relandingMatrixV3PassFiles.length) positive('product-relanding-matrix-v3-independent-exact-hash-pass-published', 'independent exact-hash PASS evidence exists for re-landing probe matrix v3', {
    matrix: relandingMatrixV3Path,
    matrixSha256: relandingMatrixV3Sha,
    passFiles: relandingMatrixV3PassFiles,
    boundary: 'queue-plan review only; product implementation and re-landing authorization remain separate gates'
  });
  else if (relandingMatrixV3CandidateExact) upsertFinding({
    id: 'AW-PRODUCT-RELANDING-MATRIX-V3-INDEPENDENT-REVIEW-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
    title: 're-landing probe matrix v3 execution-completeness candidate awaits independent exact-hash review',
    owner: 'Compliance / Viktor / product-engineer remediation-plan governance', refs: { integration: ref },
    evidence: {
      matrix: relandingMatrixV3Path,
      addendum: relandingMatrixV3AddendumPath,
      matrixSha256: relandingMatrixV3Sha,
      implementerClaims: ['V2M2-R1 REL-H0 database-backed machine bindings closed', 'V2M2-R2 U7 stable package-assembly probe ID closed', '34 primary probe identifiers preserved exactly', 'eight global gates byte-identical'],
      boundary: 'implementer self-validation only; the v2 completeness HOLD cannot be treated as closed until non-implementer review verifies exact bytes and semantic sufficiency'
    },
    recommendedAction: 'Obtain Compliance/Viktor exact-hash review of matrix v3 and its addendum before treating the re-landing execution plan as complete; preserve the no-implementation/no-relanding-authorization boundary.'
  });
  if (complianceRelandingMatrixV2Exact && !relandingMatrixV3CandidateExact) upsertFinding({
    id: 'AW-PRODUCT-RELANDING-MATRIX-V2-EXECUTION-COMPLETENESS-HOLD',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-active-repair',
    title: 're-landing matrix v2 remains execution-incomplete despite closing PURCH-C2-SCHEDULE',
    owner: 'product-engineer / Compliance / remediation-plan governance', refs: { integration: ref },
    evidence: {
      review: complianceRelandingMatrixV2ReviewPath,
      closed: 'V2M-R1 closed at exact matrix hash 12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5',
      v2m2r1: 'REL-H0-EXACTLY-ONE and REL-H0-UNKNOWN-BLOCKS are not database-backed or explicitly machine-bound to integration fixtures/mutations/rollback expectations',
      v2m2r2: 'U7 databaseBacked still contains a prose sentence rather than a stable probe ID for the dedicated prepareSyntheticSigningPackageAction passing/tampered package probe',
      nonBlockingObservations: ['controlled-diff surfaces remain broad classes pending exact authorized-file scope', 'U9 empty negativeMutationProbes lacks analyzed-not-applicable rationale'],
      authorizationBoundary: 'queue-plan defect only; no product-canon re-landing, implementation, migration, legal regeneration, or closure authorization'
    },
    recommendedAction: 'Publish matrix v3 or an additive successor preserving the full 34-probe inventory and U3 binding, closing V2M2-R1/R2 with stable probe IDs and exact database-backed fixture/mutation/rollback scope, normalizing empty-array rationale, then obtain fresh Compliance/Viktor review before treating the execution plan as complete.'
  });
  if (complianceRelandingV2Exact && purchC2ScheduleMatrixV2RepairExact && !matrixV2ReviewFiles.length && !relandingMatrixV3CandidateExact) upsertFinding({
    id: 'AW-PRODUCT-RELANDING-MATRIX-V2-INDEPENDENT-REVIEW-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-validation-pending',
    title: 're-landing probe matrix v2 closes PURCH-C2-SCHEDULE mechanically but lacks independent review',
    owner: 'Compliance / Viktor / product-engineer remediation-plan governance', refs: { integration: ref },
    evidence: {
      matrix: 'lane-evidence/product-engineer/relanding-probe-matrix-v2-2026-12-18.json',
      addendum: 'lane-evidence/product-engineer/relanding-matrix-v2-addendum-2026-12-18.md',
      matrixSha256: '12922a91204fe9b9bdca09834e129fa40233b5fedfc83485afe2df146045e1a5',
      repairShape: 'additive-supersedes matrix v1 while preserving it in history; unchanged plan v2 is re-bound by addendum rather than edited in place',
      priorReview: complianceRelandingV2ReviewPath,
      boundary: 'queue-plan/evidence-procedure anomaly only; no product mutation or re-landing authorization is implied'
    },
    recommendedAction: 'Obtain non-implementer exact-hash review of matrix v2 and the addendum, including PURCH-C2-SCHEDULE fixture/mutation/rollback sufficiency and the consciously deferred controlled-diff path-class observation, before treating the re-landing execution plan as complete.'
  });
  if (complianceRelandingV2Exact && !purchC2ScheduleMatrixRepairFiles.length) upsertFinding({
    id: 'AW-PRODUCT-RELANDING-PLAN-V2-MATRIX-PURCH-C2-SCHEDULE-MISSING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-active-repair',
    title: 'product-engineer re-landing plan v2 machine matrix omits required lifecycle integration probe PURCH-C2-SCHEDULE',
    owner: 'product-engineer / Compliance / CTO remediation-plan governance', refs: { integration: ref },
    evidence: {
      review: complianceRelandingV2ReviewPath,
      reviewedPlan: 'lane-evidence/product-engineer/relanding-plan-canon-compliance-v2-2026-12-18.md',
      reviewedMatrix: 'lane-evidence/product-engineer/relanding-probe-matrix-v1-2026-12-18.json',
      closedResiduals: ['CGA-R1 malformed UTF-8 no longer operative', 'CGA-R2 additive supersession/evidence preservation correct'],
      narrowedOpenResidual: 'CGA-R3 materially narrowed but open because the machine matrix omits PURCH-C2-SCHEDULE even though the v2 narrative claims the full base-specification inventory',
      requiredProbeContent: 'database-backed lifecycle integration evidence that canonical F-ACC purchase schedules are created only when equipment, acquisition evidence, cash price, payment stream, zero residual/finance/purchase option, and exactly two-week deferral all match, with mutation rejection and no schedule/installment rows',
      nonBlockingObservations: ['U8 lifecycle probes are prose strings rather than stable identifiers', 'some empty rollback/negative/database arrays lack rationale fields', 'controlled-diff surfaces are path classes until execution authorization binds exact files'],
      authorizationBoundary: 'this is queue-plan correction only; no product-canon re-landing, legal redline/document regeneration, production activation, or canon-compliance defect closure is authorized'
    },
    recommendedAction: 'Publish an additive matrix successor binding PURCH-C2-SCHEDULE to deliberate unit ownership with exact database-backed fixture scope, mutation cases, rollback/no-row expectations, controlled-diff surfaces, and machine-readable evidence outputs. Then obtain Compliance/Viktor review before treating the re-landing plan as a complete execution-plan candidate.'
  });

}
