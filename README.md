# Perplexity Sonar migration recipes

Perplexity ended support for its Sonar Chat Completions endpoint on September 27, 2026. Code that still calls `https://api.perplexity.ai/chat/completions` with a `sonar` model needs a new home, and so does code built on the Perplexity Search API that wants a second provider.

SpecStream answers both request shapes on its own routes. You change the base address and the key. The request body, the response fields your code reads and the SDK stay the same.

| Your code calls | Point it at | What comes back | Price |
|---|---|---|---|
| `POST https://api.perplexity.ai/search` | `https://api.specstream.ai/perplexity/search` | Perplexity's shape: `results[].title`, `url`, `snippet`, `date`, `last_updated` | $1 per 1,000 calls of up to 10 results (fast tier, the default of every drop in route) |
| `POST https://api.perplexity.ai/chat/completions` with a `sonar` model | `https://api.specstream.ai/perplexity/chat/completions` | a `chat.completion` with `citations` and `search_results`, streamed or whole | a research report: $0.10 quick, $0.30 standard, $1.00 deep |

The Sonar route runs a full research report on the live web for each call, with the page behind every cited sentence. That takes from under a minute to several minutes, so use `stream: true` in anything a person waits on. The model name sets the depth: `sonar` runs quick, `sonar-pro`, `sonar-reasoning` and `sonar-reasoning-pro` run standard, and `sonar-deep-research` runs deep. You can also name `specstream-research-quick`, `specstream-research-standard` or `specstream-research-deep` directly.

For one fast fact inside a loop, the Search route is the right call: it answers in about a second.

## Setup

1. Create a key at [specstream.ai/workspace](https://specstream.ai/workspace). New accounts get $2 of credit with no card, which is 2,000 fast searches.
2. Set it in your environment:

```bash
export SPECSTREAM_API_KEY="your key"
```

## Recipes

| Folder | File | What it does |
|---|---|---|
| `python` | `search.py` | Perplexity Search API call with `requests`, Perplexity's request body unchanged |
| `python` | `sonar_chat.py` | Sonar chat call through the `openai` SDK with only `base_url` and the key changed, streamed |
| `typescript` | `search.ts` | the same Search call with `fetch` (Node 18 or newer) |
| `typescript` | `sonarChat.ts` | the same Sonar call with the `openai` npm package, streamed |
| `curl` | `search.sh`, `sonar_chat.sh` | both calls from the shell |

### Python, Search API

```bash
pip install requests
python python/search.py "FDA 510(k) clearances for AI radiology software in 2026"
```

### Python, Sonar chat

```bash
pip install openai
python python/sonar_chat.py "Which US states passed AI hiring laws in 2026?"
```

The only lines that change from a Sonar client:

```python
client = OpenAI(
    api_key=os.environ["SPECSTREAM_API_KEY"],
    base_url="https://api.specstream.ai/perplexity",
)
```

### TypeScript

```bash
npm install openai
npx tsx typescript/search.ts "EU tenders for hospital imaging equipment"
npx tsx typescript/sonarChat.ts "Who are the largest buyers of drone inspection services?"
```

### curl

```bash
bash curl/search.sh "OSHA citations for warehouses in Texas this year"
bash curl/sonar_chat.sh "What changed in Clay pricing in 2026?"
```

## Filters that carry over

The Search route reads Perplexity's own fields: `query` (a string or a list), `max_results` (1 to 20, 50 for `search_type: people`), `search_type` (`web`, `fast` or `people`), `search_domain_filter` (a leading minus sign leaves a domain out), `search_recency_filter` (hour, day, week, month or year), `search_after_date_filter` and `search_before_date_filter` (MM/DD/YYYY), `max_tokens_per_page` and `country`.

The Sonar route reads `messages`, `stream`, `response_format` (JSON schema or JSON object), and Sonar's domain and date filters, which become the research run's own.

## Tested

Checked on December 4, 2026: the Python files compile, the TypeScript files pass `tsc --strict` and run with `tsx`, and every script reaches its route. Sent with no key, each route answers `401` with a JSON error that names the header it wants, so a wrong base address or path shows at once, before a key is set.

## Compare and switch

* Side by side with Perplexity's API, on price and accuracy: [specstream.ai/alternatives/perplexity-sonar](https://specstream.ai/alternatives/perplexity-sonar)
* Every route mapped field by field: [specstream.ai/migrate/perplexity](https://specstream.ai/migrate/perplexity)
* The same against SerpApi: [specstream.ai/alternatives/serpapi](https://specstream.ai/alternatives/serpapi)
* Scores and method on public boards (WideSearch, SimpleQA Verified, FRAMES): [specstream.ai/benchmarks](https://specstream.ai/benchmarks)
* Postman collection for every route: [SpecStream API on Postman](https://www.postman.com/specstream-9463290/specstream/collection/b1o0cmn/specstream-api)
* Current offers: [specstream.ai/deals](https://specstream.ai/deals)

## Plans

Pay as you go from the $2 of free credit, or a monthly plan that turns its full fee into credit: Starter $49, Growth $199, Scale $499, Enterprise from $2,500 a month. [specstream.ai/pricing](https://specstream.ai/pricing)

## License

MIT
