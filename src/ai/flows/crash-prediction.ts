'use server';

/**
 * @fileOverview Crash point prediction flow for the batting game.
 *
 * - predictCrashPoint - A function that predicts the crash point of the batting game.
 * - PredictCrashPointInput - The input type for the predictCrashPoint function.
 * - PredictCrashPointOutput - The return type for the predictCrashPoint function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictCrashPointInputSchema = z.object({
  gameHistory: z.string().describe('The history of previous game crash points.'),
});
export type PredictCrashPointInput = z.infer<typeof PredictCrashPointInputSchema>;

const PredictCrashPointOutputSchema = z.object({
  crashPoint: z.number().describe('The predicted crash point for the current game.'),
});
export type PredictCrashPointOutput = z.infer<typeof PredictCrashPointOutputSchema>;

export async function predictCrashPoint(input: PredictCrashPointInput): Promise<PredictCrashPointOutput> {
  return predictCrashPointFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictCrashPointPrompt',
  input: {schema: PredictCrashPointInputSchema},
  output: {schema: PredictCrashPointOutputSchema},
  prompt: `You are an expert in predicting crash points for a batting game. Analyze the game history and predict the next crash point.

Game History: {{{gameHistory}}}

Based on this history, predict the crash point for the next game. The crash point should be a number greater than 1.`,
});

const predictCrashPointFlow = ai.defineFlow(
  {
    name: 'predictCrashPointFlow',
    inputSchema: PredictCrashPointInputSchema,
    outputSchema: PredictCrashPointOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
