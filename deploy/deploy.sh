#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$(realpath -e -- "$0")")/common.sh"
[[ $# == 2 ]] || { echo 'Usage: deploy.sh SHA RUN_ID' >&2; exit 1; }
sha=$1 run=$2
valid_sha "$sha" && [[ "$run" =~ ^[0-9]+-[0-9]+$ ]] || { echo 'Invalid SHA or run ID' >&2; exit 1; }
stage="$BASE/incoming/$run"
[[ -d "$stage" && ! -L "$stage" && "$(realpath -e -- "$stage")" == "$stage" ]] || { echo 'Invalid staging directory' >&2; exit 1; }
verify "$stage/dist" "$stage/SHA256SUMS" || { echo 'Upload integrity check failed' >&2; exit 1; }
if [[ -e "$BASE/releases/$sha" || -L "$BASE/releases/$sha" ]]; then
  verify "$BASE/releases/$sha" "$stage/SHA256SUMS" || { echo 'Existing release differs' >&2; exit 1; }
  if [[ -e "$BASE/manifests/$sha" ]]; then cmp -s "$stage/SHA256SUMS" "$BASE/manifests/$sha" || exit 1; else cp -- "$stage/SHA256SUMS" "$BASE/manifests/$sha"; fi
else
  mv -T -- "$stage/dist" "$BASE/releases/$sha"
  cp -- "$stage/SHA256SUMS" "$BASE/manifests/$sha"
fi
old=''
if [[ -e "$BASE/current" || -L "$BASE/current" ]]; then old=$(link_sha current) || { echo 'Invalid current link' >&2; exit 1; }; fi
if [[ "$old" != "$sha" ]]; then
  if [[ -n "$old" ]]; then switch_link previous "$old"; fi
  switch_link current "$sha"
fi
log "deploy $sha previous=${old:-none}"
touch "$BASE/successes/$sha"
echo "Activated $sha"
# Keep at least five successful versions, plus current and previous.
mapfile -t releases < <(find "$BASE/successes" -mindepth 1 -maxdepth 1 -type f -printf '%T@ %f\n' | sort -rn | cut -d' ' -f2-)
previous=$(link_sha previous || true)
for ((i=5; i<${#releases[@]}; i++)); do
  candidate=${releases[i]}
  valid_sha "$candidate" || continue
  [[ "$candidate" != "$sha" && "$candidate" != "$previous" ]] || continue
  [[ ! -L "$BASE/releases/$candidate" && "$(realpath -e -- "$BASE/releases/$candidate")" == "$BASE/releases/$candidate" ]] || continue
  rm -rf --one-file-system -- "$BASE/releases/$candidate"
  rm -f -- "$BASE/manifests/$candidate"
  rm -f -- "$BASE/successes/$candidate"
done
