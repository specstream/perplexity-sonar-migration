"""Perplexity Search API request, sent to SpecStream's Perplexity route.

    pip install requests
    export SPECSTREAM_API_KEY=...
    python search.py "your question"
"""

import os
import sys

import requests

BASE_URL = os.environ.get("PERPLEXITY_BASE_URL", "https://api.specstream.ai/perplexity")


def search(query: str, max_results: int = 10, **filters) -> dict:
    response = requests.post(
        f"{BASE_URL}/search",
        headers={"Authorization": f"Bearer {os.environ.get('SPECSTREAM_API_KEY', '')}"},
        json={"query": query, "max_results": max_results, **filters},
        timeout=60,
    )
    if response.status_code != 200:
        raise SystemExit(f"{response.status_code}: {response.text[:300]}")
    return response.json()


if __name__ == "__main__":
    question = " ".join(sys.argv[1:]) or "FDA 510(k) clearances for AI radiology software in 2026"
    reply = search(question, max_results=5, search_recency_filter="year")
    for n, result in enumerate(reply["results"], 1):
        print(f"{n}. {result['title']}\n   {result['url']}\n   {result.get('date') or ''} {result['snippet'][:160]}")
