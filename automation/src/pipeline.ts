// Main pipeline orchestrator
// Ties together: GitHub PR detection → Screenshot → Caption generation

import { GitHubClient } from "./github.js";
import { captureScreenshot } from "./screenshot.js";
import { generateCaption } from "./caption.js";
import * as fs from "fs";
import * as path from "path";
import type { PullRequestInfo, PipelineConfig, PipelineResult, SocialPost } from "./types.js";

export function loadConfig(): PipelineConfig {
  const required = [
    "JULES_API_KEY",
    "GITHUB_TOKEN",
    "GITHUB_REPO",
    "GEMINI_API_KEY",
  ];

  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.warn(`[Pipeline] Missing env vars: ${missing.join(", ")}`);
    console.warn("[Pipeline] Pipeline will run in dry mode for missing services.");
  }

  return {
    julesApiKey: process.env.JULES_API_KEY ?? "",
    githubToken: process.env.GITHUB_TOKEN ?? "",
    githubRepo: process.env.GITHUB_REPO ?? "",
    previewUrl: process.env.PREVIEW_URL ?? "http://localhost:3000",
    geminiApiKey: process.env.GEMINI_API_KEY ?? "",
  };
}

/**
 * Run the full pipeline for a specific PR.
 * This is the core automation: PR merged → screenshot → caption.
 */
export async function runPipeline(
  pr: PullRequestInfo,
  config: PipelineConfig
): Promise<PipelineResult> {
  console.log(`[Pipeline] Starting for PR #${pr.number}: ${pr.title}`);

  // Step 1: Capture screenshot of the deployed app
  console.log("[Pipeline] Step 1: Capturing screenshot...");
  const screenshotPath = await captureScreenshot({
    url: config.previewUrl,
    outputPath: `./screenshots/pr-${pr.number}.png`,
  });

  // Step 2: Generate caption from PR diff
  console.log("[Pipeline] Step 2: Generating caption...");
  let socialPost: SocialPost;
  if (config.geminiApiKey) {
    socialPost = await generateCaption(pr, config.geminiApiKey);
  } else {
    // Fallback caption without LLM
    socialPost = {
      caption: `Just shipped: ${pr.title} 🚀 Building in public with Jules.`,
      imageUrl: "",
      hashtags: ["buildinpublic", "indiehacker", "shipping"],
      prUrl: pr.url,
      prTitle: pr.title,
    };
  }
  socialPost.imageUrl = screenshotPath;
  console.log(`[Pipeline] Caption: "${socialPost.caption}"`);
  console.log(`[Pipeline] Hashtags: ${socialPost.hashtags.join(", ")}`);

  // Step 3: Save caption + metadata alongside screenshot
  const outputDir = path.dirname(screenshotPath);
  const captionPath = path.join(outputDir, `pr-${pr.number}.md`);
  const captionContent = `# PR #${pr.number}: ${pr.title}

**URL:** ${pr.url}
**Author:** ${pr.author}
**Merged:** ${pr.mergedAt}

## Caption
${socialPost.caption}

## Hashtags
${socialPost.hashtags.map((h) => `#${h}`).join(" ")}

## Files Changed
${pr.filesChanged.map((f) => `- ${f}`).join("\n")}
`;
  fs.writeFileSync(captionPath, captionContent, "utf-8");
  console.log(`[Pipeline] Caption saved to ${captionPath}`);

  return {
    success: true,
    pr,
    screenshotPath,
    socialPost,
  };
}

/**
 * Detect the latest Jules PR and run the pipeline on it.
 * Useful for cron/scheduled runs.
 */
export async function runOnLatestJulesPR(
  config: PipelineConfig
): Promise<PipelineResult | null> {
  if (!config.githubToken || !config.githubRepo) {
    throw new Error("GITHUB_TOKEN and GITHUB_REPO are required");
  }

  const github = new GitHubClient(config.githubToken, config.githubRepo);
  const pr = await github.getLatestMergedPR();

  if (!pr) {
    console.log("[Pipeline] No merged Jules PR found. Nothing to process.");
    return null;
  }

  console.log(`[Pipeline] Found merged PR #${pr.number}: ${pr.title}`);
  return runPipeline(pr, config);
}
