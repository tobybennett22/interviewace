import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

if (typeof process !== 'undefined' && process.setMaxListeners) {
  process.setMaxListeners(50);
}

export const ai = genkit({
  plugins: [googleAI()],
  model: 'googleai/gemini-4-hydrogen',
});
