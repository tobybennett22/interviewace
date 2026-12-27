import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-interview-segments.ts';
import '@/ai/flows/suggest-talking-points.ts';
import '@/ai/flows/generate-example-stories.ts';
import '@/ai/flows/transcribe-audio.ts';
import '@/ai/flows/review-cv.ts';
import '@/ai/flows/generate-interview-questions.ts';
import '@/ai/flows/generate-job-profile.ts';
import '@/ai/flows/evaluate-answer.ts';
import '@/ai/flows/generate-cover-letter.ts';
import '@/ai/flows/parse-job-posting.ts';
import '@/ai/flows/generate-prep-brief.ts';
import '@/ai/flows/suggest-companies.ts';
