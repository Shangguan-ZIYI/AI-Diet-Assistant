import { NextRequest } from "next/server";
import { deepseek, AI_MODEL } from "@/lib/claude";
import { apiError, getRouteContext } from "@/lib/api";
import { buildSurveyPromptWithContext } from "@/lib/survey-prompts";

export async function POST(req: NextRequest) {
  const { userId, locale, t, unauthorized } = await getRouteContext();
  if (!userId) return unauthorized();

  const body = await req.json().catch(() => ({}));
  const messages: Array<{ role: "user" | "assistant"; content: string }> = body.messages ?? [];
  const profileContext = body.profileContext ?? null;

  if (messages.length === 0) {
    return apiError("BAD_REQUEST", t.api.emptyMessages, 400);
  }

  // The conversation language follows the UI language
  const systemPrompt = buildSurveyPromptWithContext(profileContext, locale);

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        const dsStream = await deepseek.chat.completions.create({
          model: AI_MODEL,
          max_tokens: 1024,
          stream: true,
          messages: [{ role: "system", content: systemPrompt }, ...messages],
        });

        for await (const chunk of dsStream) {
          const text = chunk.choices[0]?.delta?.content ?? "";
          if (text) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
          }
        }

        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (err) {
        console.error("Stream error:", err);
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: t.api.generateFailedGeneric })}\n\n`)
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
