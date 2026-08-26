// Entry point — manual trigger
// Usage: npm run post
// Or with a specific PR: PR_NUMBER=42 npm run post

import { loadConfig, runPipeline, runOnLatestJulesPR } from "./pipeline.js";
import { GitHubClient } from "./github.js";

async function main() {
  const config = loadConfig();

  console.log("========================================");
  console.log("  Build in Public — Automation Pipeline  ");
  console.log("========================================\n");

  const prNumber = process.env.PR_NUMBER;

  if (prNumber) {
    // Run for a specific PR
    console.log(`[Main] Running pipeline for PR #${prNumber}...`);
    if (!config.githubToken || !config.githubRepo) {
      throw new Error("GITHUB_TOKEN and GITHUB_REPO are required");
    }
    const github = new GitHubClient(config.githubToken, config.githubRepo);
    const pr = await github.getPullRequest(parseInt(prNumber, 10));
    const result = await runPipeline(pr, config);
    console.log("\n[Main] Pipeline complete!");
    console.log(`  Screenshot: ${result.screenshotPath}`);
    console.log(`  Caption: ${result.socialPost.caption}`);
  } else {
    // Auto-detect latest Jules PR
    console.log("[Main] Auto-detecting latest Jules PR...");
    const result = await runOnLatestJulesPR(config);
    if (result) {
      console.log("\n[Main] Pipeline complete!");
      console.log(`  Screenshot: ${result.screenshotPath}`);
      console.log(`  Caption: ${result.socialPost.caption}`);
    } else {
      console.log("[Main] No new PRs to process.");
    }
  }
}

main().catch((error) => {
  console.error("[Main] Fatal error:", error);
  process.exit(1);
});
