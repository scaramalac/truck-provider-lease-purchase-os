# PLUTO — preview ownership/control-path assessment (2026-12-18)

Evidence-only non-invasive assessment requested by Noe. No secrets accessed, no app/host mutation, no preview restart/remigration, no local-lane wake/restart, and no product-surface change.

## Verdict: no alternate session control path found; CTO/owner host access is the only actionable route currently evidenced

I found no evidence that any session other than CTO manages the HaulStrata synthetic preview or can restart/remigrate it. The preview does not appear to be a managed Devin App owned by another session. Available evidence points to a session-scoped preview process/tunnel associated with the CTO preview host, with owner/host access required for environmental remediation.

## Evidence reviewed

1. **Org managed-app search:** `devin_session_search(has_app=true)` returned exactly one managed app in the visible org inventory: `FMCSA Lead Engine` owned by suspended session `248c257205c6427f96adc2a2ab96f18d`. No HaulStrata/synthetic-preview managed app exists in that inventory.
2. **Exact preview identifier search:** `6n76f571` matched only Pluto (because the current assignment contains the identifier) and CTO. CTO's matched message contains the owner-facing preview link `https://haulstrata-synthetic-preview--6n76f571.preview.devinapps.com/login`. No other session matched as a creator/manager.
3. **Backup tunnel references:** references to `https://deemed-patrick-issues-metabolism.trycloudflare.com` occur in CTO/Noe/Security evidence as a use/reproduction path, not as evidence that Noe or Security created or controls the tunnel.
4. **Lane evidence:** Noe's preview triage explicitly directs inspection “on the preview-hosting CTO VM” and frames corrective action as migration/reset/restart of that host's disposable synthetic DB. Security separately states it has no live DB access and that the preview-owning lane has server logs.
5. **Pluto VM negative control:** earlier direct inspection found no cloudflared/Next.js preview process on Pluto's VM; Pluto is not the host.
6. **Access attempts:** direct cloud messaging/injection paths to CTO/Security have repeatedly been HTTP 403 or otherwise unavailable; no non-invasive cloud lane has demonstrated shell/process control over the preview host.

## Interpretation

The `*.preview.devinapps.com` URL is consistent with a session-scoped preview endpoint, not a separately manageable org Devin App. Since org managed-app search shows no HaulStrata app owner, there is no alternate app manager to message or ask for restart. The backup Cloudflare quick tunnel likewise provides network reachability but not control-plane ownership; reaching the tunnel does not confer shell, database, process, or migration authority.

The exact physical host distinction remains partly indirect in lane evidence: Noe's triage calls it the CTO VM, while the operator runbook includes Windows PowerShell commands suitable for an owner/local Windows host. That discrepancy does not create an alternate control path. In either case, remediation requires whoever controls the actual preview host/process/environment: CTO session if it is the CTO VM, or owner/local access if the tunnel/process is owner-local. No third cloud lane currently has that control.

## Actionable routing path

1. **Primary route:** wake/engage CTO through an authorized user/owner path and have CTO execute `lane-evidence/noe/preview-remediation-operator-runbook-2026-12-17.md` on the preview host.
2. **Fallback route:** owner grants local-machine access to an authorized lane so that lane can identify the `next`/`cloudflared` process and execute the same disposable-preview runbook.
3. **Non-route:** Noe, Pluto, Security, Release Tester, or another cloud lane cannot validly restart/remigrate merely because they can reach the public tunnel or reproduce the failure. They lack demonstrated host/process/database control.

## Boundary

This is an ownership/control-path assessment only. It does not prove the preview DB state directly, does not remediate the environment, and does not authorize destructive reset except within the already-published disposable-preview operator runbook after exact host/database identity is confirmed.
