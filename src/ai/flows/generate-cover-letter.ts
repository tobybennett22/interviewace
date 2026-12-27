'use server';

/**
 * @fileOverview A Genkit flow that generates a tailored cover letter from the
 * candidate's CV/profile and target job role & description.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const GenerateCoverLetterInputSchema = z.object({
  jobTitle: z.string().describe('The target job title.'),
  jobDescription: z.string().describe('The target job description.'),
  companyName: z.string().optional().describe('Optional hiring company name.'),
  cvText: z.string().optional().describe('Candidate CV text.'),
  userProfile: z.string().optional().describe('Candidate profile summary.'),
  tone: z
    .enum(['Professional', 'Enthusiastic', 'Executive', 'Concise'])
    .default('Professional')
    .describe('Desired writing tone for the cover letter.'),
});
export type GenerateCoverLetterInput = z.infer<typeof GenerateCoverLetterInputSchema>;

const GenerateCoverLetterOutputSchema = z.object({
  subjectLine: z.string().describe('Compelling email subject line for submitting the application.'),
  coverLetter: z.string().describe('Full, ready-to-send tailored cover letter formatted with clear paragraphs.'),
  keyHighlightsUsed: z
    .array(z.string())
    .describe('3 to 4 key candidate achievements or skills emphasized to match the role.'),
});
export type GenerateCoverLetterOutput = z.infer<typeof GenerateCoverLetterOutputSchema>;

export async function generateCoverLetter(
  input: GenerateCoverLetterInput
): Promise<GenerateCoverLetterOutput> {
  await enforceRateLimit('heavy');
  return generateCoverLetterFlow(input);
}

const generateCoverLetterPrompt = ai.definePrompt({
  name: 'generateCoverLetterPrompt',
  input: {schema: GenerateCoverLetterInputSchema},
  output: {schema: GenerateCoverLetterOutputSchema},
  prompt: `You are an expert career writer crafting a standout, authentic, non-cliché cover letter.

Target Role: {{{jobTitle}}}
{{#if companyName}}
Target Company: {{{companyName}}}
{{else}}
Target Company: [Company Name]
{{/if}}
Tone: {{{tone}}}

Target Job Description:
{{{jobDescription}}}

Candidate CV / Background:
{{#if cvText}}
{{{cvText}}}
{{else}}
{{{userProfile}}}
{{/if}}

Instructions:
1. Write a compelling, human-sounding cover letter (3-4 crisp paragraphs, ~250-320 words) connecting the candidate's real background and measurable impact directly to the requirements of {{{jobTitle}}}.
2. Avoid generic filler phrases like "I am writing to express my interest" or "I am a hard-working team player". Open with a strong value hook.
3. Match the requested **{{{tone}}}** tone.
4. Provide a sharp **subjectLine** and list 3-4 **keyHighlightsUsed** that tie the candidate to the job.`,
});

const generateCoverLetterFlow = ai.defineFlow(
  {
    name: 'generateCoverLetterFlow',
    inputSchema: GenerateCoverLetterInputSchema,
    outputSchema: GenerateCoverLetterOutputSchema,
  },
  async input => {
    const {output} = await generateCoverLetterPrompt(input);
    return output!;
  }
);
