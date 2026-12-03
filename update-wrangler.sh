#!/usr/bin/env bash
# set-worker-env.sh: point wrangler.jsonc at a target worker, then verify the change.
#
# Usage:
#   ./set-worker-env.sh -e staging
#   ./set-worker-env.sh -e production
#   ./set-worker-env.sh -e staging -t customcads-stg -f wrangler.jsonc -b customcads-local

set -euo pipefail

usage() {
  cat <<EOF
Usage: $(basename "$0") -e <staging|production> [options]

Options:
  -e ENV    Target environment: staging or production (required)
  -b NAME   Worker name to replace (default: customcads-local)
  -f FILE   Wrangler config file (default: wrangler.jsonc)
  -h        Show this help
EOF
  exit 1
}

ENVIRONMENT=""
FROM_NAME="customcads-local"
CONFIG="wrangler.jsonc"

while getopts ":e:t:b:f:h" opt; do
  case "$opt" in
    e) ENVIRONMENT="$OPTARG" ;;
    b) FROM_NAME="$OPTARG" ;;
    f) CONFIG="$OPTARG" ;;
    h) usage ;;
    :) echo "Error: -$OPTARG requires a value" >&2; usage ;;
    *) echo "Error: unknown option -$OPTARG" >&2; usage ;;
  esac
done

case "$ENVIRONMENT" in
  staging|production) ;;
  "") echo "Error: -e is required" >&2; usage ;;
  *) echo "Error: -e must be 'staging' or 'production', got '$ENVIRONMENT'" >&2; exit 1 ;;
esac

TARGET_NAME="${TARGET_NAME:-customcads-$ENVIRONMENT}"

if [[ ! -f "$CONFIG" ]]; then
  echo "::error::Config file not found: $CONFIG" >&2
  exit 1
fi

# Match only the top-level "name" key, not "database_name" or similar.
NAME_PATTERN="\"name\"[[:space:]]*:[[:space:]]*\"${FROM_NAME}\""

if ! grep -Eq "$NAME_PATTERN" "$CONFIG"; then
  echo "::error::'$FROM_NAME' not found in $CONFIG. Nothing to replace." >&2
  exit 1
fi

echo "Setting worker name in $CONFIG: $FROM_NAME -> $TARGET_NAME ($ENVIRONMENT)"
sed -i -E "s|${NAME_PATTERN}|\"name\": \"${TARGET_NAME}\"|" "$CONFIG"

# Verify the substitution actually happened.
if ! grep -Eq "\"name\"[[:space:]]*:[[:space:]]*\"${TARGET_NAME}\"" "$CONFIG"; then
  echo "::error::Worker name substitution failed in $CONFIG" >&2
  exit 1
fi

echo "Done. Worker name is now '$TARGET_NAME'."
