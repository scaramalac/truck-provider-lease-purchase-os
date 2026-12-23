# Lease-Purchase OS — production image
# Multi-stage: deps -> build -> runtime. Immutable, stateless, non-root.
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev --ignore-scripts

FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --ignore-scripts
COPY . .
# Build-only synthetic configuration. These values are not credentials, are never
# copied into runtime environment metadata, and intentionally point at an unreachable
# database so prerender-time database dependence fails closed instead of silently
# baking environment-specific data into the image. Real configuration arrives only
# as runtime/container-task environment.
ENV NEXT_TELEMETRY_DISABLED=1 \
    APP_ENV=test \
    DATABASE_URL=postgresql://build-only@127.0.0.1:1/build_only \
    DATABASE_URL_MANAGEMENT=postgresql://build-only@127.0.0.1:1/build_only \
    DATABASE_URL_CONTRACTOR=postgresql://build-only@127.0.0.1:1/build_only \
    DATABASE_URL_ANONYMOUS=postgresql://build-only@127.0.0.1:1/build_only \
    DATABASE_URL_SYSTEM=postgresql://build-only@127.0.0.1:1/build_only \
    AUTH_SECRET=build-time-only-not-a-secret-0123456789abcdef
RUN npm run build


# migration image — full source + toolchain for controlled migration execution.
# production pattern: one-off ECS task (not the service) runs this image with the
# migration_owner credentials; migrations never execute inside the serving container,
# never at container startup, never from CI runners outside the VPC.
FROM node:20-alpine AS migration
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

FROM node:20-alpine AS runtime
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
