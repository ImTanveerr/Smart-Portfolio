import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { assistantEnabled, buildAssistantPrompt } from "@/lib/site/assistant";
import { hashClientIp, takeRateLimit } from "@/lib/auth/rate-limit";
import { MAX_QUESTION_LENGTH } from "@/lib/validations";

export const maxDuration = 60;

const HOUR_MS = 60 * 60 * 1000;
const MAX_PER_VISITOR_PER_HOUR = 10;
// Caps what the public can spend on the API key, whatever the traffic.
const MAX_TOTAL_PER_DAY = 100;

const requestSchema = z.object({
  messages: z
    .array(
      z.discriminatedUnion("role", [
        z.object({
          role: z.literal("user"),
          content: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
        }),
        z.object({ role: z.literal("assistant"), content: z.string().trim().min(1).max(10_000) }),
      ])
    )
    .min(1)
    .max(7)
    .refine((messages) => messages[0].role === "user" && messages.at(-1)?.role === "user"),
});

export async function POST(request: Request) {
  if (!assistantEnabled) return new Response("Not found", { status: 404 });

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response("That question couldn't be read.", { status: 400 });

  const visitor = hashClientIp(request.headers.get("x-forwarded-for"));
  const allowed =
    (await takeRateLimit(`ask:${visitor}`, MAX_PER_VISITOR_PER_HOUR, HOUR_MS)) &&
    (await takeRateLimit("ask:everyone", MAX_TOTAL_PER_DAY, 24 * HOUR_MS));
  if (!allowed) {
    return new Response("The assistant has reached its question limit. Please try again later.", {
      status: 429,
    });
  }

  const stream = new Anthropic().beta.messages.stream(
    {
      model: "claude-opus-5-5",
      max_tokens: 4000,
      output_config: { effort: "low" },
      // If a safety filter wrongly declines a question, another model answers it.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [
        { type: "text", text: await buildAssistantPrompt(), cache_control: { type: "ephemeral" } },
      ],
      messages: parsed.data.messages,
    },
    { signal: request.signal }
  );

  try {
    // Waits for the API to accept the request, so a failure gets a proper
    // error response instead of a connection that drops.
    await stream.withResponse();
  } catch (error) {
    if (!request.signal.aborted) console.error("Assistant request was rejected", error);
    return new Response("The assistant is unavailable right now.", { status: 502 });
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const { stop_reason: stopReason } = await stream.finalMessage();
        if (stopReason === "refusal") {
          controller.enqueue(encoder.encode("\n\nSorry, I can't help with that question."));
        }
        controller.close();
      } catch (error) {
        if (!request.signal.aborted) console.error("Assistant request failed", error);
        controller.error(error);
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
