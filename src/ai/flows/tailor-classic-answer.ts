'use server';

/**
 * @fileOverview A Genkit flow that tailors a crisp, natural, ready-to-speak
 * best answer for any of the 35 classic/curveball interview questions using
 * the candidate's target job role, company, skills, and synced CV profile.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const TailorClassicAnswerInputSchema = z.object({
  question: z.string().describe('The classic or curveball interview question.'),
  jobTitle: z.string().describe('The target job title or career path.'),
  companyName: z
    .string()
    .optional()
    .describe('Optional target company name.'),
  userProfile: z
    .string()
    .optional()
    .describe('Candidate background or synced CV summary.'),
  userSkills: z
    .array(z.string())
    .optional()
    .describe('Key candidate skills.'),
  jobDescription: z
    .string()
    .optional()
    .describe('Target job description context.'),
});
export type TailorClassicAnswerInput = z.infer<
  typeof TailorClassicAnswerInputSchema
>;

const TailorClassicAnswerOutputSchema = z.object({
  tailoredAnswer: z
    .string()
    .describe(
      'A natural, first-person, 60-to-90-second spoken answer tailored to the candidate role, company, and background.'
    ),
  keyDeliveryTip: z
    .string()
    .describe('One crisp coaching tip on tone, pacing, or emphasis when saying this answer aloud.'),
  likelyFollowUp: z
    .string()
    .describe('The most common follow-up question an interviewer asks right after this answer.'),
});
export type TailorClassicAnswerOutput = z.infer<
  typeof TailorClassicAnswerOutputSchema
>;

export async function tailorClassicAnswer(
  input: TailorClassicAnswerInput
): Promise<TailorClassicAnswerOutput> {
  await enforceRateLimit('standard');
  return tailorClassicAnswerFlow(input);
}

const tailorClassicAnswerPrompt = ai.definePrompt({
  name: 'tailorClassicAnswerPrompt',
  input: {schema: TailorClassicAnswerInputSchema},
  output: {schema: TailorClassicAnswerOutputSchema},
  prompt: `You are an elite interview coach helping a candidate prepare a natural, human, high-scoring spoken answer for a classic or curveball interview question.

Interview Question: "{{{question}}}"
Target Role: {{{jobTitle}}}
{{#if companyName}}
Target Employer: {{{companyName}}}
{{/if}}
{{#if userProfile}}
Candidate Background / CV Summary: {{{userProfile}}}
{{/if}}
{{#if userSkills.length}}
Key Skills: {{#each userSkills}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}
{{#if jobDescription}}
Role Context: {{{jobDescription}}}
{{/if}}

Guidelines:
- Write the tailoredAnswer in natural, conversational first-person speech (roughly 100-150 words, ideal for a 50-75 second spoken response).
- Ground it realistically in the target role ({{{jobTitle}}}) and candidate profile without inventing wild or unbelievable metrics (use natural brackets like [specific example] ONLY if a concrete personal detail is missing, otherwise weave their real profile smoothly).
- Avoid robotic buzzwords or cliché humblebrags ("I'm a perfectionist", "I work too hard").
- Give one practical keyDeliveryTip and one realistic likelyFollowUp the interviewer might probe next.`,
});

const tailorClassicAnswerFlow = ai.defineFlow(
  {
    name: 'tailorClassicAnswerFlow',
    inputSchema: TailorClassicAnswerInputSchema,
    outputSchema: TailorClassicAnswerOutputSchema,
  },
  async input => {
    const {output} = await tailorClassicAnswerPrompt(input);
    return output!;
  }
);
