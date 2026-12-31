// Cash Checker: receives a photo and returns the banknotes the AI can read.
import { cashPrompt } from "@/lib/prompts";
import { cashSchema } from "@/lib/schemas";
import { askGemini } from "@/lib/server/gemini";
import { aiResponse, handle, readForm, readPhoto } from "@/lib/server/request";

export const maxDuration = 60;

export async function POST(request: Request) {
  return handle(request, "cash", 10, async () => {
    const photo = await readPhoto(await readForm(request));
    return aiResponse(await askGemini(cashPrompt(), cashSchema, photo));
  });
}
