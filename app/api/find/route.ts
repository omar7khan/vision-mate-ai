// Find My Item: receives a photo and an item name, and returns what the AI saw.
import { findPrompt } from "@/lib/prompts";
import { findSchema } from "@/lib/schemas";
import { askGemini } from "@/lib/server/gemini";
import { handle, readForm, readLang, readPhoto, readText } from "@/lib/server/request";

export const maxDuration = 60;

export async function POST(request: Request) {
  return handle(request, "find", 10, async () => {
    const form = await readForm(request);
    const item = readText(form, "item", 60);
    const photo = await readPhoto(form);
    const reply = await askGemini(findPrompt(item, readLang(form)), findSchema, photo);
    return Response.json(reply);
  });
}
