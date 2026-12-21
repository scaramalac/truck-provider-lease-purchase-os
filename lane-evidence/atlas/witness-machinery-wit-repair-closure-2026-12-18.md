# WIT-F1/F2/F3 repair closure — witness machinery (atlas, CTO directive D4)

date: 2026-12-18 · executor: atlas (machinery owner, D4 assignment) · commit: see branch tip
input: `arman/witness-git-trust-and-dotenv-critical-input-2026-12-18.md` + current-bytes addendum

## findings accepted — all three substantive, repaired at root

### WIT-F1 — ambient-PATH git contamination of certification witnesses (critical)

arman reproduced: a fake `git.exe` earlier in PATH produced false `checkoutCleanAtStart: true`,
all-zeros `headSha`, `autocrlfInputVerified=true` — while the journal hash chain still verified.
the chain proves entries were not post-hoc edited; it never proves the measurements were true.

repair: `explicitGitExe()` in freeze-journal — every git-using witness kind
(checkout-clean, autocrlf-input, harness-contract) now requires `--git` or `UAT_GIT_BIN`,
refuses without it, sha256-records the exact executable into the witness evidence. zero ambient
`spawnSync('git', ...)` invocations remain in the file (machine-verified: count 0). this is the
same explicitExe discipline already canonized for ss/psql/getconf/launcher-git, extended to the
witness machinery itself — the gap was that the journal predated the doctrine's generalization.

live verification: witness invocation without `--git` refuses rc≠0 naming the doctrine.

### WIT-F2 — status-clean is not exact-worktree clean

`git status --porcelain` empty is correct git-status semantics but not residue-absence evidence:
pin-bound ignore rules (`.env`, `.env.*`, `*.log`…) hide exactly the residue class that matters.

repair: the witness now conjoins status-clean with direct filesystem enumeration — no dependence
on git ignore semantics for the certification gate. ignored/untracked residue is additionally
inventoried into the evidence honestly (never a pass/fail shortcut; the inventory is record).

### WIT-F3 — dotenv loading defeats spawn-env controlled absence (critical, the new connection)

arman established: Next 16.5.1 production server statically invokes `@next/env.loadEnvConfig`
on the project root; the exact mechanism populates controlled keys (DATABASE_URL_SYSTEM,
MIGRATION_DATABASE_URL) from `.env` when absent from the spawn environment. launcher controlled
absence-by-construction covered only the inherited spawn env — not post-spawn framework mutation.

repair, two layers:

1. **launcher construction gate** — precondition-first: before the probes even run, direct
   filesystem enumeration of the exact production-mode loadable set
   (`.env`, `.env.local`, `.env.production`, `.env.production.local`) in the worktree root.
   residue present = refuse rc 2, never spawn. recorded in the artifact as
   `dotenvLoadableAbsenceVerified` with mechanism documentation.
2. **journal checkout-clean witness** — the same enumeration conjoined into
   `checkoutCleanAtStart`; a dirty-status OR dotenv-residue worktree witnesses false.

**live verification on the real accident instance**: this working copy itself carries `.env`
developer residue — precisely arman's benign-accident class in the flesh. post-repair:
- journal witness on the live copy: `checkoutCleanAtStart = false`, `dotenvLoadableResidue: [".env"]`
- launcher invocation on the live copy: refuses rc 2 — "dotenv-loadable residue present in
  worktree root: .env — the launcher never spawns into this state" — before any probe execution

the mechanism-exact scoping is deliberate: `.env.example` / `.env.operations.example` are
pin-tracked legitimate files and are NOT in next's production-mode loadable set; the gate targets
exactly what the framework loads, nothing broader.

## controls

- journal/producer **39/39** — new FM-C36/37 (live ambient-refusal on all three git-using kinds),
  FM-C38/39 (static source invariants: zero ambient invocations, exact loadable set, filesystem
  enumeration construction, conjoined truth value)
- launcher **8/8** — new LA-C8: gate presence, precondition-ordering before probes AND spawn,
  artifact recording, git-ignore-independent enumeration
- checklist: `--git "$UAT_GIT_BIN"` threaded through harness-contract/autocrlf-input/checkout-clean
  invocations

## honest scope notes

- posix behavior of the new enumeration is platform-trivial (`fs.existsSync`, no platform
  semantics) — verified structurally; live Linux verification belongs to the verification cycle.
- the gate closes the dotenv *file* reintroduction path. environment mutation by other means
  (e.g. a mutated build artifact) is the harness-contract/pin-verification layer's province,
  unchanged.
- `.env` hygiene in operator working copies is now enforced by construction — the binding run's
  fresh checkout will witness clean; any operator copy carrying residue cannot produce a false
  clean witness.

Generated with [Devin](https://devin.ai)
