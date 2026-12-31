# Vision Mate AI

An Urdu and English voice assistant for everyday tasks, for people with visual impairments.

**Open the app:** https://vision-mate-ai-rho.vercel.app

A course project by Omar Khan, BCS 7th Semester, Section A, submitted to Ma'am Maimoona Khilji.

## What it does

- **Find My Item:** take a photo of a table or room, and hear where your keys or another item are.
- **Cash Checker:** take a photo of Pakistani banknotes, and hear the total.
- **Read and Ask:** take a photo of a letter, bill or label, hear a summary, and ask questions about it.

Each feature has a "Try a sample picture" button, so it can be tested without a camera.

## Limits

- The app can make mistakes. It can misread Urdu digits, and warns about them.
- It is not a walking aid, and it cannot detect fake notes.
- Photos are sent to Google's AI service, which may use free-tier data to improve its products. The app itself does not save photos.
- It has been tested with computer-drawn pictures, not yet with real photos.

## Run it on your computer

1. Install Node.js 24 and Git.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add your Gemini API key.
4. Run `npm run dev` and open http://localhost:3000.

## Commands

| Command | What it does |
| --- | --- |
| `npm test` | Runs the unit tests |
| `npm run lint` | Checks the code style |
| `npm run build` | Makes the production build |
| `npm run check:secrets` | Looks for keys, env files and private photos in Git |
| `npm run test:photos` | Runs the picture tests against the real AI (see `docs/TEST_CASES.md`) |
| `npm run docs:pdf` | Makes the PDF document |

## Documents

- [Project documentation](docs/DOCUMENTATION.md) and its [PDF](docs/Vision-Mate-AI-Documentation.pdf)
- [How it works, with 15 viva questions](docs/HOW_IT_WORKS.md)
- [Prompt history](docs/PROMPTS.md)
- [Test cases](docs/TEST_CASES.md)
- [Technical checks and decisions](docs/DECISIONS.md)
