import type { EvaluateAnswerOutput } from "@/ai/flows/evaluate-answer";
import type { SummarizeInterviewSegmentsOutput } from "@/ai/flows/summarize-interview-segments";
import type { ReviewCvOutput } from "@/ai/flows/review-cv";
import type { GenerateCoverLetterOutput } from "@/ai/flows/generate-cover-letter";
import type { GeneratePrepBriefOutput } from "@/ai/flows/generate-prep-brief";
import type { DeliveryMetrics } from "@/lib/speech-metrics";

export type ResumeTemplateId =
  | "modern-teal"
  | "classic-mono"
  | "executive-compact";

export interface Message {
  id: string;
  sender: "user" | "interviewer";
  text: string;
  timestamp: string;
  evaluation?: EvaluateAnswerOutput;
  deliveryMetrics?: DeliveryMetrics;
  isEvaluating?: boolean;
}

export interface RoleQuestionOption {
  category: string;
  question: string;
  whyAsked?: string;
}

export interface SavedInterviewSession {
  id: string;
  createdAt: string;
  jobTitle: string;
  companyName?: string;
  messages: Message[];
  scorecard: SummarizeInterviewSegmentsOutput | null;
  talkingPoints: string[];
  keywords: string[];
}

export interface SavedResumeVersion {
  id: string;
  name: string;
  jobTitle: string;
  companyName?: string;
  updatedAt: string;
  cvText: string;
  reviewResult: ReviewCvOutput | null;
  coverLetterResult: GenerateCoverLetterOutput | null;
  templateId: ResumeTemplateId;
}

export interface PersistedWorkspaceState {
  selectedJobId: string;
  jobTitle: string;
  companyName: string;
  jobDescription: string;
  mustHaveRequirements: string[];
  userProfile: string;
  userSkills: string[];
  isCvSynced: boolean;
  cvText: string;
  reviewResult: ReviewCvOutput | null;
  coverLetterResult: GenerateCoverLetterOutput | null;
  resumeTemplate: ResumeTemplateId;
  savedResumes: SavedResumeVersion[];
  prepBriefResult: GeneratePrepBriefOutput | null;
  roleQuestions: RoleQuestionOption[];
  savedSessions: SavedInterviewSession[];
  voiceInterviewerEnabled: boolean;
  darkMode: boolean;
  hasCompletedOnboarding?: boolean;
}

const STORAGE_KEY = "interviewace_workspace_v2";

export function loadWorkspaceState(): Partial<PersistedWorkspaceState> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<PersistedWorkspaceState>;
  } catch (err) {
    console.error("Failed to load InterviewAce workspace from localStorage:", err);
    return null;
  }
}

export function saveWorkspaceState(state: PersistedWorkspaceState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Failed to save InterviewAce workspace to localStorage:", err);
  }
}

export function exportSessionMarkdown(
  jobTitle: string,
  messages: Message[],
  scorecard: SummarizeInterviewSegmentsOutput | null
): string {
  const lines: string[] = [
    `# InterviewAce Report — ${jobTitle}`,
    `Generated: ${new Date().toLocaleString()}`,
    "",
  ];

  if (scorecard) {
    lines.push(
      `## Scorecard`,
      `- **Hire Readiness Score:** ${scorecard.hireReadinessScore}/100`,
      `- **Verdict:** ${scorecard.hireRecommendation}`,
      "",
      `### Executive Summary`,
      scorecard.summary,
      "",
      `### Top Strengths`,
      ...scorecard.topStrengths.map((s) => `- ${s}`),
      "",
      `### Areas to Improve`,
      ...scorecard.areasToImprove.map((a) => `- ${a}`),
      ""
    );

    if (scorecard.questionBreakdown?.length > 0) {
      lines.push(`### Question-by-Question Breakdown`);
      for (const qb of scorecard.questionBreakdown) {
        lines.push(`- **${qb.question}** (${qb.score}/100): ${qb.assessment}`);
      }
      lines.push("");
    }

    if (scorecard.thankYouEmail) {
      lines.push(`### Follow-Up Thank-You Email`, "```", scorecard.thankYouEmail, "```", "");
    }
  }

  lines.push(`## Full Transcript`);
  for (const m of messages) {
    lines.push(
      `**${m.sender === "user" ? "Candidate" : "Interviewer"}:** ${m.text}`
    );
    if (m.deliveryMetrics) {
      lines.push(
        `> *Delivery: ${m.deliveryMetrics.wordCount} words, ${m.deliveryMetrics.fillerCount} filler(s), ${m.deliveryMetrics.pacingLabel}${m.deliveryMetrics.wordsPerMinute ? ` (${m.deliveryMetrics.wordsPerMinute} WPM)` : ""}*`
      );
    }
    if (m.evaluation) {
      lines.push(
        `> *Coach Score: ${m.evaluation.overallScore}/100 (${m.evaluation.verdict}) — Clarity ${m.evaluation.clarityScore}, Relevance ${m.evaluation.relevanceScore}, STAR ${m.evaluation.starScore}*`,
        `> *Stronger Version:* ${m.evaluation.strongerVersion}`
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}
