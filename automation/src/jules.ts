// Jules API client — trigger sessions, monitor progress, detect PR completions
// Docs: https://jules.google/docs/api/reference/

import type { JulesSession, JulesActivity, PipelineConfig } from "./types.js";

const JULES_API_BASE = "https://jules.googleapis.com/v1alpha";

export class JulesClient {
  private apiKey: string;

  constructor(config: PipelineConfig) {
    this.apiKey = config.julesApiKey;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${JULES_API_BASE}${path}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "x-goog-api-key": this.apiKey,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Jules API error ${response.status}: ${errorBody}`
      );
    }

    return response.json() as Promise<T>;
  }

  /** List all connected GitHub sources */
  async listSources(): Promise<{ sources: Array<{ name: string; id: string; githubRepo: { owner: string; repo: string } }> }> {
    return this.request("/sources");
  }

  /**
   * Create a new Jules session — kicks off a coding task
   * @param prompt - Natural language task description
   * @param source - Source name (e.g. "sources/github/owner/repo")
   * @param branch - Starting branch (default: "main")
   * @param autoPR - If true, Jules will auto-create a PR when done
   */
  async createSession(
    prompt: string,
    source: string,
    branch = "main",
    autoPR = true
  ): Promise<JulesSession> {
    return this.request<JulesSession>("/sessions", {
      method: "POST",
      body: JSON.stringify({
        prompt,
        sourceContext: {
          source,
          githubRepoContext: {
            startingBranch: branch,
          },
        },
        automationMode: autoPR ? "AUTO_CREATE_PR" : undefined,
        title: prompt.slice(0, 50),
      }),
    });
  }

  /** Get a session by ID to check status and outputs */
  async getSession(sessionId: string): Promise<JulesSession> {
    return this.request<JulesSession>(`/sessions/${sessionId}`);
  }

  /** List all sessions */
  async listSessions(pageSize = 10): Promise<{ sessions: JulesSession[]; nextPageToken?: string }> {
    return this.request(`/sessions?pageSize=${pageSize}`);
  }

  /** Approve a plan that's awaiting approval */
  async approvePlan(sessionId: string): Promise<void> {
    await this.request(`/sessions/${sessionId}:approvePlan`, {
      method: "POST",
    });
  }

  /** List activities (progress updates, plan generation, messages) */
  async listActivities(sessionId: string, pageSize = 30): Promise<{ activities: JulesActivity[]; nextPageToken?: string }> {
    return this.request(`/sessions/${sessionId}/activities?pageSize=${pageSize}`);
  }

  /** Send a message to the agent mid-session */
  async sendMessage(sessionId: string, prompt: string): Promise<void> {
    await this.request(`/sessions/${sessionId}:sendMessage`, {
      method: "POST",
      body: JSON.stringify({ prompt }),
    });
  }

  /**
   * Poll a session until it reaches a terminal state.
   * Returns the completed session with outputs (including PR URL if auto-PR was enabled).
   */
  async waitForCompletion(
    sessionId: string,
    options: { pollIntervalMs?: number; timeoutMs?: number } = {}
  ): Promise<JulesSession> {
    const { pollIntervalMs = 10000, timeoutMs = 1800000 } = options; // 30 min default timeout
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const session = await this.getSession(sessionId);

      if (session.status === "COMPLETED") {
        return session;
      }

      if (session.status === "FAILED" || session.status === "CANCELLED") {
        throw new Error(`Jules session ${sessionId} ended with status: ${session.status}`);
      }

      console.log(`[Jules] Session ${sessionId} status: ${session.status}...`);
      await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    }

    throw new Error(`Jules session ${sessionId} timed out after ${timeoutMs / 1000}s`);
  }
}
