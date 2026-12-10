#!/usr/bin/env bash
set -euo pipefail
root=$(mktemp -d)
trap 'rm -rf -- "$root"' EXIT
export OI_DEPLOY_ROOT="$root/site"
mkdir -p "$OI_DEPLOY_ROOT"/{releases,incoming,logs,manifests,successes}
scripts=$(cd "$(dirname "$0")" && pwd)
stage() {
  local run=$1 content=$2 dir="$OI_DEPLOY_ROOT/incoming/$1"
  mkdir -p "$dir/dist"
  printf '%s\n' "$content" > "$dir/dist/index.html"
  (cd "$dir/dist" && find . -type f -print0 | LC_ALL=C sort -z | xargs -0 sha256sum > "$dir/SHA256SUMS")
}
a=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
b=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
c=cccccccccccccccccccccccccccccccccccccccc
stage 1-1 first
bash "$scripts/deploy.sh" "$a" 1-1
[[ $(readlink "$OI_DEPLOY_ROOT/current") == "releases/$a" ]]
stage 2-1 second
bash "$scripts/deploy.sh" "$b" 2-1
[[ $(readlink "$OI_DEPLOY_ROOT/previous") == "releases/$a" ]]
stage 3-1 third
printf 'corruption\n' >> "$OI_DEPLOY_ROOT/incoming/3-1/dist/index.html"
if bash "$scripts/deploy.sh" "$c" 3-1; then echo 'Corrupted upload accepted' >&2; exit 1; fi
[[ $(readlink "$OI_DEPLOY_ROOT/current") == "releases/$b" ]]
bash "$scripts/rollback.sh"
[[ $(readlink "$OI_DEPLOY_ROOT/current") == "releases/$a" ]]
[[ $(cat "$OI_DEPLOY_ROOT/current/index.html") == first ]]
[[ $(readlink "$OI_DEPLOY_ROOT/previous") == "releases/$b" ]]
echo 'Deployment simulation passed'
