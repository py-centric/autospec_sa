#!/usr/bin/env bash
# End-to-end harness for the Tea suite.
#
# Why this exists: tea 1.2.1 refuses requests to loopback and private addresses
# through an SSRF guard that is not configurable from sut.yaml (its
# security_allowlist only covers paths and CLI commands). The supported escape
# hatch is the TEA_ALLOW_LOOPBACK environment variable. Setting it in the
# developer's shell would be invisible and easy to lose, so it is set here, in
# the one place that runs the suite.
#
# It also removes the two other manual steps that made the suite unreliable:
#   - tea needs sut.yaml, so it must run from the repository root
#   - the preview server must be running and the port must match the SUT

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

DIST_DIR="dist-afrihost"
SUITE="tests/ga_e2e.tea"

if [[ ! -f "$SUITE" ]]; then
  echo "run-e2e: suite not found at $SUITE" >&2
  exit 1
fi

if ! command -v tea >/dev/null 2>&1; then
  echo "run-e2e: tea is not on PATH" >&2
  exit 1
fi

# Deterministic build so the suite never tests a stale bundle.
echo "run-e2e: building $DIST_DIR"
bun run build >/dev/null

# A random free port, so the suite never collides with a dev server.
PORT="$(python3 - <<'PY'
import socket
s = socket.socket()
s.bind(("127.0.0.1", 0))
print(s.getsockname()[1])
s.close()
PY
)"

LOG="$(mktemp -t autospec-e2e-XXXXXX.log)"
# --bypass-lock: Vite refuses a second preview process per project, and a
# developer may already have one running for manual browsing.
bunx vite preview --outDir "$DIST_DIR" --port "$PORT" --host 127.0.0.1 --bypass-lock >"$LOG" 2>&1 &
SERVER_PID=$!

cleanup() {
  kill "$SERVER_PID" >/dev/null 2>&1 || true
  wait "$SERVER_PID" 2>/dev/null || true
  rm -f "$LOG"
}
trap cleanup EXIT

echo "run-e2e: waiting for preview on port $PORT"
ready=0
for _ in $(seq 1 40); do
  if curl -sf -o /dev/null --max-time 1 "http://127.0.0.1:$PORT/"; then
    ready=1
    break
  fi
  sleep 0.25
done

if [[ "$ready" -ne 1 ]]; then
  echo "run-e2e: preview server never became ready" >&2
  sed -n '1,40p' "$LOG" >&2 || true
  exit 1
fi

echo "run-e2e: executing $SUITE"
set +e
TEA_ALLOW_LOOPBACK=1 tea run "$SUITE" \
  --parser local \
  -E AUTOSPEC_HOST=127.0.0.1 \
  -E AUTOSPEC_PORT="$PORT" \
  "$@"
STATUS=$?
set -e

exit "$STATUS"
