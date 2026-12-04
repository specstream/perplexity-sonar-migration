// Perplexity Search API request, sent to SpecStream's Perplexity route. Node 18 or newer.
//   export SPECSTREAM_API_KEY=...
//   npx tsx search.ts "your question"

const BASE_URL = process.env.PERPLEXITY_BASE_URL ?? "https://api.specstream.ai/perplexity";

type Result = { title: string; url: string; snippet: string; date: string | null; last_updated: string | null };

export async function search(query: string, maxResults = 10, filters: Record<string, unknown> = {}): Promise<Result[]> {
  const response = await fetch(`${BASE_URL}/search`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.SPECSTREAM_API_KEY ?? ""}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, max_results: maxResults, ...filters }),
  });
  if (!response.ok) throw new Error(`${response.status}: ${(await response.text()).slice(0, 300)}`);
  const body = (await response.json()) as { results: Result[] };
  return body.results;
}

const question = process.argv.slice(2).join(" ") || "EU tenders for hospital imaging equipment";
search(question, 5, { search_recency_filter: "month" }).then((results) =>
  results.forEach((r, i) => console.log(`${i + 1}. ${r.title}\n   ${r.url}\n   ${r.date ?? ""} ${r.snippet.slice(0, 160)}`)),
);
