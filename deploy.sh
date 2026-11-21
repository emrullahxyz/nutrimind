#!/usr/bin/env bash
# Nutrimind — tek komutla build + sunucuya deploy.
# Kullanım (Git Bash): bash deploy.sh veya pnpm run deploy
set -euo pipefail

KEY="$HOME/Desktop/Projeler/.ssh/id_oracle"
SERVER="emrullah@92.5.42.0"
WEBROOT="/var/www/nutri"

echo "→ 1/3 build (tsc + vite)"
pnpm build

echo "→ 2/3 paketle + yükle"
archive=$(mktemp /tmp/nutri-dist.XXXXXXXXXX)
trap 'rm -f -- "$archive"' EXIT
remote_archive="/tmp/${archive##*/}"
tar -czf "$archive" -C dist .
scp -i "$KEY" -o ConnectTimeout=20 "$archive" "$SERVER:$remote_archive"

echo "→ 3/3 sunucuda aç"
ssh -i "$KEY" -o ConnectTimeout=20 "$SERVER" "bash -s -- '$WEBROOT' '$remote_archive'" <<'REMOTE'
set -euo pipefail
webroot=$1
archive=$2
workdir=
pending=
cleanup() {
  if [[ -n "$pending" ]]; then sudo rm -f -- "$pending"; fi
  if [[ "$workdir" == /tmp/nutri-release.* ]]; then find "$workdir" -depth -delete; fi
  rm -f -- "$archive"
}
trap cleanup EXIT

workdir=$(mktemp -d /tmp/nutri-release.XXXXXXXXXX)
staged="$workdir/dist"
mkdir "$staged"
tar -xzf "$archive" -C "$staged"
test -s "$staged/index.html"
entry_assets=$(grep -oE '/assets/[[:alnum:]_.-]+\.(js|css)' "$staged/index.html")
[[ "$entry_assets" == *.js* ]]
while IFS= read -r asset; do
  test -s "$staged$asset"
done <<< "$entry_assets"

publish_file() {
  local source=$1 target="$webroot/${1#"$staged"/}"
  if sudo cmp -s -- "$source" "$target"; then return; fi
  sudo mkdir -p -- "${target%/*}"
  pending=$(sudo mktemp "${target%/*}/.nutri-deploy.XXXXXXXXXX")
  sudo install -m 0644 -o www-data -g www-data -- "$source" "$pending"
  sudo mv -fT -- "$pending" "$target"
  pending=
}

# Keep existing bundles available to open tabs until and after the new index goes live.
find "$staged" -type f -print0 > "$workdir/files"
while IFS= read -r -d '' file; do
  if [[ "$file" != "$staged/index.html" ]]; then publish_file "$file"; fi
done < "$workdir/files"
publish_file "$staged/index.html"
REMOTE

echo "✓ canlı: https://nutri.emrullah.xyz"
