#!/usr/bin/env bash
# Publish a directory (dist/ or placeholder/) as the gh-pages branch and push it over SSH.
# Usage, from the repo root: bash scripts/deploy.sh <dir> [--fresh]
#   --fresh  start gh-pages as a single new commit (drops its history) and force-push it
# Uses git plumbing with a temporary index, so the working tree and current branch are untouched,
# and the push runs from the repo root with its local SSH config.
set -euo pipefail
src="${1:?usage: deploy.sh <dir> [--fresh]}"
fresh="${2:-}"
root="$(git rev-parse --show-toplevel)"
cd "$root"
src="$(cd "$src" && pwd)"
[ -f "$src/index.html" ] || { echo "deploy: $src/index.html missing" >&2; exit 1; }

url="$(git remote get-url origin)"
case "$url" in
  git@github.com:*) ;;
  *) echo "deploy: refusing, origin is not an SSH remote ($url)" >&2; exit 1 ;;
esac
[ -n "$(git config --local --get core.sshCommand || true)" ] || { echo "deploy: refusing, repo-local core.sshCommand (deploy key) is not set" >&2; exit 1; }

touch "$src/.nojekyll"   # serve files as-is (no Jekyll processing)
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
(cd "$src" && GIT_INDEX_FILE="$tmp/index" git --git-dir="$root/.git" --work-tree=. add -A -f .)
tree="$(GIT_INDEX_FILE="$tmp/index" git write-tree)"

rev="$(git rev-parse --short HEAD 2>/dev/null || echo none)"
parent=""
[ "$fresh" = "--fresh" ] || parent="$(git rev-parse -q --verify refs/heads/gh-pages || git rev-parse -q --verify refs/remotes/origin/gh-pages || true)"
commit="$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "Deploy $(basename "$src") from ${rev}")"
git update-ref refs/heads/gh-pages "$commit"
if [ "$fresh" = "--fresh" ]; then git push --force origin gh-pages; else git push origin gh-pages; fi
echo "deploy: pushed gh-pages ${commit:0:7} ($(basename "$src") from ${rev})"
