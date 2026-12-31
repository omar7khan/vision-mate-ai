// Read and Ask, step 1: receives a photo and returns its text and a summary.
import { readPrompt } from "@/lib/prompts";
import { readSchema } from "@/lib/schemas";
import { askGemini } from "@/lib/server/gemini";
import { handle, readForm, readLang, readPhoto } from "@/lib/server/request";

export const maxDuration = 60;

export async function POST(request: Request) {
  return handle(request, "read", 10, async () => {
    const form = await readForm(request);
    const photo = await readPhoto(form);
    return Response.json(await askGemini(readPrompt(readLang(form)), readSchema, photo));
  });
}
