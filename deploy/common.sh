#!/usr/bin/env bash
set -euo pipefail
BASE=${OI_DEPLOY_ROOT:-/opt/opportunity-intelligence}
[[ "$BASE" = /* && "$BASE" != / && ! -L "$BASE" ]] || { echo 'Invalid deployment root' >&2; exit 1; }
BASE=$(realpath -e -- "$BASE")
[[ "$BASE" != / ]] || exit 1
for dir in releases incoming logs manifests successes; do
  [[ -d "$BASE/$dir" && ! -L "$BASE/$dir" && "$(realpath -e -- "$BASE/$dir")" == "$BASE/$dir" ]] || { echo "Invalid directory: $dir" >&2; exit 1; }
done
exec 9>"$BASE/.deploy.lock"
flock -x 9
valid_sha() { [[ "$1" =~ ^[0-9a-f]{40}$ ]]; }
verify() {
  local dir=$1 manifest=$2 actual
  [[ -d "$dir" && ! -L "$dir" && -f "$dir/index.html" && -f "$manifest" && ! -L "$manifest" ]] || return 1
  [[ -z "$(find "$dir" ! -type d ! -type f -print -quit)" ]] || return 1
  actual=$(mktemp "$BASE/logs/files.XXXXXXXX")
  (cd "$dir" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum) > "$actual"
  if ! cmp -s "$manifest" "$actual"; then rm -f -- "$actual"; return 1; fi
  rm -f -- "$actual"
}
link_sha() {
  local link=$1 target
  [[ -L "$BASE/$link" ]] || return 1
  target=$(readlink "$BASE/$link")
  [[ "$target" =~ ^releases/([0-9a-f]{40})$ ]] || return 1
  printf '%s' "${BASH_REMATCH[1]}"
}
switch_link() {
  local name=$1 sha=$2 tmp="$BASE/.${1}.$$"
  [[ ! -e "$BASE/$name" || -L "$BASE/$name" ]] || return 1
  ln -s "releases/$sha" "$tmp"
  mv -Tf -- "$tmp" "$BASE/$name"
}
log() { printf '%s %s\n' "$(date -u +%FT%TZ)" "$*" >> "$BASE/logs/deploy.log"; }
