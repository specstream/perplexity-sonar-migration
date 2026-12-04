#!/usr/bin/env bash
# Perplexity Search API request on SpecStream. Usage: bash search.sh "your question"
set -euo pipefail
QUERY="${1:-OSHA citations for warehouses in Texas this year}"
curl -sS https://api.specstream.ai/perplexity/search \
  -H "Authorization: Bearer ${SPECSTREAM_API_KEY:-}" \
  -H "Content-Type: application/json" \
  -d "$(python3 -c 'import json,sys; print(json.dumps({"query": sys.argv[1], "max_results": 5}))' "$QUERY")"
echo
