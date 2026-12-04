#!/usr/bin/env sh
# Creates the GitHub repository from this folder and pushes it. Requires the GitHub CLI: https://cli.github.com
# Usage: sh tools/publish-github.sh [repo-name] [public|private]
set -e
NAME="${1:-shift-calendar}"; VIS="${2:-public}"
gh auth status >/dev/null 2>&1 || gh auth login
gh repo create "$NAME" --"$VIS" --source=. --remote=origin --push \
  --description "Shift calendar with pay calculation, profiles, themes and uk/en/pl UI"
echo "Done. Enable Pages: Settings > Pages > Source: GitHub Actions"
