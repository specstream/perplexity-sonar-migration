#!/usr/bin/env bash
# Sonar chat request on SpecStream, streamed. Usage: bash sonar_chat.sh "your question"
set -euo pipefail
QUESTION="${1:-What changed in Clay pricing in 2026?}"
curl -sSN https://api.specstream.ai/perplexity/chat/completions \
  -H "Authorization: Bearer ${SPECSTREAM_API_KEY:-}" \
  -H "Content-Type: application/json" \
  -d "$(python3 -c 'import json,sys; print(json.dumps({"model": "sonar", "stream": True, "messages": [{"role": "user", "content": sys.argv[1]}]}))' "$QUESTION")"
echo
