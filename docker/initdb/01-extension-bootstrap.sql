-- Provisioning contract for application extensions (adjudicated doctrine for the
-- 0027 clean-bootstrap defect): extensions must be owned by a non-migrating
-- bootstrap role. Migration 0027's search_path hardening loop alters every
-- public-schema function owned by the migrating role; extension-owned objects
-- must be excluded by ownership, so the migration role must never own
-- extension aggregates (citext min/max) or functions.
--
-- This script runs once via /docker-entrypoint-initdb.d on first cluster init,
-- before any migration executes. It mirrors the canonical environment where
-- bootstrap_admin owns citext.

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'bootstrap_admin') then
    create role bootstrap_admin superuser login;
  end if;
end
$$;

set role bootstrap_admin;

create extension if not exists citext;
create extension if not exists pgcrypto;
create extension if not exists btree_gist;

reset role;
