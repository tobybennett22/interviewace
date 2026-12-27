'use server';

/**
 * @fileOverview A flow that suggests talking points during an interview based on interview audio and/or transcript text.
 *
 * - suggestTalkingPoints - A function that handles the suggestion of talking points.
 * - SuggestTalkingPointsInput - The input type for the suggestTalkingPoints function.
 * - SuggestTalkingPointsOutput - The return type for the suggestTalkingPoints function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const SuggestTalkingPointsInputSchema = z.object({
  interviewAudio: z
    .string()
    .optional()
    .describe(
      'Optional interview audio as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
  interviewContext: z
    .string()
    .optional()
    .describe('Recent interview transcript or latest interviewer question.'),
  userProfile: z.string().describe('The user profile or CV summary information.'),
  jobDescription: z.string().describe('The job description for the interview.'),
});
export type SuggestTalkingPointsInput = z.infer<typeof SuggestTalkingPointsInputSchema>;

const SuggestTalkingPointsOutputSchema = z.object({
  talkingPoints: z.array(z.string()).describe('Suggested talking points for the interview.'),
  keywords: z.array(z.string()).describe('Relevant keywords to mention during the interview.'),
});
export type SuggestTalkingPointsOutput = z.infer<typeof SuggestTalkingPointsOutputSchema>;

export async function suggestTalkingPoints(input: SuggestTalkingPointsInput): Promise<SuggestTalkingPointsOutput> {
  await enforceRateLimit('standard');
  return suggestTalkingPointsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTalkingPointsPrompt',
  input: {schema: SuggestTalkingPointsInputSchema},
  output: {schema: SuggestTalkingPointsOutputSchema},
  prompt: `You are an AI assistant providing real-time suggestions during a job interview.

Based on the current interview conversation/audio, the candidate's profile/CV, and the target job description, suggest 3-5 specific, actionable talking points and 5-8 relevant keywords that the candidate can use right now to effectively highlight their skills and experiences.

{{#if interviewAudio}}
Interview Audio: {{media url=interviewAudio}}
{{/if}}
{{#if interviewContext}}
Recent Interview Transcript / Question:
{{{interviewContext}}}
{{/if}}
Candidate Profile / CV: {{{userProfile}}}
Job Description: {{{jobDescription}}}

Talking Points Guidelines:
- Be concise and immediately usable in live speech
- Connect the candidate's actual background to the question and job description
- Focus on achievements and quantifiable results

Keywords Guidelines:
- Technical skills
- Interpersonal / leadership skills
- Industry-specific terms
`,
});

const suggestTalkingPointsFlow = ai.defineFlow(
  {
    name: 'suggestTalkingPointsFlow',
    inputSchema: SuggestTalkingPointsInputSchema,
    outputSchema: SuggestTalkingPointsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
