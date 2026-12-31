// Turns text into speech, for phones that have no voice for the language.
import { AppError } from "@/lib/errors";
import { speakWithGemini } from "@/lib/server/gemini";
import { handle } from "@/lib/server/request";

export const maxDuration = 60;
const MAX_TEXT = 400;

export async function POST(request: Request) {
  return handle(request, "speak", 20, async () => {
    const body = await request.json().catch(() => null);
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    if (!text || text.length > MAX_TEXT) throw new AppError("bad_input");

    const audio = await speakWithGemini(text);
    return new Response(new Uint8Array(audio), {
      headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" },
    });
  });
}
