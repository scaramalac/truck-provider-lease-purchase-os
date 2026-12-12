#!/usr/bin/env python3
"""Print the exact percent-encoded PostgreSQL role identity from LPOS_DATABASE_URL."""

import os
import sys
from pathlib import Path
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parent))

from pg_exec import environment_from_url

try:
    user = os.environ.get("LPOS_DATABASE_USER")
    if user is None:
        environment = environment_from_url(os.environ.get("LPOS_DATABASE_URL", ""))
        user = environment.get("PGUSER", "")
    if not user:
        raise ValueError("database role identity must include an explicit username")
except ValueError as error:
    print(f"invalid database URL role identity: {error}", file=sys.stderr)
    raise SystemExit(64) from error

print(quote(user, safe=""))
