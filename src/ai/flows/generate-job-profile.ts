'use server';

/**
 * @fileOverview A Genkit flow that takes any free-text job title or career path
 * across any industry and generates a tailored job description, expected core skills,
 * and role-specific starter interview questions.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const GenerateJobProfileInputSchema = z.object({
  jobTitle: z
    .string()
    .describe(
      'Any job title or career path entered by the user (e.g. "Registered Nurse", "Accountant", "Retail Store Manager", "Primary School Teacher", "Mechanical Engineer").'
    ),
});
export type GenerateJobProfileInput = z.infer<typeof GenerateJobProfileInputSchema>;

const GenerateJobProfileOutputSchema = z.object({
  normalizedTitle: z.string().describe('Clean, professional title for the job role.'),
  category: z.string().describe('Industry or career sector (e.g. Healthcare, Finance, Education, Hospitality, Sales, Trades, etc.).'),
  jobDescription: z
    .string()
    .describe(
      'A realistic, comprehensive 3-4 sentence job description covering key responsibilities, qualifications, and expectations for this role.'
    ),
  keySkills: z
    .array(z.string())
    .describe('6 to 8 core domain, professional, and interpersonal skills required for this role.'),
  starterQuestions: z
    .array(
      z.object({
        category: z.string().describe('Category such as "Role Expertise", "Scenario Challenge", "Behavioral (STAR)", or "Situational".'),
        question: z.string().describe('A realistic interview question asked to candidates for this specific job.'),
        whyAsked: z.string().describe('1-sentence explanation of what the hiring manager is looking for.'),
      })
    )
    .describe('4 realistic interview questions tailored specifically to this job role.'),
});
export type GenerateJobProfileOutput = z.infer<typeof GenerateJobProfileOutputSchema>;

export async function generateJobProfile(
  input: GenerateJobProfileInput
): Promise<GenerateJobProfileOutput> {
  await enforceRateLimit('standard');
  return generateJobProfileFlow(input);
}

const generateJobProfilePrompt = ai.definePrompt({
  name: 'generateJobProfilePrompt',
  input: {schema: GenerateJobProfileInputSchema},
  output: {schema: GenerateJobProfileOutputSchema},
  prompt: `You are an expert career advisor and hiring specialist across all industries (Healthcare, Finance, Education, Retail, Sales, Hospitality, Skilled Trades, Creative, Legal, Operations, Public Service, and Technology).

The user wants to prepare for a job interview and tailor their CV for the following role or career path:
Target Role Input: "{{{jobTitle}}}"

Generate:
1. **normalizedTitle**: A clean professional job title matching their input.
2. **category**: The industry sector.
3. **jobDescription**: A realistic, detailed 3-4 sentence job description outlining core responsibilities, day-to-day duties, and success criteria for this role.
4. **keySkills**: 6 to 8 essential industry, technical/practical, and soft skills expected on a CV and in an interview for this role.
5. **starterQuestions**: 4 high-impact interview questions tailored specifically to this profession (covering Role Expertise, a realistic on-the-job Scenario Challenge, a Behavioral STAR question, and a Stakeholder/Client/Patient/Customer interaction question).`,
});

const generateJobProfileFlow = ai.defineFlow(
  {
    name: 'generateJobProfileFlow',
    inputSchema: GenerateJobProfileInputSchema,
    outputSchema: GenerateJobProfileOutputSchema,
  },
  async input => {
    const {output} = await generateJobProfilePrompt(input);
    return output!;
  }
);
