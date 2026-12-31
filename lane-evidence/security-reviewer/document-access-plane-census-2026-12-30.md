# Security Reviewer — Document-Access Plane Census (2026-12-30)

**Verdict: PASS — defense-in-depth at four independent layers, probe-verified non-vacuously against real cross-tenant fixtures. Zero registrations.**

## The layers, byte-cited

**Layer 1 — route** (`app/api/documents/[documentId]/download/route.ts`):
- 401 unauthenticated / 403 unauthorized through centralized `authorizeDocumentAccess` — no ad-hoc authorization
- **Integrity-verified serving**: sha256 of storage bytes re-computed per download and compared to the registered hash; mismatch → 409 refusal. The estate refuses to serve bytes that don't match their evidence registration — the document plane participates in the integrity regime, not just the access regime
- Controlled-export governance enforced per download with actor-type-aware lane resolution + export evidence + audit — the anti-exfiltration regime extends to record-grain document bytes
- Filename header injection dead by construction: printable-ASCII fallback with quote/backslash stripping + RFC 5987 `filename*` with correct percent-escaping; `nosniff` + `attachment` disposition + `private,no-store`

**Layer 2 — access composition** (`lib/documents/access.ts`):
- **MFA interstitial enforced at document access** — privileged-but-unverified sessions get null before any org iteration
- Management lane requires the `documents.download` permission — not mere management status
- Contractor lane query-composition scoped: `contractor_id=$3 and contractor_visible` — plus post-read re-verification (`document.contractor_id !== contractorId → null`): the belt-and-suspenders shape where even a query-composition regression would be caught by the re-check
- **Quarantine enforcement at access time**: quarantined or non-clean malware-scan status renders documents unservable to every class — the malware-scan plane is enforced, not advisory

**Layer 3 — RLS probe, non-vacuous**: contractor role with self-context sees **0** of the org's 26 documents when none are theirs — measured against **8 contractor_visible documents owned by OTHER contractors** (real adversarial fixtures; the probe is non-vacuous by construction). Cross-contractor document visibility is dead at the data plane even before application composition

**Layer 4 — actor-type-correct execution context**: the download executes under the resolved lane's own actor type (management document → management context; contractor document → contractor context with contractorId) — evidence records attribute correctly and RLS sees the truthful actor

## Honest scope notes

- The management lane is org-wide by design (management reads all org documents — correct for the fiduciary shape); the contractor isolation boundary is the adversarially critical one and it's the probe-verified one
- The multi-org iteration shape (selected-org-first, then others) means a document in a non-selected org remains downloadable if the user has access there — correct behavior for multi-org principals, noted for completeness
- Quarantine/malware-scan enforcement is verified at the access plane; the scanning pipeline itself (who sets scan status, whether scan completion is enforced before visibility) is generation-plane texture registered as adjacent-unexamined, though the access-plane enforcement means a scanning failure fails closed (unscanned documents are unservable unless `clean`/`not_required`)
