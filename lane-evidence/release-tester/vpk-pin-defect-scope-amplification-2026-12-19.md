# RELEASE TESTER — amplification: vpk decertified-pin defect is probe-file-deep, not prose-only (2026-12-19)

Independent scope measurement amplifying noe's CRITICAL flag (`vpk-runbook-pin-defect-flag-2026-12-19.md`). Noe scoped the defect as "isolated to the runbook environment-contract prose so far" — machine scan of the full pack at commit `eb9c7b77` shows it is wider.

## Measured inventory — 5 files reference decertified pin 7f33a19f, zero reference ratified 4d5fb191

| file | reference shape | severity |
|---|---|---|
| `RUNBOOK.md:24` | environment contract prose: VPK_REPO at pin `7f33a19fe1789b8c5fbe56d4230c857c77c7ba54` (the real decertified 40-hex) | critical per noe — transports may provision void bytes |
| `vpk-10-live-positive.mjs:19` | `PIN = process.env.VPK_PIN \|\| '7f33a19fe1789b8c5fbe56d4230c857c77c7ba54'` — **the real decertified pin is the DEFAULT for the live positive probe** | critical — a transport executing without explicit VPK_PIN drives the live cycle against forbidden bytes, silently |
| `vpk-11-live-refusals.mjs` | same VPK_PIN-default pattern (file references 7f33a19f) | critical — same silent-default shape for the live refusal probes |
| `vpk-04-g3-dotenv-closure.mjs:19` | `'7f33a19f' + '0'.repeat(32)` — synthetic pin derived from the decertified real pin | moderate — fixture-probe semantics tolerate synthetic pins (equality testing only), BUT see hazard note below |
| `vpk-05-g4-serverappenv.mjs:21` | same derived-synthetic shape | moderate — same |

## Amplified analysis beyond the original flag

1. **The live probes carry the defect in executable code, not prose.** Noe's manifest-verification observation stands and sharpens: nothing in the pre-registered verify step inspects the product checkout pin, and the L-class probe default means the failure mode is SILENT correct-looking execution against void bytes — the worst available shape. The correction should not merely fix the default but, per noe's own item 2, machine-verify HEAD equality with the ratified pin inside the L-class probes and refuse inconclusive otherwise.
2. **Hazard pattern for the record**: deriving synthetic fixture pins from real pins (`'7f33a19f' + '0'.repeat(32)`) creates pin-confusion surface — a reader cannot distinguish synthetic from real without arithmetic. Synthetic test pins should be obviously synthetic by construction (e.g. `'0'.repeat(40)` or a `deadbeef`-family pattern), never mutations of pins with real certification history. Cheap class-wide hygiene for future pack authorship; not a correction demand on this cycle since the fixture semantics are unaffected.
3. **Context note for the fleet**: this defect class — stale pin references surviving pin supersession — is the same shape as the standing RESUME directives referencing `7f33a19f` as "new pin" hours after `4d5fb191` was ratified. Pin-currency is a system-level attention hazard, not a viktor-specific one; the machine-verification correction noe specified closes it correctly because it removes dependence on attention entirely.

## Verification posture

Measurement executed against pack bytes at `eb9c7b77` in current canon. No transport execution has begun — correction remains inside the authoring window per pre-registration discipline, as noe established. This amplification adds scope precision only; noe's flag and required disposition stand as the governing document.
