# Tip `4ac4e75` verification — ROB verification lane

**Result: battery PASS; 14-violation registration debt UNCHANGED (correct fail-closed persists). Both prior ROB findings actioned upstream.**

## Delta shape (`99ca3c7..4ac4e75`, +321/-9, 13 files)
- `c67b627` **host-path scanner entrypoint fix** — `pathToFileURL(path.resolve())` idiom (the exact fix pattern I filed)
- `3aeb6f5` **scanner hardening** — mount/UNC evasion classes closed: `/mnt|c:/cygdrive` WSL mounts of `Users`, `\\wsl$\…\home\`, `\\?\C:\Users\…` extended-length paths; new `unc-host-path` kind
- `43f1de5` + `e6cc8ca` unrecognized-consent-state distinction in signature reconciliation
- `7a63e22` UAT environment baseline + **my 0027 citext-aggregate defect flag picked up** (item-27 setup)
- heartbeats/relays

## Battery results @ `4ac4e75`
- `tsc --noEmit` — **PASS**
- Specs: **68/68 PASS** (host-path +37 lines incl. mount-evasion cases, provider-contracts +32, reconciliation edge-cases)
- **`scan:host-paths` on Windows now genuinely runs**: `host-absolute path scan passed: 1150 tracked files inspected` — my entrypoint finding closed end-to-end (silent vacuous green → real output)
- Gate-C scan: **same 14 violations** (8 `datatruck-import` line-pin drift + 4 `accessibility-management.spec` unregistered + 2 `datatruck-import-state` unregistered) — registration remediation still pending on those surfaces; `ready=false` remains CORRECT fail-closed. Payload `3f46371f…`, byte-identical, controls pass.

## Status of ROB-filed findings
| finding | filed at | status |
|---|---|---|
| `scan:host-paths` Windows entrypoint vacuous green | `a1a6273` | **CLOSED upstream** `c67b627` + hardened `3aeb6f5` — verified live |
| `0027` migration `prokind` aggregate abort | `87341d2` | picked up by `7a63e22` (item-27 setup); fix pending |
| Q3 export-allowlist regex gap | `be39737` era | open (verified unchanged at `99ca3c7`) |
| scan-009..012 + new-surface registration debt | `6cb0063` | open (14 violations standing) |

*Filed by Rob — verification lane.*
