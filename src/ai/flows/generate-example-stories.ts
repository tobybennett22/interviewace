'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating example stories based on the interview context.
 *
 * generateExampleStories - A function that generates example stories based on the interview context.
 * GenerateExampleStoriesInput - The input type for the generateExampleStories function.
 * GenerateExampleStoriesOutput - The return type for the generateExampleStories function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const GenerateExampleStoriesInputSchema = z.object({
  interviewContext: z
    .string()
    .describe('The context of the interview, including the job description, company information, and the interviewer questions.'),
  userSkills: z.array(z.string()).describe('List of user skills relevant to the interview.'),
});
export type GenerateExampleStoriesInput = z.infer<typeof GenerateExampleStoriesInputSchema>;

const GenerateExampleStoriesOutputSchema = z.object({
  exampleStories: z.array(z.string()).describe('An array of example stories relevant to the interview context.'),
});
export type GenerateExampleStoriesOutput = z.infer<typeof GenerateExampleStoriesOutputSchema>;

export async function generateExampleStories(
  input: GenerateExampleStoriesInput
): Promise<GenerateExampleStoriesOutput> {
  await enforceRateLimit('standard');
  return generateExampleStoriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateExampleStoriesPrompt',
  input: {schema: GenerateExampleStoriesInputSchema},
  output: {schema: GenerateExampleStoriesOutputSchema},
  prompt: `You are an expert interview coach helping candidates to prepare for their interviews.

You will generate example stories based on the interview context and the candidate's skills.

Interview Context: {{{interviewContext}}}

Candidate Skills: {{#if userSkills}}{{#each userSkills}}- {{{this}}}\n{{/each}}{{else}}No skills listed.{{/if}}

Generate 3 example stories that the candidate can use to illustrate their points during the interview. Each story should be concise and relevant to the interview context and highlight the candidate's skills. Return the stories in an array.

Example Stories:`,
});

const generateExampleStoriesFlow = ai.defineFlow(
  {
    name: 'generateExampleStoriesFlow',
    inputSchema: GenerateExampleStoriesInputSchema,
    outputSchema: GenerateExampleStoriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
