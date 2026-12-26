// POST /api/ask: the AI behind the console's /ask command.
// Receives the conversation as JSON and streams the answer back as plain text.
import Anthropic from "@anthropic-ai/sdk";
import type { APIRoute } from "astro";
import { ANTHROPIC_API_KEY } from "astro:env/server";
import notes from "../../data/ariel.md?raw";
import { profileFiles } from "../../data/profile";

export const prerender = false; // the only route that runs on the server

const MODEL = "claude-opus-5-6";
const MAX_QUESTION = 500; // characters
const MAX_MESSAGES = 9; // the question plus the last 4 exchanges

// Spending limits, kept in memory: they start again if the server restarts
const PER_VISITOR = 10; // questions per minute
const PER_DAY = 300; // questions per day, all visitors together

const client = new Anthropic({ apiKey: ANTHROPIC_API_KEY });

const facts = Object.entries(profileFiles("en"))
  .map(([name, text]) => `<file name="${name}">\n${text}\n</file>`)
  .join("\n");

const system = `You are the assistant in the console of Ariel Navas's portfolio. Visitors, often recruiters or clients, ask you about Ariel.

Everything you know about Ariel is in the files below. If the answer is not there, say you don't have that information and suggest writing to Ariel (contact.txt). Never guess dates, salaries, availability, opinions or personal details, and never make commitments on Ariel's behalf.
If a question has nothing to do with Ariel or this portfolio, say briefly that you only answer about that.
Reply in the language of the question, in one to four short sentences. The console shows plain text, so don't use Markdown.

${facts}
<file name="notes.md">
${notes}
</file>`;

const day = 24 * 60 * 60 * 1000;
let today = { ends: 0, count: 0 };
let minute = { ends: 0, visitors: new Map<string, number>() };

function overLimit(visitor: string) {
  const now = Date.now();
  if (now > today.ends) today = { ends: now + day, count: 0 };
  if (now > minute.ends) minute = { ends: now + 60_000, visitors: new Map() };

  const asked = minute.visitors.get(visitor) ?? 0;
  if (asked >= PER_VISITOR || today.count >= PER_DAY) return true;
  minute.visitors.set(visitor, asked + 1);
  today.count++;
  return false;
}

// Alternating user/assistant texts that start and end with the user
function isConversation(value: unknown): value is { role: "user" | "assistant"; content: string }[] {
  return (
    Array.isArray(value) &&
    value.length % 2 === 1 &&
    value.length <= MAX_MESSAGES &&
    value.every((message, i) => {
      const isUser = i % 2 === 0;
      return (
        message?.role === (isUser ? "user" : "assistant") &&
        typeof message.content === "string" &&
        message.content.trim() !== "" &&
        message.content.length <= (isUser ? MAX_QUESTION : 4000)
      );
    })
  );
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const messages: unknown = await request.json().catch(() => null);
  if (!isConversation(messages)) return new Response(null, { status: 400 });
  if (overLimit(clientAddress)) return new Response(null, { status: 429 });

  const answer = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 2048,
    output_config: { effort: "low" },
    // If the model declines a harmless question by mistake, another one answers it
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages: messages.map(({ role, content }) => ({ role, content })),
  });

  // Bad key, no credit, AI down... are known here, before the answer starts
  try {
    await answer.withResponse();
  } catch (error) {
    console.error("/api/ask:", error);
    return new Response(null, { status: 502 });
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of answer) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (error) {
        if (!answer.aborted) console.error("/api/ask:", error);
        controller.error(error);
      }
    },
    cancel: () => answer.abort(), // the visitor left: stop paying for the answer
  });

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
};
