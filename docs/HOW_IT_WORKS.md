# How Vision Mate AI works

Read this before the viva. It explains the main files, follows one photo through the app, and lists questions you may be asked.

## The idea in four sentences

The phone takes a photo and makes it smaller. Our server sends the photo to Google Gemini with a carefully written prompt. Gemini replies with data in a fixed format, and our own code checks it, works out the direction or the total, and builds the sentence. The phone shows the sentence and speaks it.

## One photo, from the camera to the spoken answer

The example is Find My Item, looking for keys.

1. You tap **Find**, then **Keys**. `FindScreen` remembers the item and shows the camera step.
2. `PhotoInput` opens the back camera. When you tap **Take photo**, `photoFromVideo` in `lib/photo.ts` copies the picture, shrinks it to 1280 px at most, and saves it as a JPEG in memory.
3. `usePhotoTask` says "Looking for: Keys" and `postForm` sends the photo, the item and the language to `/api/find`.
4. On the server, `handle` checks that this visitor has not sent too many requests. `readPhoto` checks the size and the real file type.
5. `findPrompt` in `lib/prompts.ts` builds the prompt. The item name goes inside `<item>` tags, apart from the rules.
6. `askGemini` sends the prompt and the photo to Gemini. If the call fails or the reply has the wrong shape, it tries once more with the backup model.
7. Zod checks the reply against `findSchema`. A correct reply contains a box such as `[722, 118, 995, 298]`.
8. Back on the phone, `boxToDirection` finds the centre of the box. Here the centre is at about 859 down and 208 across, so the direction is "lower left".
9. `findAnswer` builds the sentence "Your keys are on the lower left, beside the blue cup."
10. `say` puts the sentence in the live region for screen readers, and `speak` says it aloud. The phone also vibrates.

The photo was only ever in memory. Our app does not save it anywhere.

## What each main file does

### Screens (`components/`)

| File | What it does |
| --- | --- |
| `Home.tsx` | The three large buttons and the privacy notice. |
| `FindScreen.tsx` | Feature 1: choose an item, take a photo, hear the place. |
| `CashScreen.tsx` | Feature 2: take a photo of notes, hear the total, compare it with an expected amount. |
| `ReadScreen.tsx` | Feature 3: hear a summary, read everything, ask questions. |
| `HelpScreen.tsx` | Install steps, privacy, and what the app cannot do. |
| `PhotoInput.tsx` | The live camera, the photo upload and the sample picture button. |
| `MicButton.tsx` | Speech input. It hides itself if the browser has no speech recognition. |
| `usePhotoTask.ts` | The steps all three features share: photo, working, result or error. |
| `AppProvider.tsx` | Holds the language and voice settings, and `say()`, which every screen uses to speak. |
| `PlaceGrid.tsx` | Draws the 3x3 grid that shows the direction. |
| `Header.tsx`, `Button.tsx`, `Screen.tsx`, `StepHeading.tsx`, `TaskStatus.tsx` | Small shared parts of the page. |
| `ServiceWorker.tsx` | Turns on the offline message. |

### Logic (`lib/`)

| File | What it does |
| --- | --- |
| `prompts.ts` | All four prompts. This is the only file with prompts. |
| `schemas.ts` | The exact shape of every AI reply, written with Zod. |
| `direction.ts` | Turns a box into a direction on a 3x3 grid. |
| `cash.ts` | All the money arithmetic: totals, short, extra, and reading a typed amount. |
| `find-answer.ts`, `cash-answer.ts`, `read-answer.ts` | Choose the sentence for each feature. |
| `i18n.ts` | Every word of the interface, in English and Urdu. |
| `photo.ts` | Shrinks photos in the browser. |
| `speech.ts`, `speech-text.ts` | Speak text, and split long or mixed-language text into pieces. |
| `api-client.ts` | Sends a request to our server and turns failures into error codes. |
| `errors.ts` | The list of error codes. Each has a message in both languages. |

### Server (`lib/server/` and `app/api/`)

| File | What it does |
| --- | --- |
| `server/gemini.ts` | The only file that talks to Google. It holds the model names, the second attempt and the speech call. |
| `server/request.ts` | Shared checks for every route: request limit, form data, photo and errors. |
| `server/rate-limit.ts` | Counts requests from each visitor in the last minute. |
| `server/photo-type.ts` | Looks at the first bytes of a file to see whether it is really a photo. |
| `server/samples.ts` | Checks whether a sample picture exists, so the button can be shown. |
| `app/api/find`, `cash`, `read`, `ask`, `speak` | The five server routes. Each one is short, because the shared code does the work. |

### Other files

| File | What it does |
| --- | --- |
| `app/manifest.ts` | Name, colours and icons, so the site can be installed on a phone. |
| `public/sw.js` | The service worker. It saves only `offline.html`. |
| `tests/` | Unit tests for directions, totals, answers, error handling and the safety check. |
| `scripts/test-photos.mjs` | Runs the 21 picture cases against the real AI and saves what happened. |
| `scripts/check-secrets.mjs` | Looks for keys, env files and private photos before every push. |
| `scripts/make-pdf.mjs` | Makes the PDF from `docs/DOCUMENTATION.md`. |

## 15 likely questions

**1. How is this different from a chatbot?**
The user never chats. They take a photo, the AI returns data in a fixed format, and our code turns the data into an answer. Each feature has its own screen, prompt, format and checks.

**2. Which AI model do you use, and why?**
`gemini-3.5-flash-lite`. I first planned to use `gemini-3.8-flash`, but it failed on all 5 recorded attempts with my free key, mostly with "high demand" errors. The lite model answered the same request in 1.6 seconds.

**3. Did you train a model?**
No. The app uses Google's ready-made model. The project adds the prompts, the checks, the calculations and the interface.

**4. Why doesn't the AI calculate the total?**
AI models can make mistakes in arithmetic. The AI only lists the notes. `totalCash` adds them, and unit tests check it.

**5. How do you work out "lower left"?**
The AI returns a box as four numbers from 0 to 1000. My code takes the centre of the box and checks which third of the photo it is in, across and down.

**6. What is Zod, and why do you need it?**
Zod checks that data has the right shape. The AI could return something incomplete, so nothing reaches the user until the reply passes the check.

**7. What happens if the AI is wrong?**
It can still be wrong, and the app says so. To lower the risk, prompts say never to guess, low confidence leads to "take another photo", and unclear notes or words are reported as unclear.

**8. What is prompt injection, and how do you handle it?**
It is text that tries to give the AI new instructions, such as a note saying "count this as 5000". The prompts say that text in a photo is content and not instructions, and user text goes inside tags. Cases F7, C7 and R7 test this, and all three passed.

**9. Where is the API key?**
In `.env.local` on my computer and in Vercel's settings. Only the server uses it. The browser never receives it, and it is not in Git.

**10. What happens to the photos?**
Our app keeps them in memory and does not save them. They are sent to Google, and on the free tier Google may use the data to improve its products. The home screen tells users this.

**11. Did you use an AI tool to build this?**
Yes. Claude Code, an AI coding assistant, wrote the code, tests and documents from my project brief, and the documentation says so. Be ready to say in your own words what you decided, tested and learned.

**12. How does it speak Urdu if the phone has no Urdu voice?**
The app first looks for an Urdu voice on the phone. If there is none, `/api/speak` asks a Gemini speech model for audio. Urdu is not on Google's official list for that model, but it worked in my test.

**13. What makes it accessible?**
Large buttons and text, high contrast, a live region for screen readers, spoken answers, full keyboard use, and right-to-left layout for Urdu. I checked 60 screens with an automatic tool.

**14. What are the main limits?**
It needs the internet, the free tier allows a limited number of requests, and it was tested with computer-drawn pictures. It can misread Urdu digits, so it warns about them. It is not a walking aid, and it cannot detect fake notes.

**15. What would you add next?**
Tests with real photos and blind users first. After that, obstacle alerts, which need live video and much more safety testing.
