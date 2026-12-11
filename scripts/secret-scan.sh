#!/usr/bin/env bash
# Secret scan for CI. Usage: scripts/secret-scan.sh [<git log range>]
#  1. Fails if any .env file (other than .env.example) is tracked.
#  2. Runs Gitleaks over the given commit range (whole history when omitted).
set -euo pipefail

GITLEAKS_VERSION="8.30.1"

echo "::group::Tracked .env files"
envs=$(git ls-files | grep -E '(^|/)\.env($|\.)' | grep -vE '(^|/)\.env\.example$' || true)
if [[ -n "$envs" ]]; then
  echo "::error::.env files must not be committed: $envs"
  exit 1
fi
echo "None."
echo "::endgroup::"

echo "::group::Install Gitleaks ${GITLEAKS_VERSION}"
tmp=$(mktemp -d)
base="https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS_VERSION}"
tarball="gitleaks_${GITLEAKS_VERSION}_linux_x64.tar.gz"
curl -fsSL -o "$tmp/$tarball" "$base/$tarball"
curl -fsSL -o "$tmp/checksums.txt" "$base/gitleaks_${GITLEAKS_VERSION}_checksums.txt"
(cd "$tmp" && grep " $tarball\$" checksums.txt | sha256sum -c -)
tar -xzf "$tmp/$tarball" -C "$tmp" gitleaks
echo "::endgroup::"

range="${1:-}"
# A push's "before" is all zeros on a new branch: scan everything then.
if [[ -z "$range" || "$range" == 0000000000000000000000000000000000000000..* ]]; then
  echo "Scanning full history."
  "$tmp/gitleaks" git . --redact --no-banner --verbose --exit-code 1
else
  echo "Scanning commits $range."
  "$tmp/gitleaks" git . --redact --no-banner --verbose --exit-code 1 --log-opts="$range"
fi
