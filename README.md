# Vision Mate AI

An Urdu and English voice assistant for everyday tasks, for people with visual impairments.

A course project by Omar Khan, BCS 7th Semester, Section A. The app is being built in phases; see `claude-code-prompt.md` for the plan.

## Run it on your computer

1. Install Node.js 24 and Git.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add your Gemini API key.
4. Run `npm run dev` and open http://localhost:3000.

## Checks

- `npm test` runs the unit tests.
- `npm run build` makes the production build.
- `npm run check:secrets` looks for keys, env files and private photos in Git.
