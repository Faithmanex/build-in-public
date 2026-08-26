// GitHub API client — fetch PR info, diffs, and metadata
// Used to understand what Jules built and generate captions from it

import type { PullRequestInfo } from "./types.js";

export class GitHubClient {
  private token: string;
  private repo: string;

  constructor(token: string, repo: string) {
    this.token = token;
    this.repo = repo; // "owner/repo" format
  }

  private async request<T>(path: string): Promise<T> {
    const response = await fetch(`https://api.github.com${path}`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: "application/vnd.github.v3+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`GitHub API error ${response.status}: ${error}`);
    }

    return response.json() as Promise<T>;
  }

  /** Get PR details including diff */
  async getPullRequest(prNumber: number): Promise<PullRequestInfo> {
    // Fetch PR metadata
    const pr = await this.request<{
      number: number;
      title: string;
      body: string | null;
      html_url: string;
      merged_at: string | null;
      user: { login: string };
    }>(`/repos/${this.repo}/pulls/${prNumber}`);

    // Fetch PR files to know what changed
    const files = await this.request<
      Array<{ filename: string; patch?: string }>
    >(`/repos/${this.repo}/pulls/${prNumber}/files`);

    // Fetch the full diff
    const diffResponse = await fetch(
      `https://api.github.com/repos/${this.repo}/pulls/${prNumber}`,
      {
        headers: {
          Authorization: `Bearer ${this.token}`,
          Accept: "application/vnd.github.v3.diff",
        },
      }
    );
    const diff = await diffResponse.text();

    return {
      number: pr.number,
      title: pr.title,
      body: pr.body ?? "",
      url: pr.html_url,
      diff: diff.slice(0, 5000), // Truncate for LLM context
      filesChanged: files.map((f) => f.filename),
      mergedAt: pr.merged_at ?? new Date().toISOString(),
      author: pr.user?.login ?? "jules",
    };
  }

  /** Get the latest merged PR (useful for detecting Jules completions) */
  async getLatestMergedPR(): Promise<PullRequestInfo | null> {
    const prs = await this.request<
      Array<{
        number: number;
        merged_at: string | null;
        user: { login: string };
      }>
    >(
      `/repos/${this.repo}/pulls?state=closed&sort=updated&direction=desc&per_page=10`
    );

    const latestMerged = prs.find(
      (pr) => pr.merged_at && pr.user?.login === "jules[bot]"
    );

    if (!latestMerged) {
      // Fallback to any merged PR
      const anyMerged = prs.find((pr) => pr.merged_at);
      if (!anyMerged) return null;
      return this.getPullRequest(anyMerged.number);
    }

    return this.getPullRequest(latestMerged.number);
  }

  /** Get all PRs authored by Jules bot */
  async getJulesPRs(): Promise<
    Array<{ number: number; title: string; url: string; state: string }>
  > {
    const prs = await this.request<
      Array<{
        number: number;
        title: string;
        html_url: string;
        state: string;
        user: { login: string };
      }>
    >(`/repos/${this.repo}/pulls?state=all&per_page=30`);

    return prs
      .filter((pr) => pr.user?.login === "jules[bot]" || pr.user?.login === "google-jules[bot]")
      .map((pr) => ({
        number: pr.number,
        title: pr.title,
        url: pr.html_url,
        state: pr.state,
      }));
  }
}
