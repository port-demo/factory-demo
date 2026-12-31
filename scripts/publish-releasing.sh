#!/usr/bin/env bash
# Puts the "releasing" page at release-<work item>/, so the release link never shows the old app or a 404.
# Does nothing if something is already published there.
#   scripts/publish-releasing.sh <work item>
set -euo pipefail
dir="release-$1"
git fetch -q --depth=1 origin gh-pages
if git cat-file -e "FETCH_HEAD:$dir/index.html" 2>/dev/null; then echo "$dir/ is already published"; exit 0; fi
page=$(mktemp -d)
cp "$(dirname "$0")/releasing.html" "$page/index.html"
"$(dirname "$0")/publish-preview.sh" "$dir" "$page" "Releasing page for $1"
