# Scrub-Inventory Scanner Specification

Status: implementation specification  
Lane: ATLAS specification/docs  
Date: 2026-12-15  
Scope: canonical private repository, release candidates, generated artifacts, and any future scrubbed public export

## 1. Purpose

Implement a scanner that inventories confidential or sensitive content before scrubbing, release-candidate approval, repository transfer, or public mirroring. It must detect secrets-adjacent strings, credential-shaped material, owner/personal identifiers, real contact data, vendor/infrastructure identifiers, production-like identifiers, PII-shaped fixtures, legal/conflict-strategy markers, internal financial economics, and internal security/operations detail.

This document intentionally uses placeholders such as `<OWNER_NAME>` and `<REAL_BUSINESS_MAILBOX>`. Live sensitive values must never be committed in rules, tests, reports, or CI logs; exact watchlists come from private configuration.

## 2. Non-goals and safety rules

- The scanner inventories and gates; it does not determine legal privilege.
- It does not erase exposure and does not rewrite history.
- It must not print raw secrets. Reports use redacted excerpts, stable fingerprints, and watchlist ids.
- A skipped, truncated, unsupported, or unreadable input is a `coverage_gap`, not a pass.

## 3. Scan modes

| Mode | Input | Required use |
|---|---|---|
| `worktree` | tracked files at a clean worktree | normal CI |
| `commit-tree` | immutable tree for an exact commit | pinned release evidence |
| `history` | selected reachable refs/blobs | forensic inventory before scrub/transfer |
| `artifact` | generated HTML, DOCX, PDF, archives, evidence JSON, build/log output | generated-copy amplification control |
| `export` | only paths and metadata selected for public export | mandatory pre-publication gate |

Every run records mode, commit/tree/blob identifiers where available, scanner version, rule-pack version, watchlist version hash, timestamps, file/byte counts, extraction coverage, skipped files, and environment/tool versions.

## 4. Discovery and extraction

1. Use Git enumeration for tracked content; do not rely only on filesystem walking.
2. Classify each path as authoritative source, generated source, documentation, legal authority data, generated legal rendition, redline artifact, evidence artifact, test fixture, build output, dependency artifact, binary, or unknown.
3. Extract text deterministically:
   - source/text/JSON/Markdown/HTML/SQL directly;
   - DOCX through `word/document.xml` plus headers, footers, comments, footnotes, endnotes, and custom XML;
   - ZIP-like archives through controlled member enumeration without executing content;
   - PDFs through deterministic text extraction where available; OCR only when explicitly enabled;
   - images only when OCR is enabled;
   - unknown/large/binary files by metadata and hash unless extraction is approved.
4. Preserve original bytes for hashing. Matching may use Unicode-normalised/case-folded copies, but findings cite original path, line, column, and byte range.
5. Extraction failures and truncation limits are emitted as coverage findings with severity at least `medium`.

## 5. Detection taxonomy

Each rule has `id`, `class`, `severity`, `confidence`, `pattern_type`, `pattern_version`, positive controls, negative controls, default action, and redaction style.

### 5.1 Secrets-adjacent and credential material

Detect: private-key blocks; cloud access/session keys; GitHub/Slack/Stripe/payment/e-sign/email/banking/telematics/storage token formats; bearer tokens; basic-auth userinfo in URLs; webhook/signing/cookie/session secrets; high-entropy assignments to password/secret/token/api-key/credential-like names; non-local database connection strings containing userinfo; MFA seeds, reset/invitation/signing/session tokens when not clearly fixed test fixtures; sensitive filenames including `.env`, keystores, kubeconfigs, wallet files, credential caches, and private-key files.

Documented public example values may be lower severity only when exactly matched and registered. Unknown live-looking values fail release/export.

### 5.2 Personal and owner-identifying content

Using private exact/fuzzy watchlists, detect owner/officer/manager names, informal first-name approval references, personal emails/phones/addresses, government identifiers, signature images, privileged-login identifiers, git author/committer identities in exported metadata, and real personnel/contractor/customer/vendor representatives in non-approved fixtures.

### 5.3 Real contact and entity identifiers

Detect canonical values and formatting variants for production business mailboxes/aliases, physical addresses, phone/fax numbers, legal entities/DBAs/affiliates/lessors/lenders/vendors/insurers/brokers/banks/professional firms, USDOT/MC/EIN/state entity numbers, tax/permit/account numbers, VINs, plates, and unit numbers.

Final legal documents may intentionally contain approved entity/contact facts. These remain inventory hits and require an approval reference for export.

### 5.4 Vendor, product, and infrastructure identifiers

Detect non-example hostnames/domains, IP addresses, cloud account/project/tenant/organization ids, buckets, database names, regions, webhook endpoints, internal environment names, deployment topology, secret-manager paths, CI/CD environment names, monitoring/alerting routes, object-storage/backup paths, vendor-integration details, exact unmitigated security-control gaps, incident-response internals, and attacker-useful topology.

Negative controls include localhost, RFC example ranges, reserved example domains, and clearly documented dummy hosts unless used as production instructions.

### 5.5 PII-shaped fixtures and production-like records

Detect even potentially synthetic shapes: SSN/ITIN/EIN, driver licence/passport, bank/routing/account/card/ACH, tax/payroll/permit/insurance-policy/claim identifiers, emails, phones, postal addresses, dates of birth, emergency contacts, VIN/plates, and medical/injury/drug-test/background-check markers. Assign `synthetic_likelihood`. High-confidence synthetic fixtures may be low severity in private canon but remain export-blocking unless approved.

### 5.6 Confidential business, legal, and financial content

Detect counsel-review-pending markers, unresolved legal-structure analysis, legal-risk/research registers, conflict-of-interest matrices, management workbooks, redline rationale, privileged/work-product labels, related-party ownership/control narratives, negotiation strategy, internal margins/markups/target returns/pricing/capital assumptions/profitability outputs, launch gates, waivers/exceptions, control deficiencies, exploit notes, vulnerability detail, and internal agent/lane/process metadata.

These are classification hits. They may be legitimate private records but are blockers in export mode unless exact approval permits release.

## 6. Pattern and watchlist governance

1. Regex rules may be committed only when they contain no sensitive literal.
2. Exact sensitive values are supplied through private watchlist configuration or secret-manager object. The repository stores only schema and watchlist version hash.
3. Watchlist entries require id, type, controlled value reference/hash, owner, source, added/expiry timestamps, publication policy, and optional formatting variants.
4. Output reports watchlist entry id and SHA256 fingerprint, never the raw value.
5. Missing watchlist configuration is `WATCHLIST_REQUIRED` and a hard failure in export mode.

## 7. Positive controls

A scan cannot pass unless its generated positive-control corpus passes in the same run. Controls are temporary, non-release fixtures and are deleted after evaluation.

Minimum controls:

- one positive per committed regex rule and enabled watchlist class;
- canaries in plain source, HTML, evidence JSON, DOCX document XML, DOCX header/comment, nested ZIP, large/truncated input, and Unicode/formatting-variant input;
- one connection string, bearer token, private key, provider token, PII shape, owner-watchlist item, production identifier, legal-strategy marker, financial-economics marker, infrastructure identifier, and internal security-gap marker;
- negative controls for RFC/example network values, reserved domains, placeholders, synthetic identities, and approved final public facts;
- mutation controls for whitespace, case, punctuation, quoting, and common Unicode variants where semantics remain equivalent.

Any control failure yields `SCANNER_UNRELIABLE` and blocks release/export.

## 8. False-positive and suppression governance

Suppressions are never broad inline comments. Every suppression is a versioned registry entry containing:

```json
{
  "id": "scrubsup-0001",
  "rule_id": "pii.ssn-shape",
  "path": "tests/unit/example.test.ts",
  "content_sha256": "<sha256>",
  "line_or_range": "10-20",
  "justification": "synthetic parser regression fixture",
  "owner": "control owner",
  "approved_by": "approval role",
  "approval_reference": "durable decision id",
  "created_at": "date",
  "expires_at": "date",
  "export_effect": "inventory-only|allow-private|allow-public",
  "review_after": "event or date"
}
```

Requirements: exact path+rule+content hash; no directory-wide or rule-wide suppression; expired/stale/unused/missing-owner/missing-approval entries fail validation; positive controls can never be suppressed; `allow-public` requires management plus relevant counsel/security approval; all suppressions appear in final reports.

## 9. Output contract

Emit deterministic JSON and Markdown. Each finding includes rule id, class, severity, confidence, path, line/column, byte range, extraction layer, commit/tree/blob hash, redacted excerpt, normalized-match fingerprint, watchlist entry id when applicable, synthetic likelihood, suppression state, root/generated/test/evidence/metadata classification, recommended owner, recommended remediation, and export effect.

Summary groups findings by severity, class, file, owner, and generated-copy status. Export mode emits `export_verdict: PASS|FAIL|SCANNER_UNRELIABLE` with exact gate failures.

## 10. Severity and gates

- `critical`: live/unknown credential or private key, production bank/tax/identity data, direct secret material.
- `high`: owner/personal identity tied to privileged access, legal/conflict strategy, internal financial economics, production infrastructure/security-gap detail, real contact bound to privileged login.
- `medium`: production-like identifiers, vendor/internal topology, PII-shaped fixtures, internal process metadata.
- `low/info`: benign examples, approved public facts, inventory-only synthetic fixtures.

Private canonical worktree findings require triage and registration. Release candidates fail on critical unknown secrets, unreviewed high hits, stale suppressions, coverage gaps, or scanner-unreliable state. Public export fails on any critical/high hit without exact public approval and on any medium hit without explicit export disposition.

## 11. Implementation requirements

1. Implement as dependency-light TypeScript under `scripts/` with deterministic output.
2. Support exact immutable commit-tree scanning where practical; do not depend on a dirty worktree.
3. Run in CI after the existing secret scan and before public export/release-candidate audit.
4. Bound memory and runtime; parallelise IO safely; report coverage gaps.
5. Include unit/integration tests for extraction, matching, redaction, suppression validation, positive controls, output schema, Unicode/mutation behavior, archive nesting, generated-copy duplication, and stale suppressions.
6. Emit release evidence containing report hash, scanner/rules/watchlist versions, positive-control results, coverage summary, and exact commit/tree scanned.

## 12. Acceptance criteria

- Every positive control is detected; every negative control is non-blocking.
- No raw secret or private watchlist literal appears in reports or logs.
- Canaries in source, HTML, DOCX XML, evidence JSON, and export metadata are inventoried with correct classification.
- Broad, expired, stale, unused, or unapproved suppressions fail closed.
- Missing export watchlist/config fails closed.
- Reports reproduce byte-for-byte for identical commit/rules/watchlist/scanner versions.
- Scanner, extraction, or coverage failure prevents a clean pass.
