#!/bin/sh
# Publishes the decks to the public mirror: copies only the files that make up the decks into
# public/ (a git-ignored clone of the mirror with its own history), checks them for the private
# words in research/private-patterns.txt, then commits and pushes. Nothing from research/ and no
# history of this repo ever reaches the mirror.
set -eu
root=$(git rev-parse --show-toplevel)
pub="$root/public"
fail() { echo "$*, nothing published" >&2; exit 1; }
[ -d "$pub/.git" ] || fail "clone the mirror first: git clone <url> public"
case "$(git -C "$pub" remote get-url origin)" in
  *github.com*) ;;
  *) fail "public/ must be a clone of the GitHub mirror" ;;
esac
# A clone of this private repo would push its whole history, research/ included.
if git -C "$pub" rev-parse -q --verify HEAD > /dev/null &&
   [ -n "$(git -C "$pub" rev-list HEAD -- research)" ]; then
  fail "public/ has research/ in its history"
fi
cd "$root"
# Publish the commit, not the working tree: uncommitted or untracked files never go out.
[ -z "$(git status --porcelain)" ] || fail "commit or remove local changes first"
make check

# Replace everything in public/ except its .git with the deck files from HEAD.
find "$pub" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
items=""
for item in index.html README.md PRESENTATION.md Makefile requirements.txt .gitignore \
            css js data assets dk2 scripts; do
  git cat-file -e "HEAD:$item" 2> /dev/null && items="$items $item"
done
# An empty list would archive the whole tree, research/ included.
[ -n "$items" ] || fail "no deck files found in HEAD"
# Archive to a file first, so a failed git archive stops here instead of an empty copy.
archive="$root/.git-publish.tar"
trap 'rm -f "$archive"' EXIT
# shellcheck disable=SC2086 # the list is a set of fixed names without spaces
git archive -o "$archive" HEAD -- $items
tar -x -C "$pub" -f "$archive"
[ -f "$pub/index.html" ] || fail "the copy has no index.html"
# The copy without research/ runs the generic checks (emails, amounts, paths) on its own.
(cd "$pub" && node scripts/check.js) || fail "the copy fails its own check"

# One word per line; spaces and Windows line endings are trimmed, comments and blanks skipped.
words=$(tr -d '\r' < research/private-patterns.txt | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' \
  | grep -v -e '^#' -e '^$' | paste -sd'|')
[ -n "$words" ] || { echo "no words in research/private-patterns.txt" >&2; exit 1; }
# grep exits 0 on a match, 1 on none and 2 on an error; only 1 is clean.
status=0
grep -r -a -i -l -E "$words" --exclude-dir=.git "$pub" || status=$?
if [ "$status" -ne 1 ]; then
  fail "private words found in the files above (or grep failed)"
fi

cd "$pub"
git add -A
if git diff --cached --quiet; then echo "the mirror is up to date"; exit 0; fi
git commit -q -m "Update from ai-journey $(git -C "$root" rev-parse --short HEAD)"
GIT_SSH_COMMAND="ssh -i $root/.ssh/deploy_key -o IdentitiesOnly=yes" git push -q origin HEAD:main
echo "published $(git rev-parse --short HEAD)"
