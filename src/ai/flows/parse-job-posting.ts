'use server';

/**
 * @fileOverview A Genkit flow that parses a pasted job ad, posting text, or rough notes
 * and extracts a clean job title, structured description, must-have skills,
 * red-flag requirements, and tailored interview starter questions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const ParseJobPostingInputSchema = z.object({
  rawPostingText: z
    .string()
    .describe('Full job posting text, recruiter message, or rough notes pasted by the user.'),
});
export type ParseJobPostingInput = z.infer<typeof ParseJobPostingInputSchema>;

const ParseJobPostingOutputSchema = z.object({
  jobTitle: z.string().describe('Extracted professional job title.'),
  companyName: z.string().optional().describe('Extracted company or organization name if mentioned.'),
  category: z.string().describe('Industry or career sector.'),
  cleanJobDescription: z
    .string()
    .describe('A crisp, structured 3-5 sentence summary of core duties and success criteria extracted from the posting.'),
  keySkills: z.array(z.string()).describe('6 to 10 essential skills and keywords extracted from the posting.'),
  mustHaveRequirements: z
    .array(z.string())
    .describe('3 to 5 critical must-have qualifications, certifications, or experience bars from the posting.'),
  starterQuestions: z
    .array(
      z.object({
        category: z.string().describe('Question category such as "Role Expertise", "Must-Have Check", "Behavioral (STAR)", or "Scenario Challenge".'),
        question: z.string().describe('High-probability interview question directly based on this job posting.'),
        whyAsked: z.string().describe('1-sentence explanation of which requirement in the ad this question tests.'),
      })
    )
    .describe('4 tailored interview questions derived directly from this job posting.'),
});
export type ParseJobPostingOutput = z.infer<typeof ParseJobPostingOutputSchema>;

export async function parseJobPosting(
  input: ParseJobPostingInput
): Promise<ParseJobPostingOutput> {
  await enforceRateLimit('standard');
  return parseJobPostingFlow(input);
}

const parseJobPostingPrompt = ai.definePrompt({
  name: 'parseJobPostingPrompt',
  input: {schema: ParseJobPostingInputSchema},
  output: {schema: ParseJobPostingOutputSchema},
  prompt: `You are an expert recruiter and job-market analyst. Extract structured hiring intelligence from the raw job posting or notes below.

Raw Job Posting / Notes:
{{{rawPostingText}}}

Extract:
1. **jobTitle**, **companyName** (if present), and **category** (industry sector).
2. **cleanJobDescription**: Distill the core responsibilities and goals into a clear, actionable 3-5 sentence summary (stripping boilerplate HR fluff).
3. **keySkills**: 6 to 10 high-priority ATS keywords, tools, credentials, and domain skills mentioned in the posting.
4. **mustHaveRequirements**: 3 to 5 non-negotiable qualifications or experience expectations.
5. **starterQuestions**: 4 targeted interview questions that directly test the specific requirements in this posting.`,
});

const parseJobPostingFlow = ai.defineFlow(
  {
    name: 'parseJobPostingFlow',
    inputSchema: ParseJobPostingInputSchema,
    outputSchema: ParseJobPostingOutputSchema,
  },
  async input => {
    const {output} = await parseJobPostingPrompt(input);
    return output!;
  }
);
