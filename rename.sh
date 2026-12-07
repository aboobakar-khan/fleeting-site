#!/bin/sh
# Rename the app across the whole site in one step:  ./rename.sh NewName newname
# Example: ./rename.sh Decay decay
set -e
[ -n "$1" ] && [ -n "$2" ] || { echo "usage: ./rename.sh NewName newname"; exit 1; }
FILES="index.html story.js film.js liquid.js faq.js grid.js reveal.js spotlight.js styles.css"
if sed -i '' "s/Decay/$1/g; s/decay/$2/g" $FILES 2>/dev/null; then :; else
  sed -i "s/Decay/$1/g; s/decay/$2/g" $FILES
fi
echo "renamed to $1 in: $FILES"
