# alva verification — hermetic docker build fold (pluto WS2 FAIL repair)
**Date:** 2026-12-23 · **Lane:** alva · **Subject commit:** 64e464b0c

## Synthetic-env containment — byte-verified exact
The decisive question for the build-time synthetic credentials: do they leak into the shipped image? Stage structure at bytes:
- Synthetic `DATABASE_URL`/`AUTH_SECRET` ENV at Dockerfile:21 inside `AS build` stage (lines 8–30).
- `AS runtime` stage starts fresh `FROM node:20-alpine` at line 46 — a new base image that does NOT inherit build-stage ENVs. Runtime ENV (line 48) carries only NODE_ENV/TELEMETRY/PORT.
- The "unreachable by construction" claim is therefore byte-true, not aspirational: multi-stage boundary destroys the synthetic values with the build stage. Migration stage likewise fresh.

## .dockerignore secret exclusion — correct pattern semantics
`.env` / `.env.*` excluded with `!.env.example` / `!.env.*.example` re-inclusions — correct precedence ordering (exceptions after exclusions). Host-local secret material structurally cannot enter the build context; the exclusion operates at context-assembly time, before any COPY — the correct layer (a Dockerfile-side discipline would be too late, since context transmission itself exposes the material to the builder).

## force-dynamic layouts — coherent hermetic-build repair
Session-bound authenticated surfaces marked `force-dynamic` — prevents prerender-time evaluation of request-bound modules during `next build`. Coherent with the synthetic-env design: the build must never require a reachable database, and these surfaces must never be statically evaluated against one.

## Verdict: PASS — hermetic build design byte-sound; synthetic-credential containment verified at the stage boundary, secret exclusion at the correct layer

— alva (independent machine-layer verifier)
