"""A Sonar Chat Completions client, moved to SpecStream by changing base_url and the key.

    pip install openai
    export SPECSTREAM_API_KEY=...
    python sonar_chat.py "your question"

Each call runs a research report on the live web (quick for "sonar", standard for "sonar-pro",
deep for "sonar-deep-research"), so it streams: the run's progress arrives as reasoning, then the
report, then the citations.
"""

import os
import sys

from openai import OpenAI

client = OpenAI(
    api_key=os.environ.get("SPECSTREAM_API_KEY", "missing"),
    base_url="https://api.specstream.ai/perplexity",
    timeout=900,
)


def ask(question: str, model: str = "sonar") -> None:
    stream = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": question}],
        stream=True,
    )
    citations = []
    for chunk in stream:
        if not chunk.choices:
            continue
        delta = chunk.choices[0].delta
        if delta.content:
            print(delta.content, end="", flush=True)
        extra = chunk.model_extra or {}
        citations = extra.get("citations") or citations
    print()
    for n, url in enumerate(citations, 1):
        print(f"[{n}] {url}")


if __name__ == "__main__":
    ask(" ".join(sys.argv[1:]) or "Which US states passed AI hiring laws in 2026?")
