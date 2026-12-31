// Read and Ask, step 2: answers a question about the text from step 1.
import { askPrompt } from "@/lib/prompts";
import { askSchema } from "@/lib/schemas";
import { askGemini } from "@/lib/server/gemini";
import { aiResponse, handle, readForm, readLang, readText } from "@/lib/server/request";

export const maxDuration = 60;

export async function POST(request: Request) {
  return handle(request, "ask", 15, async () => {
    const form = await readForm(request);
    const text = readText(form, "text", 20_000);
    const question = readText(form, "question", 300);
    return aiResponse(await askGemini(askPrompt(text, question, readLang(form)), askSchema));
  });
}
