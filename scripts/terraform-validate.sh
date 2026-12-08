#!/usr/bin/env sh
set -eu

if ! command -v terraform >/dev/null 2>&1; then
  echo "terraform CLI is required (>= 1.11, < 2.0)." >&2
  exit 127
fi

find infrastructure -type f -name '*.tf' -exec dirname {} \; | sort -u | while IFS= read -r directory; do
  echo "Validating ${directory}"
  terraform -chdir="${directory}" init -backend=false -input=false >/dev/null
  terraform -chdir="${directory}" validate
done
