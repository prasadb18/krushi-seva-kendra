#!/usr/bin/env bash
# Applies the migrations to a throwaway Postgres in Docker and runs db_test.sql.
set -euo pipefail
cd "$(dirname "$0")/.."
name=ksk-db-test-$$
docker run -d --rm --name "$name" -e POSTGRES_PASSWORD=x postgres:16-alpine >/dev/null
trap 'docker stop "$name" >/dev/null' EXIT
until docker exec "$name" pg_isready -U postgres -q 2>/dev/null; do sleep 0.5; done
sleep 1
for f in tests/supabase_shim.sql migrations/*.sql tests/db_test.sql; do
  docker exec -i "$name" psql -q -o /dev/null -v ON_ERROR_STOP=1 -U postgres <"$f"
done
