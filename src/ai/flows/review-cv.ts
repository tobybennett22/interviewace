'use server';

/**
 * @fileOverview A Genkit flow that reviews an uploaded or pasted CV/Resume,
 * scores its style, content, and ATS alignment against a target job role,
 * suggests specific bullet-point rewrites, generates a fully tailored CV +
 * structured resume object for formatted PDF export, and extracts a candidate
 * profile for live interviews.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const ReviewCvInputSchema = z.object({
  cvText: z
    .string()
    .optional()
    .describe('Raw text content of the CV/Resume if pasted or extracted as text.'),
  cvDocumentDataUri: z
    .string()
    .optional()
    .describe(
      'Optional uploaded CV file (e.g. PDF or image) as a data URI with MIME type and Base64 encoding: data:<mimetype>;base64,<encoded_data>.'
    ),
  targetRoleTitle: z
    .string()
    .optional()
    .describe('The selected target job title from the Job Picker.'),
  jobDescription: z
    .string()
    .optional()
    .describe('Optional target job description to tailor the review and ATS keyword check.'),
});
export type ReviewCvInput = z.infer<typeof ReviewCvInputSchema>;

const BulletRewriteSchema = z.object({
  original: z.string().describe('The original bullet point or sentence from the CV.'),
  improved: z
    .string()
    .describe('The rewritten, high-impact version using strong action verbs and quantifiable framing.'),
  rationale: z.string().describe('Why this rewrite improves style, clarity, or impact for the target role.'),
});

const StructuredResumeSchema = z.object({
  fullName: z.string().describe('Candidate full name (or "Candidate Name" if omitted).'),
  headline: z.string().describe('Professional headline tailored to the target role.'),
  contactLine: z.string().describe('Formatted contact line (email, phone, location, LinkedIn if available).'),
  professionalSummary: z.string().describe('Polished 2-4 sentence summary for the top of the formatted resume.'),
  experience: z
    .array(
      z.object({
        role: z.string().describe('Job title.'),
        company: z.string().describe('Organization / employer name.'),
        dates: z.string().describe('Employment dates.'),
        bullets: z.array(z.string()).describe('3 to 5 rewritten, metric-oriented achievement bullets.'),
      })
    )
    .describe('Rewritten work experience entries in reverse chronological order.'),
  education: z
    .array(
      z.object({
        degree: z.string().describe('Degree, diploma, or certification.'),
        institution: z.string().describe('School or certifying body.'),
        year: z.string().describe('Graduation year or timeframe.'),
      })
    )
    .describe('Education and key certifications.'),
  skills: z.array(z.string()).describe('Clean list of role-aligned skills for the formatted resume.'),
  additionalSections: z
    .array(
      z.object({
        title: z
          .string()
          .describe(
            'Section title from the original CV (e.g., "Hobbies & Interests", "Certifications & Licenses", "Volunteering", "Projects", "Languages", "Awards", "References", "Additional Information").'
          ),
        items: z
          .array(z.string())
          .describe(
            'All preserved entries or bullet points from this section, lightly polished without dropping any original items.'
          ),
      })
    )
    .optional()
    .describe(
      'Every other section present in the candidate original CV (such as Hobbies & Interests, Volunteering, Certifications, Languages, Projects, Awards, Driving License, References) so no fields are ever removed.'
    ),
});

const ReviewCvOutputSchema = z.object({
  overallScore: z.number().min(0).max(100).describe('Overall CV quality score from 0 to 100.'),
  styleScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Score from 0 to 100 for style, readability, structure, tone, and conciseness.'),
  contentScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Score from 0 to 100 for content impact, measurable achievements, and specificity.'),
  atsMatchScore: z
    .number()
    .min(0)
    .max(100)
    .describe('Score from 0 to 100 for ATS readiness and alignment with the target role/job description.'),
  executiveSummary: z
    .string()
    .describe('A 2-3 sentence holistic assessment of the CV and its fit for the selected job role.'),
  extractedProfileSummary: z
    .string()
    .describe(
      'A concise 3-4 sentence summary of the candidate background, core experience, and key achievements to feed into the Live Interview Co-pilot.'
    ),
  extractedSkills: z
    .array(z.string())
    .describe('Key technical, domain, and leadership skills extracted from the CV.'),
  strengths: z
    .array(z.string())
    .describe('3 to 5 standout strengths of the current CV.'),
  styleFeedback: z
    .array(z.string())
    .describe('3 to 5 actionable recommendations to improve CV style, tone, formatting, and readability.'),
  contentFeedback: z
    .array(z.string())
    .describe('3 to 5 actionable recommendations to improve CV content, quantifiable impact, and storytelling.'),
  missingKeywords: z
    .array(z.string())
    .describe('Important industry or job-description keywords missing or under-emphasized in the CV.'),
  bulletRewrites: z
    .array(BulletRewriteSchema)
    .describe('3 to 5 concrete before-and-after rewrites of actual bullets or lines from the CV.'),
  polishedSummarySection: z
    .string()
    .describe('A ready-to-use, high-impact Professional Summary paragraph tailored to the candidate and target role.'),
  tailoredCvText: z
    .string()
    .describe(
      'A complete, rewritten plain-text version of the candidate CV tailored specifically for the target job role.'
    ),
  structuredResume: StructuredResumeSchema.describe(
    'Structured representation of the tailored CV for rendering an ATS-friendly formatted PDF resume.'
  ),
  roleInterviewQuestions: z
    .array(z.string())
    .describe(
      '3 to 4 realistic interview questions a hiring manager for this specific job role would ask the candidate based on their CV.'
    ),
});
export type ReviewCvOutput = z.infer<typeof ReviewCvOutputSchema>;

export async function reviewCv(input: ReviewCvInput): Promise<ReviewCvOutput> {
  await enforceRateLimit('heavy');
  return reviewCvFlow(input);
}

const reviewCvPrompt = ai.definePrompt({
  name: 'reviewCvPrompt',
  input: {schema: ReviewCvInputSchema},
  output: {schema: ReviewCvOutputSchema},
  prompt: `You are an elite executive career coach, recruiter, and CV/Resume editor across all industries.

Analyze the candidate's CV provided below and evaluate both its **Style & Presentation** (clarity, active voice, conciseness, formatting structure, readability) and its **Content & Impact** (quantifiable results, Google XYZ / STAR method framing, relevance, and ATS keyword optimization) specifically for the target role.

{{#if cvDocumentDataUri}}
Uploaded CV Document: {{media url=cvDocumentDataUri}}
{{/if}}

{{#if cvText}}
CV Text Content:
{{{cvText}}}
{{/if}}

{{#if targetRoleTitle}}
Selected Target Role: {{{targetRoleTitle}}}
{{/if}}

{{#if jobDescription}}
Target Job Description:
{{{jobDescription}}}
{{else}}
Target Job Description: None provided (evaluate against general industry best practices for the candidate's target role).
{{/if}}

Instructions:
1. Score the CV honestly from 0-100 across Overall, Style, Content, and ATS Match for the target role.
2. Provide specific, actionable feedback on **Style** and **Content**.
3. Select 3 to 5 actual sentences or bullet points from the CV and rewrite them into high-impact, metric-oriented statements tailored to the target job role (use placeholders like "[X]%" or "$[Y]" where exact numbers aren't in the original CV).
4. Write a polished, ready-to-copy Professional Summary paragraph tailored to the candidate and target role.
5. Produce both **tailoredCvText** (plain text) and **structuredResume** (structured sections for a clean print-ready **2-page** PDF resume) keeping the candidate's real roles, dates, and employers truthful while upgrading bullet phrasing, structure, and keyword alignment. Keep bullets crisp and scannable (3-4 punchy 1-2 line bullets for recent roles, 2-3 concise bullets for older roles) so the full CV reads cleanly across a standard 2-page layout.
6. **CRITICAL — PRESERVE ALL ORIGINAL CV SECTIONS & FIELDS**: NEVER remove, omit, or drop ANY section or field from the candidate's original CV—including **Hobbies & Interests**, **Certifications / Licenses**, **Volunteering**, **Projects**, **Languages**, **Awards**, **Publications**, **Driving License**, **References**, or custom sections. Keep every single one of those sections in **tailoredCvText** AND place them in **structuredResume.additionalSections** (keep short lists like Hobbies or Languages concise so everything fits comfortably within 2 pages without losing a single item).
7. Generate **roleInterviewQuestions**: 3 to 4 sharp interview questions a hiring manager for this target role will likely ask after reading this CV.
8. Extract a dense profile summary and skill list for the Live Interview Co-pilot.`,
});

const reviewCvFlow = ai.defineFlow(
  {
    name: 'reviewCvFlow',
    inputSchema: ReviewCvInputSchema,
    outputSchema: ReviewCvOutputSchema,
  },
  async input => {
    if (!input.cvText?.trim() && !input.cvDocumentDataUri) {
      throw new Error('Please provide CV text or upload a CV document.');
    }
    const {output} = await reviewCvPrompt(input);
    return output!;
  }
);
