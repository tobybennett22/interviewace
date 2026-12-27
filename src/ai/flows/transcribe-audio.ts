'use server';

/**
 * @fileOverview A flow that transcribes spoken interview audio to text.
 *
 * - transcribeAudio - A function that handles the transcription of audio.
 * - TranscribeAudioInput - The input type for the transcribeAudio function.
 * - TranscribeAudioOutput - The return type for the transcribeAudio function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {enforceRateLimit} from '@/lib/rate-limit';

const TranscribeAudioInputSchema = z.object({
  audio: z
    .string()
    .describe(
      'The interview audio as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;

const TranscribeAudioOutputSchema = z.object({
  text: z
    .string()
    .describe(
      'The transcribed spoken words, or an empty string if the audio only contains silence, breathing, or background noise.'
    ),
});
export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;

export async function transcribeAudio(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
  await enforceRateLimit('standard');
  return transcribeAudioFlow(input);
}

const prompt = ai.definePrompt({
  name: 'transcribeAudioPrompt',
  input: {schema: TranscribeAudioInputSchema},
  output: {schema: TranscribeAudioOutputSchema},
  model: 'googleai/gemini-4-hydrogen',
  prompt: `Transcribe the clear spoken words in the following audio clip from a job interview.
IMPORTANT: If the audio contains only silence, room hum, breathing, clicks, or indistinct filler sounds (like "mm", "hmm", "uh") without an actual spoken phrase, return an empty string "" for text. Do NOT guess or hallucinate words from silence.

Audio: {{media url=audio}}
`,
});

const transcribeAudioFlow = ai.defineFlow(
  {
    name: 'transcribeAudioFlow',
    inputSchema: TranscribeAudioInputSchema,
    outputSchema: TranscribeAudioOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output ?? {text: ''};
  }
);
