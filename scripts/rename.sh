#!/usr/bin/env bash
# Rename this template instance to your library name.
# Usage: ./scripts/rename.sh <new-name>   (scoped names like @scope/name work)
set -euo pipefail

OLD="typescript-library-template"

if [ $# -ne 1 ]; then
  echo "usage: $0 <new-name>" >&2
  exit 1
fi
NEW="$1"
if ! printf '%s' "$NEW" | grep -Eq '^(@[a-z0-9][a-z0-9-]*/)?[a-z0-9][a-z0-9-]*$'; then
  echo "error: '$NEW' is not a valid npm package name (lowercase kebab, optional @scope/)" >&2
  exit 1
fi
REPO="${NEW##*/}"

cd "$(dirname "$0")/.."

# Replace the template name in every tracked file except this script
# (which must keep the old name to work) and the lockfile (regenerated
# by pnpm install below).
git ls-files | grep -vx 'scripts/rename.sh' | grep -vx 'pnpm-lock.yaml' |
  while IFS= read -r file; do
    if grep -q "$OLD" "$file"; then
      sed -i "s/$OLD/$REPO/g" "$file"
      echo "renamed in $file"
    fi
  done

# For a scoped package name, the package name and the example's
# dependency/import use the full @scope/name; repo URLs keep the
# unscoped repository name.
if [ "$NEW" != "$REPO" ]; then
  sed -i "s/\"name\": \"$REPO\"/\"name\": \"$NEW\"/" package.json
  sed -i "s/\"$REPO\": \"workspace:\*\"/\"$NEW\": \"workspace:*\"/" examples/node/package.json
  sed -i "s#from '$REPO'#from '$NEW'#; s#from '$REPO/#from '$NEW/#" examples/node/src/main.js
  sed -i "s/--filter $REPO-example-node/--filter $REPO-example-node/" examples/node/README.md
fi

echo
echo "Renamed to $NEW. Next steps:"
echo "  1. pnpm install            # regenerate the lockfile"
echo "  2. Update description, keywords, and README for your library"
echo "  3. Replace the greet example in src/ and test/ with your API"
echo "  4. pnpm check && pnpm test && pnpm package"
