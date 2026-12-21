export interface ProjectBrief {
  id: number;
  code: string;
  title: string;
  competency: string;
  passScore: number;
}

export interface SubmissionItem {
  id: number;
  apprenticeName: string;
  version: number;
  artifactUrl: string;
  rubricScore: number | null;
  mentorFeedback: string | null;
  signedOff: boolean;
  reviewQueued?: boolean;
  brief: ProjectBrief;
}

export interface ApprenticeOverview {
  metrics: {
    total_briefs: number;
    total_submissions: number;
    signed_off: number;
    pending_review: number;
    revision_needed: number;
  };
  briefs: ProjectBrief[];
  submissions: SubmissionItem[];
}
