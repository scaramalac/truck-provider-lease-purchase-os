#!/usr/bin/env python3
"""Execute a PostgreSQL client command with PG* variables parsed from LPOS_DATABASE_URL.

This keeps database passwords out of command-line arguments. It intentionally supports
one host and a small explicit set of libpq query parameters so unsupported connection
options fail closed instead of being silently ignored.
"""

import os
import sys
from urllib.parse import parse_qsl, unquote, urlparse

SUPPORTED_QUERY_PARAMETERS = {
    "application_name": "PGAPPNAME",
    "connect_timeout": "PGCONNECT_TIMEOUT",
    "sslcert": "PGSSLCERT",
    "sslkey": "PGSSLKEY",
    "sslmode": "PGSSLMODE",
    "sslrootcert": "PGSSLROOTCERT",
}


def environment_from_url(database_url: str) -> dict[str, str]:
    parsed = urlparse(database_url)
    if parsed.scheme not in {"postgres", "postgresql"}:
        raise ValueError("database URL must use postgres:// or postgresql://")
    if not parsed.path or parsed.path == "/":
        raise ValueError("database URL must include a database name")

    env = {key: value for key, value in os.environ.items() if not key.startswith("PG")}
    if os.environ.get("PGPASSFILE"):
        env["PGPASSFILE"] = os.environ["PGPASSFILE"]
    env["PGDATABASE"] = unquote(parsed.path.lstrip("/"))
    if parsed.hostname:
        env["PGHOST"] = unquote(parsed.hostname)
    if parsed.port:
        env["PGPORT"] = str(parsed.port)
    if parsed.username:
        env["PGUSER"] = unquote(parsed.username)
    if parsed.password:
        env["PGPASSWORD"] = unquote(parsed.password)

    for key, value in parse_qsl(parsed.query, keep_blank_values=True):
        mapped = SUPPORTED_QUERY_PARAMETERS.get(key)
        if mapped is None:
            raise ValueError(f"unsupported database URL query parameter: {key}")
        env[mapped] = value

    return env


def main() -> int:
    if len(sys.argv) < 2:
        print("usage: LPOS_DATABASE_URL=<url> pg_exec.py <command> [args...]", file=sys.stderr)
        return 64
    database_url = os.environ.get("LPOS_DATABASE_URL")
    if not database_url:
        print("LPOS_DATABASE_URL is required", file=sys.stderr)
        return 64
    try:
        env = environment_from_url(database_url)
    except ValueError as error:
        print(f"invalid database URL shape: {error}", file=sys.stderr)
        return 64
    argv = [argument.replace("{PGDATABASE}", env["PGDATABASE"]) for argument in sys.argv[1:]]
    os.execvpe(argv[0], argv, env)
    return 127


if __name__ == "__main__":
    raise SystemExit(main())
