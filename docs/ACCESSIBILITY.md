# Accessibility assessment

Phase 9 synthetic-review status: WCAG 2.2 AA-oriented remediation complete for the tested application surfaces. This is an engineering accessibility assessment, not a formal WCAG certification or external human accessibility audit.

## Method

Automated and rendered-interface checks used:

- axe-core serious/critical scans on login, contractor portal, management dashboard, profitability, Equipment Group financing, contractors, equipment, ownership progress, ancillary revenue, lease agreements, legal documents, settlements, escrow/reserves, disputes and management decisions;
- desktop dashboard axe scan at 1440px, including authenticated shell controls;
- keyboard-first verification of the skip-to-main-content link, shell navigation, command palette and representative form/table controls;
- focus-visibility checks during independent rendered review;
- accessible confirmation-dialog behavior for consequential reversal/cancellation actions;
- 390px mobile viewport review in light and dark themes;
- semantic landmarks, headings, labels, `aria-invalid`/`aria-describedby` validation associations, alert roles for inline validation, accessible table captions/regions and non-color text/status indicators.

## Corrections completed during Phase 9

- Corrected muted-foreground contrast in light mode.
- Made horizontally scrollable table regions keyboard-focusable and labelled.
- Added valid roles/labels to dashboard progress indicators.
- Replaced native implicit confirmation behavior with an accessible custom confirmation dialog using `role="dialog"`, `aria-modal`, initial Cancel focus, Escape/backdrop dismissal, focus containment and trigger-focus restoration.
- Added inline validation descriptions and alert semantics to validated inputs/textareas.
- Hid the mobile breadcrumb row and moved the page title to a readable full-width second row instead of allowing it to compress into a clipped fragment.
- Reworked the notification trigger so its accessible name includes the visible unread count through referenced text.
- Reworked the profile trigger so the visible user name is included in the accessible label and the avatar is a non-text icon.
- Added a skip-to-main-content link and verified it is the first keyboard Tab stop and moves focus into the main landmark.
- Corrected the mobile Columns control so the visibility panel remains inside the viewport and all column toggles are usable.
- Preserved visible focus outlines and keyboard access through shell navigation, interactive tables, dialogs and workflow controls.

## Latest validation status

Passing automated evidence in the final-validation branch includes:

- `tests/e2e/mobile-accessibility.spec.ts`: mobile contractor portal and expanded management-shell overflow plus axe serious/critical scans;
- `tests/e2e/responsive-matrix.spec.ts`: login accessibility scans, mobile Columns/skip-link regression, mobile header-title regression and desktop dashboard axe serious/critical scan;
- independent rendered review using keyboard interaction, mobile/desktop inspection, light/dark themes and axe sampling.

The final independent re-review found no remaining material accessibility defect. The last minor profile-accessible-name residual was corrected by replacing the visible avatar initial with a non-text user icon and verified by the desktop axe regression.

## Known limits and remaining work before production

- No claim is made that the application is formally WCAG-certified.
- Screen-reader verification was limited to semantic/axe and focus-order evidence; full JAWS/NVDA/VoiceOver/TalkBack testing remains a production-readiness activity.
- Charts include text context and accessible surrounding financial explanations, but every future chart must continue to provide a meaningful non-color interpretation path.
- Some dense legacy workflow forms remain functionally preserved below redesigned summary sections; future changes must maintain labels, validation descriptions and keyboard operability.
- Reduced-motion support is primarily implemented through restrained transitions and global CSS; future animated chart/score components must explicitly honor reduced-motion preferences.
- Accessibility must be retested whenever Phase 10 scorecards, Phase 11 signing workflows or any new visualization/document editor is introduced.
