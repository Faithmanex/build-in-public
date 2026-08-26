import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseCaptionResponse } from "./caption.js";
import type { PullRequestInfo } from "./types.js";

const dummyPr: PullRequestInfo = {
  number: 42,
  title: "Add awesome dark mode toggle",
  body: "This PR adds a dark mode toggle to the navbar.",
  url: "https://github.com/owner/repo/pull/42",
  diff: "diff --git a/app/page.tsx b/app/page.tsx...",
  filesChanged: ["app/components/Navbar.tsx", "app/globals.css"],
  mergedAt: "2025-01-01T12:00:00Z",
  author: "jules",
};

describe("parseCaptionResponse", () => {
  it("parses valid CAPTION and HASHTAGS response", () => {
    const text = `
CAPTION: Just built a sleek dark mode toggle for our app! 🌙
HASHTAGS: buildinpublic, nextjs, tailwindcss
`;
    const result = parseCaptionResponse(text, dummyPr);

    assert.equal(
      result.caption,
      "Just built a sleek dark mode toggle for our app! 🌙"
    );
    assert.deepEqual(result.hashtags, ["buildinpublic", "nextjs", "tailwindcss"]);
    assert.equal(result.prUrl, dummyPr.url);
    assert.equal(result.prTitle, dummyPr.title);
    assert.equal(result.imageUrl, "");
  });

  it("handles hashtags with '#' symbols and extra whitespace", () => {
    const text = `
CAPTION: Shipped dark mode!
HASHTAGS:  #buildinpublic ,   #react  , #typescript
`;
    const result = parseCaptionResponse(text, dummyPr);

    assert.equal(result.caption, "Shipped dark mode!");
    assert.deepEqual(result.hashtags, ["buildinpublic", "react", "typescript"]);
  });

  it("filters out empty or whitespace-only hashtag entries", () => {
    const text = `
CAPTION: New feature released!
HASHTAGS: tag1, ,   , #tag2,
`;
    const result = parseCaptionResponse(text, dummyPr);

    assert.deepEqual(result.hashtags, ["tag1", "tag2"]);
  });

  it("uses fallback caption and hashtags when text is empty", () => {
    const result = parseCaptionResponse("", dummyPr);

    assert.equal(
      result.caption,
      `Just shipped: ${dummyPr.title} 🚀 Building in public, one PR at a time.`
    );
    assert.deepEqual(result.hashtags, [
      "buildinpublic",
      "indiehacker",
      "shipping",
    ]);
  });

  it("uses fallback caption and hashtags when CAPTION: prefix is missing", () => {
    const text = "Here is an unformatted caption without the required prefixes.";
    const result = parseCaptionResponse(text, dummyPr);

    assert.equal(
      result.caption,
      `Just shipped: ${dummyPr.title} 🚀 Building in public, one PR at a time.`
    );
    assert.deepEqual(result.hashtags, [
      "buildinpublic",
      "indiehacker",
      "shipping",
    ]);
  });

  it("uses fallback caption and hashtags when CAPTION: is empty", () => {
    const text = `
CAPTION:
HASHTAGS: buildinpublic, nextjs
`;
    const result = parseCaptionResponse(text, dummyPr);

    assert.equal(
      result.caption,
      `Just shipped: ${dummyPr.title} 🚀 Building in public, one PR at a time.`
    );
    assert.deepEqual(result.hashtags, [
      "buildinpublic",
      "indiehacker",
      "shipping",
    ]);
  });

  it("allows empty hashtags array if HASHTAGS line is empty or omitted when CAPTION is present", () => {
    const textOmitted = "CAPTION: Great new feature!";
    const resultOmitted = parseCaptionResponse(textOmitted, dummyPr);

    assert.equal(resultOmitted.caption, "Great new feature!");
    assert.deepEqual(resultOmitted.hashtags, []);

    const textEmpty = `
CAPTION: Great new feature!
HASHTAGS:
`;
    const resultEmpty = parseCaptionResponse(textEmpty, dummyPr);

    assert.equal(resultEmpty.caption, "Great new feature!");
    assert.deepEqual(resultEmpty.hashtags, []);
  });

  it("handles Windows CRLF line endings and multiline responses", () => {
    const text = "CAPTION: Built with Next.js!\r\nHASHTAGS: #nextjs, #react\r\n";
    const result = parseCaptionResponse(text, dummyPr);

    assert.equal(result.caption, "Built with Next.js!");
    assert.deepEqual(result.hashtags, ["nextjs", "react"]);
  });

  it("handles duplicate headers by taking the latest value", () => {
    const text = `
CAPTION: First caption
CAPTION: Second caption
HASHTAGS: tag1
HASHTAGS: tag2, tag3
`;
    const result = parseCaptionResponse(text, dummyPr);

    assert.equal(result.caption, "Second caption");
    assert.deepEqual(result.hashtags, ["tag2", "tag3"]);
  });
});
