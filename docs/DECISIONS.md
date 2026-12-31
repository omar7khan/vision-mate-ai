# Technical checks and decisions

## Gemini details

Checked on 31 December 2026 in Google's official documentation (aistudio.google.com/docs).

| Question | What the documentation says |
| --- | --- |
| Does `gemini-3.8-flash` accept images? | Yes: text, image, video, audio and PDF input, with text output. |
| Is it on the free tier? | Yes. Input and output are listed as "Free of charge". |
| Free daily limit | Not published for this model. It is shown per project at aistudio.google.com/rate-limit. |
| Fallback model | `gemini-3.5-flash-lite` is also listed as free of charge. |
| Official JavaScript SDK | `@google/genai`, using `client.interactions.create()`. |
| Structured JSON output | `response_format: { type: "text", mime_type: "application/json", schema }`. The schema can come from Zod with `z.toJSONSchema()`. |
| Bounding box format | `[ymin, xmin, ymax, xmax]`, scaled from 0 to 1000. |
| Low temperature | Not used. Google has deprecated `temperature` for Gemini 3 models. We use `thinking_level` instead. |
| Data storage | Interactions are stored by default (1 day on the free tier). We send `store: false`. |
| Text-to-speech models | `gemini-3.8-flash-tts` and `gemini-3.8-flash-lite-tts`, both free of charge. They return WAV audio. |
| Urdu text-to-speech | **Urdu is not in the official list of supported languages.** It is tested in Phase 2. |
| Is the API available in Pakistan? | Yes, Pakistan is in the list of available regions. |

## Decisions

- Photos in `test-images/` are kept out of Git, because they may show private spaces. Only `expected.json` is saved.
- The Node.js type definitions were raised from version 20 to 24, because Vitest 5 needs version 22 or later and this computer runs Node.js 24.

## Banknotes

Checked on 31 December 2026 on the State Bank of Pakistan website (sbp.org.pk/our-operations/rupay-ko-pehchano, "Current legal tender").

- Current notes: 10, 20, 50, 75 (two designs, blue and green), 100, 500 (two versions), 1000 and 5000. This matches the list in the brief.
- News reports say that a redesigned series is planned. We found no confirmation that it has been issued. If new designs appear, the app must be tested again with them.
