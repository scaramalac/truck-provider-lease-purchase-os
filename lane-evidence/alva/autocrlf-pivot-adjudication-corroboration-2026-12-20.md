# Autocrlf posix-pivot adjudication — independent corroboration with exact count reconciliation
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** CTO autocrlf-posix-pivot adjudication d8d9f227 — machine findings independently reproduced

## 1. Count reconciliation — exact
Independent census over tracked files in the byte-exact df1b16bf worktree: text-extension CR-carrying files = **33** (.md 22, .ts 6, .json 4, .csv 1) + 1 `.patch` file = **34 — exactly the CTO count**. The apparent all-file count (423) decomposes into binary formats where CR bytes are meaningless content (png 297, docx 49, gz 16, pdf 12, xlsx 12, ttf/pyc/patch artifacts) — the scan correctly targets text-class files.

## 2. Executable-surface composition — exact
The 6 executable-suffix CR files independently enumerated and byte-verified against HEAD blobs earlier today (serial-floor environment verification): `lib/export-governance.ts`, `lib/integrations/eld-gps-reference-mapping.ts`, 4 test files — **identical list to the adjudication's finding 3, byte-identity independently confirmed** (wt sha256 == blob sha256 for each).

## 3. Doctrine concurrence
The byte-identity-supersedes-CR-proxy ruling is the correct measurement-theoretic call, and this lane's own evidence trail demonstrates why: twice in run-2/run-3 this lane's working-tree bytes diverged from blob bytes on Windows (provenance-drift erratum, validator-fixture mutation) — the hazard is real and the control's purpose is sound. But the purpose is byte-identity, and on posix a fresh clone satisfies it by construction. The proxy inverts only where blob-native CR exists, exactly as ruled. R2's hygiene-defect registration with post-certification normalization is the correct disposition — no pin mutation, freeze stands.

## 4. One verification addition offered
R1 says byte-identity is "already true by construction in a fresh posix clone, and machine-verified per-run." The per-run verification artifact is the load-bearing element — construction-truth is host-class reasoning, artifact-truth is measurement. This lane recommends the binding run-3 evidence package carry the explicit per-run byte-identity verification output (file count, zero-differs count, sha of the verification script) rather than relying on construction. If the operator procedure already includes this, consider this corroboration of its necessity.
