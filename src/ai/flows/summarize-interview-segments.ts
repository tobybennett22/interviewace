'use server';
/**
 * @fileOverview Generates a comprehensive Post-Interview Scorecard, structured
 * feedback breakdown, and a ready-to-send Follow-Up Thank-You Email from the
 * interview transcript.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const SummarizeInterviewSegmentsInputSchema = z.object({
  interviewSegments: z
    .array(z.string())
    .describe('Array of interview segments (speaker + text) to summarize and score.'),
  jobTitle: z.string().optional().describe('Target job title for the interview.'),
  jobDescription: z.string().optional().describe('Target job description.'),
});
export type SummarizeInterviewSegmentsInput = z.infer<
  typeof SummarizeInterviewSegmentsInputSchema
>;

const QuestionBreakdownSchema = z.object({
  question: z.string().describe('The question or topic discussed.'),
  score: z.number().min(0).max(100).describe('Score for the candidate response (0-100).'),
  assessment: z.string().describe('1-2 sentence assessment of how the candidate answered and how to strengthen it.'),
});

const SummarizeInterviewSegmentsOutputSchema = z.object({
  hireReadinessScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Overall hire-readiness score from 0 to 100 based on the interview performance.'),
  hireRecommendation: z
    .string()
    .describe('Short hiring bar verdict: "Strong Hire", "Hire", "Leaning Hire", or "Needs More Prep".'),
  summary: z
    .string()
    .describe('Executive summary of the interview performance and key themes discussed.'),
  topStrengths: z
    .array(z.string())
    .describe('3 to 4 standout strengths demonstrated by the candidate.'),
  areasToImprove: z
    .array(z.string())
    .describe('3 to 4 concrete areas to strengthen before the real/next round.'),
  questionBreakdown: z
    .array(QuestionBreakdownSchema)
    .describe('Question-by-question performance breakdown for questions answered during the interview.'),
  thankYouEmail: z
    .string()
    .describe(
      'A polished, ready-to-send post-interview thank-you email referencing specific topics discussed during the interview.'
    ),
});
export type SummarizeInterviewSegmentsOutput = z.infer<
  typeof SummarizeInterviewSegmentsOutputSchema
>;

export async function summarizeInterviewSegments(
  input: SummarizeInterviewSegmentsInput
): Promise<SummarizeInterviewSegmentsOutput> {
  await enforceRateLimit('heavy');
  return summarizeInterviewSegmentsFlow(input);
}

const summarizeInterviewSegmentsPrompt = ai.definePrompt({
  name: 'summarizeInterviewSegmentsPrompt',
  input: {schema: SummarizeInterviewSegmentsInputSchema},
  output: {schema: SummarizeInterviewSegmentsOutputSchema},
  prompt: `You are an expert hiring committee debrief lead and executive interview coach.

Analyze the completed interview transcript below and produce a comprehensive **Post-Interview Scorecard** and a tailored **Follow-Up Thank-You Email**.

{{#if jobTitle}}
Target Role: {{{jobTitle}}}
{{/if}}
{{#if jobDescription}}
Target Job Description: {{{jobDescription}}}
{{/if}}

Interview Transcript:
{{#each interviewSegments}}
- {{{this}}}
{{/each}}

Instructions:
1. Assign a realistic **hireReadinessScore** (0-100) and **hireRecommendation** ("Strong Hire", "Hire", "Leaning Hire", or "Needs More Prep"). Note: If the candidate only answered 1-2 questions or hasn't answered yet, score fairly based on what's present and note what to practice next.
2. Write a sharp 2-3 sentence **summary**.
3. List 3-4 **topStrengths** and 3-4 **areasToImprove** with specific, actionable advice.
4. Fill **questionBreakdown** for each major question asked in the transcript.
5. Draft **thankYouEmail**: A warm, professional post-interview follow-up email (with Subject line) that references concrete themes discussed in this specific transcript.`,
});

const summarizeInterviewSegmentsFlow = ai.defineFlow(
  {
    name: 'summarizeInterviewSegmentsFlow',
    inputSchema: SummarizeInterviewSegmentsInputSchema,
    outputSchema: SummarizeInterviewSegmentsOutputSchema,
  },
  async input => {
    const {output} = await summarizeInterviewSegmentsPrompt(input);
    return output!;
  }
);
