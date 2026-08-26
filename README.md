# Build in Public

An AI-built product, shipped in public. Features are built by **Google Jules**,
and an automation pipeline captures screenshots + generates captions for each
shipped PR.

## How It Works

```
You (or Jules) → Build a feature → Create PR → Merge to main
                                                    ↓
                                    GitHub Actions triggers
                                                    ↓
                                    App builds + starts locally
                                                    ↓
                                    Playwright captures screenshot
                                                    ↓
                                    Gemini generates a caption from PR diff
                                                    ↓
                                    Screenshot + caption saved as artifacts
```

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Run the app locally
```bash
npm run dev
```
App runs at `http://localhost:3000`

### 3. Run the automation pipeline manually
```bash
# Auto-detect latest merged PR
npm run post

# Or for a specific PR
PR_NUMBER=42 npm run post
```

## Setup

### Prerequisites

| Service | What you need | Where to get it |
|---------|--------------|-----------------|
| Google Jules | API key | [jules.google.com/settings](https://jules.google.com/settings) |
| GitHub | Personal access token | [github.com/settings/tokens](https://github.com/settings/tokens) |
| Gemini | API key | [aistudio.google.com](https://aistudio.google.com) |

### Environment Variables

Create a `.env` file or set these as GitHub repo secrets:

```bash
# Jules
JULES_API_KEY=your_jules_api_key

# GitHub
GITHUB_TOKEN=your_github_token
GITHUB_REPO=yourname/build-in-public

# Gemini (for caption generation)
GEMINI_API_KEY=your_gemini_key

# Preview URL (where the app runs for screenshots)
PREVIEW_URL=http://localhost:3000
```

### Connect Jules to your repo

1. Go to [jules.google.com](https://jules.google.com)
2. Connect your GitHub account
3. Select this repository
4. Install the Jules GitHub app

## Project Structure

```
build-in-public/
├── app/                    # Next.js 14 web app (Jules builds features here)
├── automation/             # Screenshot + caption automation pipeline
│   └── src/
│       ├── pipeline.ts     # Main orchestrator
│       ├── jules.ts        # Jules API client
│       ├── github.ts       # GitHub API client
│       ├── screenshot.ts   # Playwright screenshots
│       ├── caption.ts      # Gemini caption generation
│       └── types.ts        # Shared TypeScript types
├── .github/workflows/      # GitHub Actions (auto-capture on PR merge)
├── AGENTS.md               # Instructions for Jules
└── package.json            # npm workspaces root
```

## Using Jules to Build Features

1. **Via GitHub Issues**: Create an issue describing a feature, label it `jules`
2. **Via Jules web app**: Go to jules.google.com, select this repo, write a prompt
3. **Via Jules API**: Use the automation client to trigger a session programmatically

Jules will create a PR. When you merge it, the pipeline runs automatically —
capturing a screenshot and generating a caption.

## License

MIT
