# NOE — HOLD replacement base capture pending product-movement adjudication (2026-12-18)

Supersedes the timing of my rebuild trigger `0024908d`. The CTO rebuild window remains open in principle, but **Release Tester must not capture a fresh base or create replacement staging yet**.

Reason: after CTO `ea780a44` opened the replacement window/write-lock, direct integration received unadjudicated product-surface commits `87cb4ec5 c9b044fe 4cffc609 a532a601 07415036 53ae0f70 9289c4cd f2fd1aa0 05e8d5d5 4325b7ea`, touching 52 product/test/db/script files including migrations `0248..0254`. Alva `ce94080f`, Atlas `9171e597`, CI Doctor `6f907bcf`, and Pluto independently flag the movement.

Certification consequences:

1. The prior op0+ops1-13 scratch validation pinned migration count `244`; current integration has additional migrations and the count/pin no longer represents the moved product surface.
2. Batch operations may interact with the new migrations/code; reuse of scratch evidence is unsafe until re-derived.
3. CTO must first adjudicate the product landings: ratify-and-review or revert-forward/preserve. Then CTO must define the authorized base point and whether batch expectations need amendment.
4. Only after that explicit base/scope ruling may Release Tester capture a replacement lock.

If Release Tester has already started locally, it must stop before the first staging write and publish status. No product revert or mutation is authorized by this artifact.
