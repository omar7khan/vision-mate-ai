# Technical checks and decisions

## Gemini details

Checked on 31 December 2026 in Google's official documentation (aistudio.google.com/docs).

| Question | What the documentation says |
| --- | --- |
| Does `gemini-3.8-flash` accept images? | Yes: text, image, video, audio and PDF input, with text output. |
| Is it on the free tier? | Yes. Input and output are listed as "Free of charge". |
| Free daily limit | Not published for this model. It is shown per project at aistudio.google.com/rate-limit. |
| Alternative model | `gemini-3.5-flash-lite` is also listed as free of charge. |
| Official JavaScript SDK | `@google/genai`, using `client.interactions.create()`. |
| Structured JSON output | `response_format: { type: "text", mime_type: "application/json", schema }`. The schema can come from Zod with `z.toJSONSchema()`. |
| Bounding box format | `[ymin, xmin, ymax, xmax]`, scaled from 0 to 1000. |
| Low temperature | Not used. Google has deprecated `temperature` for Gemini 3 models. We use `thinking_level` instead. |
| Data storage | Interactions are stored by default (1 day on the free tier). We send `store: false`. |
| Text-to-speech models | `gemini-3.8-flash-tts` and `gemini-3.8-flash-lite-tts`, both free of charge. They return WAV audio. |
| Urdu text-to-speech | **Urdu is not in the official list of supported languages.** See the test result below. |
| Is the API available in Pakistan? | Yes, Pakistan is in the list of available regions. |

## Decisions

- Photos in `test-images/` are kept out of Git, because they may show private spaces. Only `expected.json` is saved.
- The Node.js type definitions were raised from version 20 to 24, because Vitest 5 needs version 22 or later and this computer runs Node.js 24.

## Banknotes

Checked on 31 December 2026 on the State Bank of Pakistan website (sbp.org.pk/our-operations/rupay-ko-pehchano, "Current legal tender").

- Current notes: 10, 20, 50, 75 (two designs, blue and green), 100, 500 (two versions), 1000 and 5000. This matches the list in the brief.
- News reports say that a redesigned series is planned. We found no confirmation that it has been issued. If new designs appear, the app must be tested again with them.

## Model choice

Tested on 31 December 2026 with the student's free-tier key.

- `gemini-3.8-flash` failed on all 5 recorded attempts: 4 "high demand" errors (status 503), and 1 attempt with no answer in 50 seconds.
- `gemini-3.5-flash-lite` answered the same request in 1.6 seconds.
- The app therefore uses `gemini-3.5-flash-lite`. `GEMINI_MODEL` can change this without changing code.
- While trying the test script with drawn pictures, one of the 21 cases ended with a "busy" error from Google, and one with a dropped internet connection. If the first attempt fails, the app now makes its second attempt with `gemini-3.1-flash-lite`, which is also free and accepts photos.
- Sending many questions in the same minute gave "free limit reached" errors. Google shows the exact limits at aistudio.google.com/rate-limit.

## Urdu text-to-speech test

- Both `gemini-3.8-flash-tts` and `gemini-3.8-flash-lite-tts` returned Urdu audio, in 6.3 and 4.8 seconds.
- A separate AI model wrote down what it heard. Every word matched the original sentence, but it labelled the language as Hindi, because the two sound alike in simple sentences.
- This does not prove that the accent is good. An Urdu speaker must listen and judge: [TO FILL].
- Google's reply showed a free limit of 3 requests per minute for `gemini-3.8-flash-lite-tts`.
- The app uses the lite model first, because it is faster. If that fails, it tries `gemini-3.8-flash-tts`.
- Speech time, measured once for each length: 90 letters 3.3 s, 180 letters 4.0 s, 290 letters 5.1 s (21 seconds of audio). One request with 345 letters got no answer in 25 seconds.
- Recent audio is kept in memory while the page is open, so "Repeat" does not use the limit.
- Short progress messages use only the phone's own voice, to save the free limit.

## Interface checks

Done on 31 December 2026 with the production build on a computer, using headless Chrome and simulated AI replies. This is not a test on a real phone or with a real screen reader: [TO FILL after Checkpoint 3].

- 60 screens checked: 10 screens, in English and Urdu, at widths of 320, 375 and 1280 px.
- Checks: axe-core rules for WCAG A and AA, touch targets of at least 56 px, text of at least 18 px, no sideways scrolling, and the correct reading direction.
- Result: no problems found. Planted faults were caught, which shows that the checks work.
- The home screen and the item choice screen work with Tab and Enter only, with visible focus.
- The service worker saved only `offline.html`.
