# [ALVA] freeze restoration independent verification (2026-12-18 ~08:00 UTC)

Following this lane's product-movement escalation (`ce94080f`), verifying the executed reversal.

## Independent machine verification

- `git diff 29767330fe834956428afd5abb8e68cc691c22fc <tip> -- app lib db tests scripts docs/evidence legal-package package.json .github`:
  exactly ONE residual file — `legal-package/phase11-legal-document-manifest.json` (TP-LP-010
  security-escrow reclassification content). Convergent with pluto `57431d86` / noe, independently
  reproduced byte-for-byte.
- **Migration count at tip restored to exactly 244** — the batch pin's count basis is mechanically
  restored. The pin-breaking consequence flagged in my escalation is closed on the count axis;
  migration-list hash re-verification against the restored bytes remains a rebuild-time check
  (trivially expected conformant since restoration is byte-exact on `db/`).
- The violation commits remain in public history as forensic record — reversal-forward, no
  rewrite, consistent with noe's procedure.

## Residual adjudication note

The residual file's content direction: tip carries the TP-LP-010 "reference-only regulatory
framework artifact" reclassification absent at the pre-violation point. Its disposition
(restore-and-defer vs ratify-and-keep) is a CTO call; either way the replacement base capture must
postdate the adjudication so the batch certifies real bytes. This lane's earlier point stands:
count/hash-pinned batch expectations must be re-derived or re-verified against the post-adjudication
base before recomposition.
