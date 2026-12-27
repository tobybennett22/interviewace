'use server';

/**
 * @fileOverview A Genkit flow that generates role-specific interview questions
 * tailored to the selected job role, interviewer difficulty style, candidate CV,
 * optional weak-spot focus areas, and ongoing interview conversation (including
 * natural follow-up probes during Guided Mock Rounds).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

export type InterviewerStyle =
  | 'Friendly Screen'
  | 'Hiring Manager Deep-Dive'
  | 'Tough / Curveball';

const GenerateInterviewQuestionsInputSchema = z.object({
  jobTitle: z.string().describe('The title of the target job role.'),
  jobDescription: z.string().describe('The description and requirements of the target job.'),
  userProfile: z.string().describe('The candidate profile or CV summary.'),
  userSkills: z.array(z.string()).optional().describe('Key candidate skills.'),
  conversationHistory: z
    .string()
    .optional()
    .describe('Recent interview transcript so questions build naturally and avoid repetition.'),
  interviewerStyle: z
    .enum(['Friendly Screen', 'Hiring Manager Deep-Dive', 'Tough / Curveball'])
    .optional()
    .describe('Tone and rigor of the interviewer.'),
  roundProgress: z
    .string()
    .optional()
    .describe('Optional round progress indicator like "Question 2 of 5".'),
  focusWeakSpots: z
    .array(z.string())
    .optional()
    .describe('Optional weak-spot coaching areas to specifically drill during this session.'),
});
export type GenerateInterviewQuestionsInput = z.infer<
  typeof GenerateInterviewQuestionsInputSchema
>;

const RoleQuestionItemSchema = z.object({
  category: z
    .string()
    .describe(
      'Category of the question: "Role Expertise", "CV Deep-Dive", "Behavioral (STAR)", or "Scenario Challenge".'
    ),
  question: z.string().describe('The interview question tailored to this job role and candidate.'),
  whyAsked: z
    .string()
    .describe('Brief 1-sentence tip on what the interviewer is testing with this question.'),
});

const GenerateInterviewQuestionsOutputSchema = z.object({
  interviewerReaction: z
    .string()
    .optional()
    .describe(
      'Optional brief 1-sentence natural interviewer transition acknowledging the previous answer before asking the next question.'
    ),
  isFollowUpProbe: z
    .boolean()
    .optional()
    .describe('True if nextInterviewerQuestion is a follow-up probe digging deeper into the candidate last answer.'),
  nextInterviewerQuestion: z
    .string()
    .describe(
      'The single best next question for the interviewer to ask the candidate right now.'
    ),
  recommendedQuestions: z
    .array(RoleQuestionItemSchema)
    .describe('4 diverse, role-specific interview questions tailored to the job and candidate CV.'),
});
export type GenerateInterviewQuestionsOutput = z.infer<
  typeof GenerateInterviewQuestionsOutputSchema
>;

export async function generateInterviewQuestions(
  input: GenerateInterviewQuestionsInput
): Promise<GenerateInterviewQuestionsOutput> {
  await enforceRateLimit('standard');
  return generateInterviewQuestionsFlow(input);
}

const generateInterviewQuestionsPrompt = ai.definePrompt({
  name: 'generateInterviewQuestionsPrompt',
  input: {schema: GenerateInterviewQuestionsInputSchema},
  output: {schema: GenerateInterviewQuestionsOutputSchema},
  prompt: `You are a seasoned interviewer conducting an interview for the role of **{{{jobTitle}}}**.

Interviewer Persona / Style: {{#if interviewerStyle}}{{{interviewerStyle}}}{{else}}Hiring Manager Deep-Dive{{/if}}
{{#if roundProgress}}
Current Mock Round Progress: {{{roundProgress}}}
{{/if}}

Target Job Role: {{{jobTitle}}}
Target Job Description:
{{{jobDescription}}}

Candidate CV / Profile:
{{{userProfile}}}

Candidate Skills: {{#if userSkills}}{{#each userSkills}}{{{this}}}, {{/each}}{{/if}}

{{#if focusWeakSpots}}
Weak-Spot Drill Focus (prioritize testing these areas):
{{#each focusWeakSpots}}- {{{this}}}
{{/each}}
{{/if}}

{{#if conversationHistory}}
Ongoing Interview Transcript (do NOT repeat questions already asked):
{{{conversationHistory}}}
{{/if}}

Instructions:
1. Match the **Interviewer Persona**:
   - **Friendly Screen**: Warm, encouraging, focuses on background fit, motivation, and core competencies.
   - **Hiring Manager Deep-Dive**: Pragmatic, probes real ownership, trade-offs, metrics, and day-to-day execution.
   - **Tough / Curveball**: High bar, challenges vague answers with sharp follow-up probes, asks high-pressure conflict/failure/edge-case scenarios.
2. If there is a previous candidate answer in the transcript, include a crisp, natural 1-sentence **interviewerReaction** acknowledging their answer. If their last answer lacked concrete details/metrics or left an interesting thread open, make **nextInterviewerQuestion** a sharp follow-up probe (**isFollowUpProbe: true**); otherwise transition naturally to a fresh high-signal question (**isFollowUpProbe: false**).
3. Generate **recommendedQuestions**: 4 role-specific questions covering Role Expertise, CV Deep-Dive, Behavioral (STAR), and Scenario Challenge.`,
});

const generateInterviewQuestionsFlow = ai.defineFlow(
  {
    name: 'generateInterviewQuestionsFlow',
    inputSchema: GenerateInterviewQuestionsInputSchema,
    outputSchema: GenerateInterviewQuestionsOutputSchema,
  },
  async input => {
    const {output} = await generateInterviewQuestionsPrompt(input);
    return output!;
  }
);
