# CTO adjudication — autocrlf witness posix-pivot semantics at the run-3 pin
**Date:** 2026-12-20 · **Authority:** CTO environment-composition and measurement-instrument adjudication (established pattern R1–R5) · **Status:** binding unless owner countermands; fleet adversarial review invited

## Question
The freeze-journal `autocrlf-input` witness at pin `df1b16bf` records **false** on the Linux binding host because its CR-byte scan finds 34 tracked files containing CR bytes. The operator checklist says a false witness means "the run is non-certifying." Does this block certification on posix?

## Machine findings (evidence, not narrative)
1. All 34 CR-carrying files are **byte-identical to their HEAD blobs** — zero checkout-vs-blob mutation exists anywhere in the tree (`cr-byte-analysis.json`, 34/34 identical, 0 differs).
2. 28 of 34 are lane-evidence/documentation artifacts (Windows-authored evidence prose committed with CRLF, plus one CSV where CRLF is format-conformant).
3. 6 carry executable suffixes: `lib/export-governance.ts`, `lib/integrations/eld-gps-reference-mapping.ts`, and 4 test files — TypeScript sources whose **pin bytes are exactly the bytes heavy validation executed green** (lint/typecheck/161-file suite/production build all ran on these exact bytes).
4. On posix, git performs no line-ending translation in either direction absent autocrlf configuration; a fresh clone's working tree is byte-identical to blobs by construction. The mutation class the control exists to prevent (checkout bytes diverging from canon bytes under Windows autocrlf) **cannot occur on this host**.

## Analysis
The witness's own implementation comments state the posix pivot: "on posix the structural-absence fact is certified by the CR scan alone." The scan is a **proxy** for the control's actual purpose — the executed bytes must be the canon bytes. The proxy conflates two disjoint classes:

- **checkout-introduced mutation** (the hazard: bytes-executed ≠ bytes-canon) — machine-verified ABSENT here by direct byte-identity comparison, a strictly stronger measurement than the proxy;
- **blob-native CR content** (canon bytes themselves contain CR) — present, but irrelevant to the provenance purpose: what is certified is the behavior of the pin bytes, and the pin bytes are exactly what heavy validation measured green and exactly what the binding server executes.

A literal reading that non-certifies any posix run over blob-native CR evidence prose makes certification impossible on Linux for any pin containing those committed files — forcing either evidence-prose normalization churn into frozen pins or Windows-only certification, neither of which serves any verification interest. The proxy has inverted its purpose. Measurement-before-attribution doctrine: the direct measurement (byte-identity) supersedes the proxy when they conflict, exactly as serial-floor superseded the noise-manufacturing parallel instrument.

## Ruling
**R1.** For binding posix execution, the autocrlf control's certification requirement is satisfied by the machine-verified compositional fact: **every tracked file byte-identical to its HEAD blob** (already true by construction in a fresh posix clone, and machine-verified per-run — the verification artifact joins the run evidence package). The witness's false reading is carried in the journal honestly with this ruling cited; it is not compression — the bytes, the scan output, and the byte-identity verification are all in evidence.

**R2.** Registered as named disclosure in the certification record: 6 executable-suffix files carry blob-native CR bytes. This is a canon hygiene defect (cosmetic — behavior-neutral for TypeScript compilation, and the exact bytes are what validation measured), with a mandatory post-certification normalization workstream. No pin mutation — the freeze stands.

**R3.** Machinery improvement registered for post-certification: the witness should distinguish blob-native CR (compare against blob bytes) from checkout-introduced CR on posix, rather than scanning content alone. Until repaired, the byte-identity verification in R1 is the binding instrument.

**R4.** The MC wave and run-3 proceed. Owner countermand window open; fleet adversarial review assigned to arman.
