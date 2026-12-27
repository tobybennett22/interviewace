'use server';

/**
 * @fileOverview A Genkit flow that suggests up to 30 real, well-known employers
 * and organizations that commonly hire for the user's target job role across any
 * industry, powering the Prep Brief employer autocomplete dropdown.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const SuggestCompaniesInputSchema = z.object({
  jobTitle: z.string().describe('Target job title or career path.'),
  jobDescription: z
    .string()
    .optional()
    .describe('Optional job description for industry context.'),
  searchQuery: z
    .string()
    .optional()
    .describe('Optional partial company name typed by the user to focus suggestions.'),
});
export type SuggestCompaniesInput = z.infer<typeof SuggestCompaniesInputSchema>;

const SuggestedCompanySchema = z.object({
  name: z
    .string()
    .describe('The exact name of a real, well-known employer/organization.'),
  sector: z
    .string()
    .describe('Short 2-3 word industry tag (e.g. "UK Healthcare", "Big 4 Advisory", "Global Hospitality").'),
  whyRelevant: z
    .string()
    .optional()
    .describe('Brief 1-sentence reason this real company is a strong target for this role.'),
});

const SuggestCompaniesOutputSchema = z.object({
  companies: z
    .array(SuggestedCompanySchema)
    .describe('25 to 30 real, widely recognized companies or organizations that hire for this role.'),
});
export type SuggestCompaniesOutput = z.infer<typeof SuggestCompaniesOutputSchema>;

export async function suggestCompanies(
  input: SuggestCompaniesInput
): Promise<SuggestCompaniesOutput> {
  await enforceRateLimit('standard');
  return suggestCompaniesFlow(input);
}

const suggestCompaniesPrompt = ai.definePrompt({
  name: 'suggestCompaniesPrompt',
  input: {schema: SuggestCompaniesInputSchema},
  output: {schema: SuggestCompaniesOutputSchema},
  prompt: `You are a career researcher. Return a clean list of **28 to 30 REAL, well-known, currently operating companies or organizations** (a strong mix of UK/European and major global employers) that actively hire for the role of **{{{jobTitle}}}**.

Target Role: {{{jobTitle}}}
{{#if jobDescription}}
Role Context: {{{jobDescription}}}
{{/if}}
{{#if searchQuery}}
User is typing/searching for: "{{{searchQuery}}}" (prioritize real employers matching "{{{searchQuery}}}" first, then fill the rest of the 30 list with top industry employers for {{{jobTitle}}}).
{{/if}}

Rules:
- ONLY output REAL, well-known companies, NHS trusts, public institutions, or brands (NEVER invent fictional names like "Acme Corp" or "TechFlow").
- Avoid duplicate names.
- Keep company names crisp and clean so they work smoothly in an autocomplete dropdown.`,
});

const suggestCompaniesFlow = ai.defineFlow(
  {
    name: 'suggestCompaniesFlow',
    inputSchema: SuggestCompaniesInputSchema,
    outputSchema: SuggestCompaniesOutputSchema,
  },
  async input => {
    const {output} = await suggestCompaniesPrompt(input);
    return output!;
  }
);
