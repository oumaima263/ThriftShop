#!/usr/bin/env bash
# Run on the VPS from /opt/oumaima/app after .env exists.
set -eu

cd "$(dirname "$0")/.."
APP_ROOT="$(pwd)"
export DOCKER_API_VERSION=1.41
export DOCKER_BUILDKIT=1
export COMPOSE_DOCKER_CLI_BUILD=1

echo "==> DealDrop VPS deploy in ${APP_ROOT}"

if [ ! -f .env ]; then
  echo "ERROR: .env missing."
  exit 1
fi

echo "==> Stopping stale builds/containers..."
docker compose down --remove-orphans 2>/dev/null || true
docker builder prune -f --filter "until=24h" 2>/dev/null || true

echo "==> Building API image..."
docker compose build --progress=plain api

echo "==> Building WEB image..."
docker compose build --progress=plain web

echo "==> Starting stack..."
docker compose up -d

echo "==> Waiting for PostgreSQL..."
for i in $(seq 1 45); do
  if docker compose exec -T postgres pg_isready -U "${POSTGRES_USER:-oumaima}" -d "${POSTGRES_DB:-db_oumaima}" >/dev/null 2>&1; then
    echo "PostgreSQL is ready."
    break
  fi
  if [ "$i" -eq 45 ]; then
    echo "ERROR: PostgreSQL not ready."
    docker compose logs postgres --tail 50
    exit 1
  fi
  sleep 2
done

echo "==> Applying Prisma schema..."
docker compose exec -T api sh -c 'cd /app/packages/database && npx prisma db push --schema=./prisma/schema.prisma --accept-data-loss'

echo "==> Container status"
docker compose ps

echo "==> Health checks"
curl -sf -o /dev/null -w "WEB :3100 -> HTTP %{http_code}\n" http://127.0.0.1:3100 || echo "WEB :3100 -> FAILED"
curl -sf http://127.0.0.1:3101/health || echo "API :3101 -> FAILED"
curl -sf -o /dev/null -w "Nginx :8095 -> HTTP %{http_code}\n" http://127.0.0.1:8095 || echo "Nginx :8095 -> FAILED"

echo "==> Done. Public URL: http://72.60.132.58:8095"
