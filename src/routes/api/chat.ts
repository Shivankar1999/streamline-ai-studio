import { createFileRoute } from "@tanstack/react-router";
import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";
import { z } from "zod";

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(8000) }))
    .min(1)
    .max(40),
  locale: z.string().max(10),
  region: z.string().max(10),
});

const LANG: Record<string, string> = { en: "English", hi: "Hindi", es: "Spanish", ar: "Arabic" };
const REGION: Record<string, string> = {
  in: "India (INR, DD/MM/YYYY, metric)",
  us: "United States (USD, MM/DD/YYYY, imperial)",
  eu: "European Union (EUR, DD.MM.YYYY, metric)",
  ae: "United Arab Emirates (AED, DD/MM/YYYY, metric)",
};

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = Body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return new Response("Invalid request", { status: 400 });
        const { messages, locale, region } = parsed.data;
        const instructions = `You are Sutra, a concise, helpful assistant. Reply in ${LANG[locale] ?? "English"} unless the user writes in another language. Use conventions for ${REGION[region] ?? REGION["in"]}. Use Markdown when it helps.`;

        let stream;
        try {
          stream = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions,
            input: messages.map((m) => ({ role: m.role, content: m.content })),
          });
        } catch (e) {
          console.error(e);
          const status = e instanceof GatewayError && e.httpStatus ? e.httpStatus : 500;
          return new Response("The assistant is unavailable right now.", { status });
        }

        const enc = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          async start(controller) {
            try {
              for await (const ev of stream) {
                if (ev.type === "response.output_text.delta") controller.enqueue(enc.encode(ev.delta));
              }
            } catch (e) {
              console.error(e);
              controller.enqueue(enc.encode("\n\n⚠️ The response was interrupted."));
            }
            controller.close();
          },
        });
        return new Response(body, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
        });
      },
    },
  },
});
