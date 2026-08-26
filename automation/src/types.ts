// Shared types for the build-in-public automation pipeline

export interface JulesSession {
  id: string;
  name: string;
  title: string;
  prompt: string;
  sourceContext: {
    source: string;
    githubRepoContext: {
      startingBranch: string;
    };
  };
  status: SessionStatus;
  outputs?: SessionOutput[];
  requirePlanApproval?: boolean;
  createdAt?: string;
}

export type SessionStatus =
  | "SESSION_STATUS_UNSPECIFIED"
  | "PLANNING"
  | "AWAITING_PLAN_APPROVAL"
  | "EXECUTING"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export interface SessionOutput {
  pullRequest?: {
    url: string;
    title: string;
    description: string;
  };
}

export interface JulesActivity {
  name: string;
  id: string;
  type: ActivityType;
  content?: string;
  createdAt?: string;
}

export type ActivityType =
  | "PLAN_GENERATED"
  | "PLAN_APPROVED"
  | "MESSAGE"
  | "PROGRESS_UPDATE"
  | "COMPLETED"
  | "FAILED";

export interface PullRequestInfo {
  number: number;
  title: string;
  body: string;
  url: string;
  diff: string;
  filesChanged: string[];
  mergedAt: string;
  author: string;
}

export interface SocialPost {
  caption: string;
  imageUrl: string;
  hashtags: string[];
  prUrl: string;
  prTitle: string;
}

export interface PipelineConfig {
  julesApiKey: string;
  githubToken: string;
  githubRepo: string; // owner/repo format
  previewUrl: string;
  geminiApiKey: string;
}

export interface PipelineResult {
  success: boolean;
  pr: PullRequestInfo;
  screenshotPath: string;
  socialPost: SocialPost;
  error?: string;
}
