'use server';

/**
 * @fileOverview A Genkit flow that scores and critiques an individual candidate
 * interview response in real time (Clarity, Role Relevance, STAR Structure) and
 * provides a polished "Stronger Way to Say It" rewrite.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const EvaluateAnswerInputSchema = z.object({
  jobTitle: z.string().describe('Target job title being interviewed for.'),
  jobDescription: z.string().describe('Target job description and requirements.'),
  question: z.string().describe('The interview question that was asked.'),
  candidateAnswer: z.string().describe('The answer the candidate just gave.'),
  userProfile: z.string().optional().describe('Candidate background / CV summary.'),
});
export type EvaluateAnswerInput = z.infer<typeof EvaluateAnswerInputSchema>;

const EvaluateAnswerOutputSchema = z.object({
  overallScore: z.number().min(0).max(100).describe('Overall answer score from 0 to 100.'),
  clarityScore: z.number().min(0).max(100).describe('Clarity, conciseness, and delivery score (0-100).'),
  relevanceScore: z.number().min(0).max(100).describe('Alignment to the target role and question asked (0-100).'),
  starScore: z.number().min(0).max(100).describe('Use of structured storytelling / STAR evidence and measurable outcomes (0-100).'),
  verdict: z.string().describe('Short 2-4 word coaching verdict (e.g. "Strong & Specific", "Good — Add Metrics", "Needs STAR Structure").'),
  whatWorked: z.array(z.string()).describe('2 to 3 specific strengths in this response.'),
  improvements: z.array(z.string()).describe('2 to 3 concrete things to improve or add.'),
  strongerVersion: z.string().describe('A natural, spoken-word rewrite showing how a top candidate would answer this question in 3-5 sentences.'),
});
export type EvaluateAnswerOutput = z.infer<typeof EvaluateAnswerOutputSchema>;

export async function evaluateAnswer(
  input: EvaluateAnswerInput
): Promise<EvaluateAnswerOutput> {
  await enforceRateLimit('standard');
  return evaluateAnswerFlow(input);
}

const evaluateAnswerPrompt = ai.definePrompt({
  name: 'evaluateAnswerPrompt',
  input: {schema: EvaluateAnswerInputSchema},
  output: {schema: EvaluateAnswerOutputSchema},
  prompt: `You are an elite interview coach evaluating a candidate's live interview response for the role of **{{{jobTitle}}}**.

Target Job Role: {{{jobTitle}}}
Target Job Description: {{{jobDescription}}}
{{#if userProfile}}
Candidate Profile / CV: {{{userProfile}}}
{{/if}}

Interviewer Question:
"{{{question}}}"

Candidate's Answer:
"{{{candidateAnswer}}}"

Evaluate the candidate's answer honestly and constructively:
1. Score from 0-100 on **overallScore**, **clarityScore**, **relevanceScore**, and **starScore** (Situation, Task, Action, Result / concrete evidence).
2. Give a concise **verdict** badge (2-4 words).
3. List 2-3 specific points in **whatWorked** and 2-3 actionable points in **improvements**.
4. Provide **strongerVersion**: Rewrite their answer into a crisp, natural, high-impact spoken response (3-5 sentences) tailored to {{{jobTitle}}}, keeping their real context while strengthening structure and outcomes.`,
});

const evaluateAnswerFlow = ai.defineFlow(
  {
    name: 'evaluateAnswerFlow',
    inputSchema: EvaluateAnswerInputSchema,
    outputSchema: EvaluateAnswerOutputSchema,
  },
  async input => {
    const {output} = await evaluateAnswerPrompt(input);
    return output!;
  }
);
