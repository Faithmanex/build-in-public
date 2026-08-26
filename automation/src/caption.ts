// Caption generation using Gemini API
// Analyzes PR diffs and generates engaging social media captions

import type { PullRequestInfo, SocialPost } from "./types.js";

const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";

interface GeminiResponse {
  candidates: Array<{
    content: { parts: Array<{ text: string }> };
  }>;
}

export async function generateCaption(
  pr: PullRequestInfo,
  geminiApiKey: string
): Promise<SocialPost> {
  const prompt = buildCaptionPrompt(pr);

  const url = `${GEMINI_API_BASE}/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 500,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error(`[Caption] Gemini API error: ${error}`);
    throw new Error(`Gemini API error: ${response.status}`);
  }

  const data = (await response.json()) as GeminiResponse;
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  const parsed = parseCaptionResponse(text, pr);

  return parsed;
}

function buildCaptionPrompt(pr: PullRequestInfo): string {
  return `You are a build-in-public social media manager.

A new feature was just shipped. Here's the PR info:

Title: ${pr.title}
Description: ${pr.body}
Files changed: ${pr.filesChanged.join(", ")}

Generate a social media post for Twitter and Instagram that:
1. Is engaging and authentic (build-in-public vibe)
2. Mentions what was built/shipped
3. Is under 280 characters for Twitter
4. Includes 3-5 relevant hashtags
5. Has personality — not corporate, not robotic

Format your response EXACTLY as:
CAPTION: <your caption text here>
HASHTAGS: <comma-separated hashtags without # symbol>

Keep it real. This is someone building in public.`;
}

export function parseCaptionResponse(
  text: string,
  pr: PullRequestInfo
): SocialPost {
  const lines = text.trim().split("\n");
  let caption = "";
  let hashtags: string[] = [];

  for (const line of lines) {
    if (line.startsWith("CAPTION:")) {
      caption = line.replace("CAPTION:", "").trim();
    } else if (line.startsWith("HASHTAGS:")) {
      hashtags = line
        .replace("HASHTAGS:", "")
        .split(",")
        .map((h) => h.trim().replace("#", ""))
        .filter(Boolean);
    }
  }

  // Fallback if parsing fails
  if (!caption) {
    caption = `Just shipped: ${pr.title} 🚀 Building in public, one PR at a time.`;
    hashtags = ["buildinpublic", "indiehacker", "shipping"];
  }

  return {
    caption,
    imageUrl: "",
    hashtags,
    prUrl: pr.url,
    prTitle: pr.title,
  };
}
