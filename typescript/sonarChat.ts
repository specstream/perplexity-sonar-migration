// A Sonar Chat Completions client on SpecStream: only baseURL and the key change.
//   npm install openai
//   export SPECSTREAM_API_KEY=...
//   npx tsx sonarChat.ts "your question"
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.SPECSTREAM_API_KEY ?? "missing",
  baseURL: "https://api.specstream.ai/perplexity",
  timeout: 900_000,
});

async function ask(question: string, model = "sonar"): Promise<void> {
  const stream = await client.chat.completions.create({
    model,
    messages: [{ role: "user", content: question }],
    stream: true,
  });
  let citations: string[] = [];
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) process.stdout.write(content);
    const extra = chunk as unknown as { citations?: string[] };
    if (extra.citations) citations = extra.citations;
  }
  console.log();
  citations.forEach((url, i) => console.log(`[${i + 1}] ${url}`));
}

ask(process.argv.slice(2).join(" ") || "Who are the largest buyers of drone inspection services?");
