import test from "node:test";
import assert from "node:assert/strict";
import { generateCaption } from "../caption.js";
import type { PullRequestInfo } from "../types.js";

const dummyPr: PullRequestInfo = {
  number: 1,
  title: "Add awesome feature",
  body: "This PR adds an awesome feature.",
  author: "jules",
  url: "https://github.com/owner/repo/pull/1",
  filesChanged: ["app/page.tsx"],
  diff: "diff --git a/app/page.tsx b/app/page.tsx...",
  mergedAt: "2025-01-01T00:00:00Z",
};

test("generateCaption handles successful API response", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: "CAPTION: Just shipped awesome feature! 🚀\nHASHTAGS: buildinpublic, nextjs",
                },
              ],
            },
          },
        ],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };

  try {
    const result = await generateCaption(dummyPr, "fake-api-key");
    assert.equal(result.caption, "Just shipped awesome feature! 🚀");
    assert.deepEqual(result.hashtags, ["buildinpublic", "nextjs"]);
    assert.equal(result.prUrl, dummyPr.url);
    assert.equal(result.prTitle, dummyPr.title);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("generateCaption handles fallback parsing when Gemini response does not match expected format", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response(
      JSON.stringify({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: "Unexpected text output without CAPTION: or HASHTAGS: headers.",
                },
              ],
            },
          },
        ],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };

  try {
    const result = await generateCaption(dummyPr, "fake-api-key");
    assert.equal(
      result.caption,
      `Just shipped: ${dummyPr.title} 🚀 Building in public, one PR at a time.`
    );
    assert.deepEqual(result.hashtags, ["buildinpublic", "indiehacker", "shipping"]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("generateCaption throws error on non-ok API response (e.g. 500 status)", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response("Internal Server Error", {
      status: 500,
      statusText: "Internal Server Error",
    });
  };

  try {
    await assert.rejects(
      async () => {
        await generateCaption(dummyPr, "fake-api-key");
      },
      (err: Error) => {
        assert.match(err.message, /Gemini API error: 500/);
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("generateCaption throws error on non-ok API response (e.g. 403 Forbidden status)", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    return new Response("API Key Invalid", {
      status: 403,
      statusText: "Forbidden",
    });
  };

  try {
    await assert.rejects(
      async () => {
        await generateCaption(dummyPr, "invalid-key");
      },
      (err: Error) => {
        assert.match(err.message, /Gemini API error: 403/);
        return true;
      }
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
