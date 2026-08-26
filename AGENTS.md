# AGENTS.md — Build in Public

This file provides context for AI agents (like Jules) working on this repository.

## Project Overview

This is a **Build in Public** platform — a web app whose features are built
by AI coding agents (specifically Google Jules), with an automation pipeline
that captures screenshots and generates captions for each shipped PR.

## Repository Structure

```
build-in-public/
├── app/                    # Next.js 14 web app (App Router)
│   ├── app/
│   │   ├── layout.tsx      # Root layout
│   │   ├── page.tsx        # Landing page
│   │   └── globals.css     # Global styles (Tailwind)
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.mjs
│   ├── tailwind.config.ts
│   └── postcss.config.js
├── automation/             # Screenshot + caption automation pipeline
│   ├── src/
│   │   ├── index.ts         # CLI entry point
│   │   ├── pipeline.ts      # Main orchestrator
│   │   ├── jules.ts         # Jules API client
│   │   ├── github.ts        # GitHub API client
│   │   ├── screenshot.ts    # Playwright screenshot capture
│   │   ├── caption.ts       # LLM caption generation (Gemini)
│   │   └── types.ts         # Shared TypeScript types
│   ├── package.json
│   └── tsconfig.json
├── .github/workflows/
│   └── build-in-public.yml  # GitHub Actions pipeline
├── AGENTS.md                # This file
├── package.json             # Root (npm workspaces)
└── README.md
```

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Automation**: Node.js, TypeScript (ESM), Playwright (headless browser)
- **APIs**: Jules REST API, GitHub API, Gemini API
- **CI/CD**: GitHub Actions
- **Deployment**: Vercel (for the app), GitHub Actions (for the pipeline)

## Conventions

### Code Style
- Use TypeScript with strict mode
- Use ESM modules (`import/export`, not `require`)
- Use `.js` extensions in import paths for ESM compatibility
- Prefer functional style, avoid classes unless managing state
- Keep functions small and focused

### Frontend (app/)
- Use Next.js App Router conventions
- Use Tailwind utility classes for styling
- Dark mode by default (the app uses a dark theme)
- Components go in `app/components/`
- Pages go in `app/` following App Router conventions

### Automation (automation/)
- Each module should be self-contained and export clear interfaces
- All external API calls should have proper error handling and logging
- Use console.log with `[ModuleName]` prefix for debugging
- Environment variables are loaded via `process.env` (no dotenv dependency in runtime)

### Commits & PRs
- Write clear PR titles — they become captions
- Describe what was built in the PR body — the automation reads it
- Keep PRs focused on a single feature or change
- Jules-created PRs will be automatically screenshotted

## Environment Variables

Required for the automation pipeline (set as GitHub repo secrets):
- `JULES_API_KEY` — Google Jules API key (from jules.google.com/settings)
- `GITHUB_TOKEN` — GitHub personal access token
- `GITHUB_REPO` — Repository in "owner/repo" format
- `GEMINI_API_KEY` — Google Gemini API key (for caption generation)
- `PREVIEW_URL` — URL of the deployed app to screenshot

## How Jules Should Work Here

1. Pick a feature to build (check issues labeled "feature")
2. Implement it in the `app/` directory following the conventions above
3. Make sure the app still builds (`npm run build --workspace app`)
4. Create a PR with a clear title and description
5. The automation pipeline will capture a screenshot and generate a caption

## What NOT to Touch

- Do not modify the `automation/` directory — it handles screenshots and captions
- Do not modify `.github/workflows/` — it handles CI/CD
- Do not modify `AGENTS.md` — it's the instruction file for agents
