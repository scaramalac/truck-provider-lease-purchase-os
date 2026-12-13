#!/usr/bin/env python3
"""Provision synthetic runtime actor database roles without exposing passwords.

PostgreSQL role creation is cluster infrastructure, not schema migration logic. This
script uses a controlled provisioning connection, derives runtime role identities and
passwords from the actor-specific database URLs, creates or updates login roles, and
prints no credential material. It is intended for local synthetic bootstrap and CI;
production/staging role provisioning must use the approved secret manager/control plane.
"""

import os
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote, urlparse

from pg_exec import environment_from_url


def load_env_file(path: Path) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line or line.lstrip().startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        if key and key not in os.environ:
            os.environ[key] = value


def load_operations_env() -> None:
    root = Path(__file__).resolve().parents[2]
    load_env_file(root / ".env")
    load_env_file(root / ".env.operations")


ROLE_URL_VARIABLES = {
    "management": "DATABASE_URL_MANAGEMENT",
    "contractor": "DATABASE_URL_CONTRACTOR",
    "anonymous": "DATABASE_URL_ANONYMOUS",
    "system": "DATABASE_URL_SYSTEM",
}


def sql_literal(value: str) -> str:
    return "'" + value.replace("'", "''") + "'"


def parse_actor_url(variable: str, value: str) -> tuple[str, str]:
    parsed = urlparse(value)
    if parsed.scheme not in {"postgres", "postgresql"}:
        raise ValueError(f"{variable} must use postgres:// or postgresql://")
    username = unquote(parsed.username or "")
    password = unquote(parsed.password or "")
    if not username or not password:
        raise ValueError(f"{variable} must include a role username and password")
    return username, password


def main() -> int:
    load_operations_env()
    provisioning_url = os.environ.get("PROVISIONING_DATABASE_URL") or os.environ.get("POSTGRES_ADMIN_DATABASE_URL")
    if not provisioning_url:
        print("PROVISIONING_DATABASE_URL or POSTGRES_ADMIN_DATABASE_URL is required", file=sys.stderr)
        return 64

    actors: dict[str, tuple[str, str]] = {}
    try:
        for actor_class, variable in ROLE_URL_VARIABLES.items():
            value = os.environ.get(variable)
            if not value and actor_class == "anonymous":
                value = os.environ.get("DATABASE_URL", "")
            if not value:
                print(f"{variable} is required for runtime role provisioning", file=sys.stderr)
                return 64
            actors[actor_class] = parse_actor_url(variable, value)
    except ValueError as error:
        print(str(error), file=sys.stderr)
        return 64

    role_names = [identity for identity, _password in actors.values()]
    if len(set(role_names)) != len(role_names):
        print("runtime actor database role usernames must be distinct", file=sys.stderr)
        return 64

    statements = []
    for actor_class in ("management", "contractor", "anonymous", "system"):
        role_name, password = actors[actor_class]
        role_literal = sql_literal(role_name)
        password_literal = sql_literal(password)
        statements.append(
            f"""-- {actor_class}
  if not exists (select 1 from pg_roles where rolname = {role_literal}) then
    execute format('create role %I login nosuperuser nocreatedb nocreaterole noreplication nobypassrls noinherit password %L', {role_literal}, {password_literal});
  else
    execute format('alter role %I with login nosuperuser nocreatedb nocreaterole noreplication nobypassrls noinherit password %L', {role_literal}, {password_literal});
  end if;"""
        )

    sql = "do $$\nbegin\n" + "\n".join(statements) + "\nend\n$$;\n"
    env = environment_from_url(provisioning_url)
    result = subprocess.run(
        ["psql", "--no-psqlrc", "--quiet", "--set=ON_ERROR_STOP=1"],
        input=sql,
        text=True,
        env=env,
        check=False,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    if result.returncode:
        error_output = result.stderr or "runtime actor role provisioning failed"
        for _role_name, password in actors.values():
            error_output = error_output.replace(password.replace("'", "''"), "<redacted>")
            error_output = error_output.replace(password, "<redacted>")
        print(error_output.strip(), file=sys.stderr)
        return result.returncode
    print("runtime actor roles provisioned; no secret values were printed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
