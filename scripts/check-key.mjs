// Makes one very small Gemini call to confirm that the API key works.
// Run with: npm run check:key
// It never prints the key, and removes it from any error message.
import { GoogleGenAI } from "@google/genai";

const key = process.env.GEMINI_API_KEY?.trim();
const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

const HELP = {
  400: "Google did not accept the key. Copy it again from AI Studio.",
  401: "Google did not accept the key. A new key can take a minute to start working, so wait and try again.",
  403: "The key is not allowed to use the API. Your project may need phone verification in AI Studio.",
  404: `The model "${model}" was not found. Check GEMINI_MODEL.`,
  429: "The free limit is reached. Wait a little and try again.",
};

async function main() {
  if (!key) {
    console.error("No key found. Add GEMINI_API_KEY to .env.local and save the file.");
    process.exitCode = 1;
    return;
  }
  try {
    const client = new GoogleGenAI({ apiKey: key });
    const reply = await client.interactions.create(
      {
        model,
        input: "Reply with the single word: ready",
        store: false,
        generation_config: { thinking_level: "low" },
      },
      { timeout: 30_000, maxRetries: 0 },
    );
    console.log(`The key works. Model: ${model}. Reply: ${reply.output_text?.trim()}`);
  } catch (error) {
    const details = String(error?.body ?? error?.message ?? error).replaceAll(key, "[hidden]");
    console.error(`The test call failed (${error?.status ?? "no status"}).`);
    if (HELP[error?.status]) console.error(HELP[error.status]);
    console.error(`Details from Google: ${details.slice(0, 600)}`);
    process.exitCode = 1;
  }
}

await main();
