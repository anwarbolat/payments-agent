#!/usr/bin/env bash
# Deploy dist/ to a branch preview alias on Netlify (used by Branch Preview CI).
set -euo pipefail

SITE_ID="${NETLIFY_SITE_ID//[[:space:]]/}"
TOKEN="${NETLIFY_AUTH_TOKEN//[[:space:]]/}"
BRANCH="${GITHUB_REF_NAME:?GITHUB_REF_NAME is required}"

if [[ -z "$SITE_ID" || -z "$TOKEN" ]]; then
  echo "NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN must be set in GitHub Actions secrets."
  exit 1
fi

ALIAS="$(bash scripts/netlify-branch-alias.sh "$BRANCH")"

echo "Verifying Netlify site ${SITE_ID}…"
http_code="$(curl -sS -o /tmp/netlify-site.json -w "%{http_code}" \
  -H "Authorization: Bearer ${TOKEN}" \
  "https://api.netlify.com/api/v1/sites/${SITE_ID}")"

if [[ "$http_code" != "200" ]]; then
  echo "Netlify site lookup failed (HTTP ${http_code})."
  echo "Check repository secrets NETLIFY_SITE_ID and NETLIFY_AUTH_TOKEN (token needs access to this site)."
  jq -r '.message // .' /tmp/netlify-site.json 2>/dev/null || cat /tmp/netlify-site.json
  exit 1
fi

site_name="$(jq -r '.name // "unknown"' /tmp/netlify-site.json)"
echo "Deploying dist/ to site \"${site_name}\" with alias \"${ALIAS}\"…"

run_deploy() {
  npx netlify deploy \
    --dir=dist \
    --site="$SITE_ID" \
    --auth="$TOKEN" \
    --alias="$ALIAS"
}

if ! run_deploy; then
  echo "Netlify deploy failed; retrying once in 20s…"
  sleep 20
  run_deploy
fi
