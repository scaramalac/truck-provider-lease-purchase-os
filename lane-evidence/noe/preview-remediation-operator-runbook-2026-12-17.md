# NOE — disposable synthetic preview remediation operator runbook (2026-12-17)

Purpose: exact environmental corrective for the owner-visible preview hard-errors. This is **not** a product patch, not production authorization, and not batch/freeze-scope evasion. Use only on the disposable synthetic preview host/database.

## Failure signature to remediate

- `/operating-kpis` hard-errors, reference `276377625`
- `/settlements` hard-errors, reference `3272371285`
- `/dashboard`, `/profitability`, `/contractors`, `/escrow-reserves`, `/reports` render
- fully migrated scratch control is green

Likely cause: preview DB transcript behind app schema. Do not hand-patch individual columns.

## Step 1 — identify the actual preview working copy/process

Windows PowerShell:

```powershell
Get-CimInstance Win32_Process |
  Where-Object { $_.CommandLine -match 'next|cloudflared|npm' } |
  Select-Object ProcessId, Name, CommandLine
```

Look for the `next dev`/`next start` process and its working directory/repo path. If the working directory is not visible, inspect the open terminal/session that launched it or the surrounding command line. Do not stop cloudflared unless it is unhealthy; it can usually keep tunneling to the same local port.

## Step 2 — try canonical nondestructive migration first

In the exact preview repo working copy:

```powershell
npm run db:migrate
```

Expected: exit 0 and canonical migration-chain output. Then restart only the Next.js server process using the same command that was already running (`npm run dev` or `npm run start`, usually with the same port).

## Step 3 — only if migration lineage rejects the DB, reset disposable synthetic DB

Because the preview estate is synthetic/disposable, reset is acceptable **only after confirming the database is the preview synthetic DB, not any real/shared database**:

```powershell
$env:ALLOW_DESTRUCTIVE_RESET='1'
npm run db:reset
Remove-Item Env:ALLOW_DESTRUCTIVE_RESET
npm run db:migrate
npm run db:seed
npm run simulate:lifecycle
npm run simulate:lifecycle
```

The double lifecycle simulation matches existing idempotent-replay evidence and produces the richer owner-review estate. Then restart the Next.js server using the same command/port as before.

## Step 4 — verify owner-visible surfaces

Authenticate as `demo.owner.review@example.invalid` using the vault synthetic portal password, then verify:

- `/operating-kpis` renders without application-error boundary
- `/settlements` renders without application-error boundary
- `/dashboard` still renders

Do not paste the password into shell history or evidence. Do not commit `.env`, `.env.operations`, database dumps, or secrets.

## If reset/migration fails

Capture only the non-secret error text and migration name/version. Do not improvise schema edits. Report back into lane evidence; failures are environmental/inconclusive until exact DB identity and migration transcript are known.
