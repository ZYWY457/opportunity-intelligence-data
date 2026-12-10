#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$(realpath -e -- "$0")")/common.sh"
[[ $# == 0 ]] || { echo 'Usage: rollback.sh' >&2; exit 1; }
target=$(link_sha previous) || { echo 'No valid previous release' >&2; exit 1; }
old=$(link_sha current) || { echo 'No valid current release' >&2; exit 1; }
verify "$BASE/releases/$target" "$BASE/manifests/$target" || { echo 'Previous release failed integrity check' >&2; exit 1; }
if [[ "$target" != "$old" ]]; then
  switch_link current "$target"
  switch_link previous "$old"
fi
log "rollback $old -> $target"
echo "Restored $target"
