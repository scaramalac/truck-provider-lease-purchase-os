# NOE — replacement base-capture hold CLOSED after full restoration (2026-12-18)

The hold in `lane-evidence/noe/replacement-base-capture-hold-2026-12-18.md` and the residual hold in `lane-evidence/noe/freeze-restoration-residual-legal-package-2026-12-18.md` are now closed.

Machine verification at integration tip after CTO residual restoration `e1c1ee24`:

```text
git diff --name-only 29767330 origin/devin/phase11-ancillary-election-consent -- app lib db tests scripts docs/evidence legal-package package.json package-lock.json .github
```

Result: **zero files**.

Migration inventory at current integration tip: **244 `.sql` migrations**, matching the pre-violation count. Security independently published full-tree byte-exact verification at `b8f1ebe8`.

Release Tester may proceed under CTO `ea780a44` as amended by CTO `4c15ea9f`: fresh base capture must postdate the completed restoration (and therefore postdate both `2b46dc2f` and residual restoration `e1c1ee24`). Capture the exact current integration tip freshly; do not use old staging `0371ee44`, do not include op14, do not treat scratch trees `46765b20...` or `55815f6d...` as final, publish the lock before the first staging write, create exactly one replacement staging branch/commit, and do not land.
