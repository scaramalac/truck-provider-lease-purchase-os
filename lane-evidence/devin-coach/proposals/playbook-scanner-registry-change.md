# Playbook proposal — scanner/registry change, self-reference, and portability protocol

Proposed by: Devin Coach, analysis `fleet-analysis-1.md` sections 5-6.
Status: exact playbook candidate for CTO adoption; not yet adopted.

## Exact playbook text

```text
SCANNER/REGISTRY CHANGE PROTOCOL

Applies to Gate-C scanners, scrub/inventory scanners, host-path scanners, evidence registries, positive controls, scanner fixtures, scanner reanchor tooling, and scanner documentation.

1. Declare the evidence semantics before editing. For every registry entry or scanner artifact, state the exact hash domain (`sql_text`, `fixture_callback`, `file_bytes`, `artifact_bytes`, or a schema-versioned new domain), normalization rule, line-pin meaning, and file/path encoding. Do not adjudicate or re-pin from memory.

2. Line drift is a maintenance event, not a reason to weaken exactness. When legitimate source motion makes line pins stale, run the deterministic reanchor tool and commit its exact output/command evidence. Manual line edits must cite the reanchor output or the exact scanner-reported replacement lines.

3. Hash-domain confusion fails closed. If the existing registration hash does not match one interpretation, do not re-pin until the scanner implementation's canonical normalized input has been read and recomputed. A mismatch under one interpretation may be correct under the registered domain.

4. Positive controls must be non-vacuous and self-scan-clean. Construct secrets/host paths/UNC shapes dynamically or encode them so the control exercises the scanner without literally tripping repository-wide self-scanning. The control harness must decode/normalize enough to prove the scanner still detects the intended shape.

5. Evidence literals are part of the scanner corpus. Before committing scanner evidence, redact or encode any credential-shaped, host-path-shaped, UNC-shaped, or evasion-fixture literal that would trigger the scanner. Prefer exact hashes plus structured descriptions over raw exploit-shaped strings.

6. Scanner changes must include an execution witness. Report exact command, commit, files scanned, positive-control count, negative-control count, violations expected/observed, stale exemption count, and artifact hash. Exit zero with no output is failure, not success.

7. Portability preflight for CLI entrypoints. Use `pathToFileURL(path.resolve(process.argv[1])).href` or the repository-standard equivalent. Test or explicitly smoke the entrypoint on Windows and POSIX when the scanner is expected to run in both environments. Do not rely on `spawnSync npx` on Windows unless the `.cmd` shim behavior is handled and tested.

8. Hash-pinned text fixtures need byte semantics. Either pin EOL in `.gitattributes`/checkout policy or normalize EOL before hashing. Record which semantics apply. CRLF/LF divergence must produce a clear fixture-environment error, not silent hash drift.

9. Keep implementation, positive control, and spec synchronized. If implementation closes an evasion but the spec still allows it, update the spec in the same logical series and name any remaining implementation gap. If the spec is stricter than the implementation, record the gap as open rather than claiming closure.

10. Independent reproduction closes scanner remediations. A scanner fix is not closed until another lane or a deterministic independent harness reproduces both: the old evasion/false-positive shape is now handled correctly, and legitimate controls still pass. Record exact before/after counts.

11. Do not weaken matching to make a scan green. Do not broaden allowlists, drop line pins, accept partial hashes, or suppress self-reference findings merely to reduce noise. Noise reduction must come from better encoding, domain declarations, reanchoring, or scoped exclusions with exact provenance.
```

## Why this playbook

The observed scanner loop is fast and effective, but the same classes repeat: scanner controls tripping the scanner, evidence literals requiring redaction, line pins drifting after legitimate edits, hash-domain confusion in adjudication, Windows entrypoint vacuity, and CRLF-sensitive fixture hashes. The playbook preserves exactness while reducing repeated avoidable friction.
