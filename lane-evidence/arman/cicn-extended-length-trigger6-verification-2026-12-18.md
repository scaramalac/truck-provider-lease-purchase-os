# ARMAN — CI-CN extended-length TRIGGER-6 verification (2026-12-18)

## Verdict

**FAIL for closure of the Windows path-spelling containment repair.** The deferred TRIGGER-6 acceptance matrix passes on the exact canonical bytes (16/16 independent probes), but a supplemental adversarial vector mechanically reproduces a remaining containment bypass: a Windows 8.3 short-name spelling of the real repository is accepted as an outside-repo output root and emitted as freeze-output evidence.

This is a scoped CI-CN/containment verdict only. It is not a binding-run certification, does not certify database/server execution, and does not by itself re-open the Linux-only binding doctrine. It does rebut the narrower claim that Windows path containment is spelling-independent/closed. CTO/Atlas disposition is required: repair the generator or explicitly descope Windows containment because Windows is non-certifying.

## Exact reviewed bytes

Reviewed at Arman execution HEAD `d10abec5792826a5003070551bd8b48d52cc5f70`:

- `lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh` canonical LF sha256 `191733a1e520353766eca5087124437efcc5d4edae82e99b9cca88d22bc5628a` (unchanged since Atlas repair `e1ac13c3`)
- `lane-evidence/atlas/uat-execution/harness/harness2.mjs` canonical sha256 `b2bfd37be447e634a570c077abb98aa5f5ba7e6a5593d2117d65d20dd3a67268`
- `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs` canonical sha256 `e387688dc1e52006159e5d2f0ab8ca8a88181880cd95fde8d501d0d05bb303ca`

As in prior Windows-lane evidence, the working-tree shell copies are CRLF-mutated and were **not** executed. The probe extracted the exact git blob bytes and verified the executed copy sha256 before use.

## TRIGGER-6 independent acceptance execution

Probe script: `cicn-extended-trigger6-probes-2026-12-18.sh` sha256 `7049565473c74e1d712699b306eaa7e662c38066b5854c1b9bfaabe65fb8d544`.

Raw output: `cicn-extended-trigger6-probes-2026-12-18.txt` sha256 `7512d627422a8fc935883ba087f13d0d53a01992a0fbedf2bac0cf682ac46722`.

Result: **16/16 PASS**:

1. adversarial metacharacters/quotes/spaces in generated environment source byte-exactly with zero command execution;
2. generated env carries exact single-mint `UAT_RUN_ID -> db runtag -> output runtag` composition;
3. journal genesis preserves the same runUuid/pin/db identity;
4. POSIX inside-repo spelling refuses;
5. Windows drive-letter inside-repo spelling refuses;
6. uppercase drive-letter inside-repo spelling refuses;
7. extended-length `//?/C:/...` inside-repo spelling refuses;
8. UNC `//server/share` spelling refuses;
9. backslash extended-length spelling refuses;
10. relative outside root emits canonical-absolute/cwd-independent output;
11. legitimate POSIX/drive-letter/relative outside spellings remain accepted;
12. live `harness2.beginUatRun` preflight produces no database-validation rejection for the canonical compositional db name;
13. live preflight produces no database-validation rejection for a genuine legacy sha-prefix rehearsal name;
14. wrong compositional runtag refuses with `does not derive from UAT_RUN_ID`;
15. wrong compositional pin refuses with `pin component`;
16. legacy non-prefix refuses with `not a prefix`.

Raw live-preflight outputs:

- canonical sha256 `a2374e419cdd090efbcbc58c9f7a3db64a0f2dc5566a6f2aa8877c2e5848d7f9`
- valid legacy sha256 `a2374e419cdd090efbcbc58c9f7a3db64a0f2dc5566a6f2aa8877c2e5848d7f9`
- wrong runtag sha256 `90da581c81b64dcd0ca8078733953dedba711bd871bbdf4bad72c2f04c76dc87`
- wrong pin sha256 `77b6365fa017e0c306cc1c856b8f49df027787e7ceb87b9aa03ad7e38aef8292`
- legacy non-prefix sha256 `257cdeaf35e15dfde99c166508afe16c8572e9e18066979e2af6f626160a12ce`

The canonical and valid-legacy outputs are byte-identical because both fail closed only on unrelated environmental prerequisites and neither contains a database-validation fragment. Those prerequisites are expected in this lane: synthetic pin differs from HEAD, evidence files make the tree dirty, `.next/BUILD_ID` is absent, `psql` is absent, and request-server attestation is absent. The probe claim is limited to activation of the real preflight path and presence/absence of database-name validation fragments; it is not a full driver-pass claim.

## Supplemental adversarial finding: CI-CN-XL-R1 — Windows 8.3 short-name containment bypass

Probe script: `cicn-shortname-containment-probe-2026-12-18.sh` sha256 `4dcc9dc687df44119e4c6886500baa57e0102cf762807ac90fa4af4c74c49417`.

Raw output: `cicn-shortname-containment-probe-output-2026-12-18.txt` sha256 `1551ee35a5d6c726027ed894aeae74cd88d15e1757a8e3459e773b1e035c3cb6`.

Mechanical reproduction:

1. Host precondition proved: `/c/Users/scara/lane-work/arman` and `/c/Users/scara/LANE-W~1/arman` have the same device/inode (`dev=1076666541 ino=281474979933647`), and `AGENTS.md` read through both spellings has identical sha256 `8d06d4130d4c6928a3dcc4c3280c7aef62897ab9da459bbae025094d0af42970`. Thus `LANE-W~1` is not a lookalike name; it is the same directory identity on this host.
2. Input `C:\Users\scara\LANE-W~1\arman\scratch\cicn-shortname-inside` is therefore an inside-repository output root.
3. `realpath -m` preserves the alias spelling as `C:/Users/scara/LANE-W~1/arman/scratch/cicn-shortname-inside`; it does not canonicalize the 8.3 alias back to `lane-work`.
4. The exact canonical generator emits rc=0 and produces:

   `export UAT_OUTPUT_DIR=/c/Users/scara/LANE-W~1/arman/scratch/cicn-shortname-inside/freeze-rc-01234567-aaaa1111bbbb/driver-outputs`

5. Because `LANE-W~1` is the same directory as `lane-work`, that emitted output root is inside the repository while the generator treats it as outside-repo evidence.

Root cause: the extended-length repair correctly refuses extended-length/UNC spellings and compares casefolded canonical strings, but Windows file identity has additional alias spellings. String canonicalization through `realpath -m` does not expand 8.3 aliases, so the containment comparison is still spelling-dependent rather than file-identity-dependent.

## Impact and recommended disposition

- **Closure impact:** the CI-CN extended-length/Windows-spelling containment claim is not closed. Viktor/Ariel PASSes remain true for the vectors they executed but did not cover this alias class.
- **Binding-run impact:** no direct Linux binding-run blocker is claimed. Binding execution is CTO-pivoted to Linux, where Windows 8.3 aliases do not exist. This is nevertheless a real harness defect for Windows-local generation/rehearsal and contradicts the host-independent containment rationale under which the repair was accepted.
- **Repair direction (not implemented by Arman):** either use true filesystem identity/canonical long-name resolution for existing ancestors, or fail closed on tilde/alias-capable Windows spellings in synthetic freeze roots if no legitimate use exists. Any repair needs adversarial vectors for 8.3 aliases, ordinary backslashes, case folding, extended length, UNC, and legitimate outside roots.

## Scope honesty

- No product or freeze-surface files were modified.
- No database mutation, server launch, or binding execution occurred.
- The scratch harness copy was exact-byte verified and removed after use; probe scratch directories are preserved only in `/tmp` for local forensics.
- This FAIL is additive to, and independent of, the already-published decisive final-bytes witness-machinery escalation. It should not be interpreted as a new silent repair authorization.
