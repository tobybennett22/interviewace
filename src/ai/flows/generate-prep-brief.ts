'use server';

/**
 * @fileOverview A Genkit flow that generates a 1-page Pre-Interview Prep Brief
 * tailored to the target job role, optional company name, job description, and
 * candidate background—including impressive questions to ask the interviewer,
 * hidden role pain points, 30/60/90-day focus areas, salary negotiation cues,
 * and subtle red flags to watch out for.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const GeneratePrepBriefInputSchema = z.object({
  jobTitle: z.string().describe('Target job title.'),
  companyName: z.string().optional().describe('Optional company or organization name.'),
  jobDescription: z.string().describe('Target job description and requirements.'),
  userProfile: z.string().optional().describe('Candidate background or CV summary.'),
});
export type GeneratePrepBriefInput = z.infer<typeof GeneratePrepBriefInputSchema>;

const SmartQuestionSchema = z.object({
  category: z
    .string()
    .describe(
      'Category such as "Role Success", "Team & Culture", "Strategy & Pain Points", or "Growth & Next Steps".'
    ),
  question: z
    .string()
    .describe('A thoughtful, high-signal question the candidate can ask at the end of the interview.'),
  whyItImpresses: z
    .string()
    .describe('1-sentence explanation of why hiring managers love hearing this question.'),
});

const GeneratePrepBriefOutputSchema = z.object({
  headlineInsight: z
    .string()
    .describe('A crisp 2-sentence strategic brief on what will separate the top 5% candidate for this role.'),
  rolePainPoints: z
    .array(z.string())
    .describe('3 to 4 underlying problems or priorities the hiring manager is likely trying to solve with this hire.'),
  smartQuestionsToAsk: z
    .array(SmartQuestionSchema)
    .describe('5 standout, non-generic questions for the candidate to ask the interviewer.'),
  first90DaysFocus: z
    .array(z.string())
    .describe('3 concrete 30/60/90-day priorities the candidate can mention to signal immediate ownership.'),
  salaryAndOfferTips: z
    .array(z.string())
    .describe('3 practical compensation, leveling, or offer negotiation talking points for this role.'),
  redFlagsToWatch: z
    .array(z.string())
    .describe('3 subtle warning signs or green/red flag checks to pay attention to during the interview.'),
});
export type GeneratePrepBriefOutput = z.infer<typeof GeneratePrepBriefOutputSchema>;

export async function generatePrepBrief(
  input: GeneratePrepBriefInput
): Promise<GeneratePrepBriefOutput> {
  await enforceRateLimit('heavy');
  return generatePrepBriefFlow(input);
}

const generatePrepBriefPrompt = ai.definePrompt({
  name: 'generatePrepBriefPrompt',
  input: {schema: GeneratePrepBriefInputSchema},
  output: {schema: GeneratePrepBriefOutputSchema},
  prompt: `You are an executive career strategist preparing a candidate for an upcoming interview.

Target Role: {{{jobTitle}}}
{{#if companyName}}
Target Organization / Company: {{{companyName}}}
{{else}}
Target Organization / Company: Not specified (tailor to typical hiring teams for {{{jobTitle}}}).
{{/if}}

Job Description:
{{{jobDescription}}}

{{#if userProfile}}
Candidate Profile / CV Summary:
{{{userProfile}}}
{{/if}}

Create a crisp, high-signal 1-page **Pre-Interview Prep Brief**:
1. **headlineInsight**: What separates the top 5% candidate from an average applicant for **{{{jobTitle}}}**?
2. **rolePainPoints**: 3-4 real operational, business, clinical, or team pain points the hiring manager is hiring this person to solve.
3. **smartQuestionsToAsk**: 5 sharp, memorable questions the candidate should ask when the interviewer says "Do you have any questions for us?" (tailored to {{{jobTitle}}}{{#if companyName}} at {{{companyName}}}{{/if}} — no generic clichés like "What's a typical day like?").
4. **first90DaysFocus**: 3 concrete ideas for Day 30, Day 60, and Day 90 impact.
5. **salaryAndOfferTips**: 3 actionable negotiation & value-framing tips appropriate for {{{jobTitle}}}.
6. **redFlagsToWatch**: 3 subtle red flags the candidate should watch for while evaluating the employer.`,
});

const generatePrepBriefFlow = ai.defineFlow(
  {
    name: 'generatePrepBriefFlow',
    inputSchema: GeneratePrepBriefInputSchema,
    outputSchema: GeneratePrepBriefOutputSchema,
  },
  async input => {
    const {output} = await generatePrepBriefPrompt(input);
    return output!;
  }
);
