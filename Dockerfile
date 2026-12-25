# Lease-Purchase OS — production image
# Multi-stage: deps -> build -> runtime. Immutable, stateless, non-root.
# PAPER-7: base images are pinned by immutable manifest-list digest (multi-arch
# index, cross-verified against two independent registry sources at pin time).
# CONTROLLED UPDATE PROCEDURE: bumping the base image means (1) resolve the new
# tag digest from the registry, (2) cross-verify the identical digest through a
# second independent source, (3) update all four pins in one commit with the
# digest value in the commit message, (4) never pin fewer than all stages --
# partial pinning reopens the substitution window it exists to close.
FROM node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293 AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev --ignore-scripts

FROM node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293 AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --ignore-scripts
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# synthetic build-time environment (pluto F1 repair 2026-12-23):
# `next build` evaluates route modules whose env schema (lib/env.ts) requires
# DATABASE_URL (min 1) and AUTH_SECRET (min 32) at module-init time. These values are
# BUILD-ONLY, synthetically invalid, and unreachable by construction — they exist so the
# build is hermetic in a clean runner with zero host secrets. Runtime containers never
# inherit them: real values arrive via Secrets Manager at task start, and no layer after
# this one references them. The build must never require a reachable database.
ENV DATABASE_URL="postgres://build-synthetic:build-synthetic@127.0.0.1:1/build_synthetic" \
    AUTH_SECRET="build-time-synthetic-not-a-secret-0000000000000000" \
    APP_ENV="production"
RUN npm run build


# migration image — full source + toolchain for controlled migration execution.
# production pattern: one-off ECS task (not the service) runs this image with the
# migration_owner credentials; migrations never execute inside the serving container,
# never at container startup, never from CI runners outside the VPC.
FROM node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293 AS migration
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN addgroup -S app && adduser -S app -G app
COPY --from=build --chown=app:app /app/node_modules ./node_modules
COPY --from=build --chown=app:app /app/scripts ./scripts
COPY --from=build --chown=app:app /app/db ./db
COPY --from=build --chown=app:app /app/lib ./lib
COPY --from=build --chown=app:app /app/package.json ./package.json
COPY --from=build --chown=app:app /app/tsconfig.json ./tsconfig.json
USER app
# default entrypoint is the controlled migration runner; the task passes
# MIGRATION_DATABASE_URL (migration_owner role) — never the runtime credential
CMD ["node", "--import", "tsx", "scripts/migrate.ts"]

FROM node:20-alpine@sha256:fb4cd12c85ee03686f6af5362a0b0d56d50c58a04632e6c0fb8363f609372293 AS runtime
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000
RUN addgroup -S app && adduser -S app -G app
COPY --from=deps --chown=app:app /app/node_modules ./node_modules
COPY --from=build --chown=app:app /app/.next ./.next
COPY --from=build --chown=app:app /app/public ./public
COPY --from=build --chown=app:app /app/package.json ./package.json
COPY --from=build --chown=app:app /app/next.config.* ./
USER app
EXPOSE 3000
# graceful shutdown: ecs sends SIGTERM, next.js drains
CMD ["node", "node_modules/.bin/next", "start"]
