// Screenshot capture using Playwright
// Takes screenshots of the deployed app for social media posts

import { chromium } from "playwright";
import * as fs from "fs";
import * as path from "path";

export interface ScreenshotOptions {
  url: string;
  outputPath?: string;
  width?: number;
  height?: number;
  fullPage?: boolean;
  darkMode?: boolean;
  waitSelector?: string;
}

export async function captureScreenshot(
  options: ScreenshotOptions
): Promise<string> {
  const {
    url,
    outputPath = path.join(process.cwd(), "screenshots", "capture.png"),
    width = 1280,
    height = 720,
    fullPage = false,
    darkMode = true,
    waitSelector,
  } = options;

  // Ensure output directory exists
  const dir = path.dirname(outputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });

  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: darkMode ? "dark" : "light",
    deviceScaleFactor: 2, // Retina quality for social posts
  });

  const page = await context.newPage();

  try {
    console.log(`[Screenshot] Navigating to ${url}...`);
    await page.goto(url, { waitUntil: "networkidle", timeout: 30000 });

    // Wait for specific element if provided
    if (waitSelector) {
      await page.waitForSelector(waitSelector, { timeout: 15000 });
    }

    // Give it a moment for animations/rendering
    await page.waitForTimeout(2000);

    await page.screenshot({
      path: outputPath,
      fullPage,
      type: "png",
    });

    console.log(`[Screenshot] Saved to ${outputPath}`);
    return outputPath;
  } catch (error) {
    console.error(`[Screenshot] Error: ${error}`);
    throw error;
  } finally {
    await browser.close();
  }
}

/**
 * Capture multiple screenshots of different pages/routes.
 * Useful for showing off multiple features in a carousel post.
 */
export async function captureScreenshots(
  urls: string[],
  outputDir: string
): Promise<string[]> {
  const paths: string[] = [];
  for (let i = 0; i < urls.length; i++) {
    const path = await captureScreenshot({
      url: urls[i],
      outputPath: `${outputDir}/slide-${i + 1}.png`,
    });
    paths.push(path);
  }
  return paths;
}
