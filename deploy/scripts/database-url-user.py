#!/usr/bin/env python3
"""Print the exact percent-encoded PostgreSQL role identity from LPOS_DATABASE_URL."""

import os
import sys
from urllib.parse import quote, unquote, urlparse

try:
    user = os.environ.get("LPOS_DATABASE_USER")
    if user is None:
        parsed = urlparse(os.environ.get("LPOS_DATABASE_URL", ""))
        if parsed.scheme not in {"postgres", "postgresql"}:
            raise ValueError("database URL must use postgres:// or postgresql://")
        user = unquote(parsed.username or "")
    if not user:
        raise ValueError("database role identity must include an explicit username")
except ValueError as error:
    print(f"invalid database URL role identity: {error}", file=sys.stderr)
    raise SystemExit(64) from error

print(quote(user, safe=""))
