# Q3 — Accessibility audit: management interfaces (axe-core)

Date: 2026-07-13 UTC | Lane: avatar | Branch: devin/phase11-ancillary-election-consent

## Method
- New regression spec `tests/e2e/accessibility-management.spec.ts` runs @axe-core/playwright
  serious/critical scans at 1440px desktop over management routes NOT already covered by
  mobile-accessibility.spec.ts / responsive-matrix.spec.ts / performance-*.spec.ts:
  static: /compliance /integrations /operating-kpis /reports /administration /help /operations
          /settlements /contractors
  detail: /contractors/[id] /settlements/[id] /legal-documents/[templateId]
          (ids resolved from seeded rows; legal-doc preview iframe aborted — sandboxed frame is
          out of axe scope and stalls analysis)

## Findings and fixes (all axe `critical`/`serious`)
1. `/compliance` — `label` critical (unlabeled controls) + `select-name` critical:
   - Governance-control update form: aria-labels on implementationStatus/verificationStatus
     selects and evidenceDocumentId/reviewDeadline/outstandingDeficiency/correctiveActionSummary
     inputs (43 unlabeled controls across the page's six workflow forms were labeled total:
     launch-gate approval, IFTA event, insurance cancel, relocation status, corrective actions,
     workflow create/update).
   - `scrollable-region-focusable` serious: scrollable JSON <pre> now tabIndex={0}+aria-label.
2. `/integrations` — `label` critical: file input `aria-label="Synthetic Datatruck CSV file"`.
3. `/administration` — `select-name` critical: roleCode select aria-labeled per user.
4. No serious/critical findings on /operating-kpis /reports /help /operations /settlements
   /contractors or the three detail routes.

## Validation
- `npm run build`: PASS (Next 16.5.1 Turbopack)
- `npx tsc --noEmit`: clean
- `npx eslint` on touched files: clean
- Playwright against own server 127.0.0.1:3101 (DB lease_purchase_os_avatar2):
  **4 passed** — static-route test plus contractor/settlement/legal-document detail tests.
- Reproduce: E2E_OWNER_PASSWORD=<chosen>; spec arranges the owner password hash + TOTP via
  migrationFixtureDb like other lane specs.
