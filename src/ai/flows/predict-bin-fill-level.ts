'use server';
/**
 * @fileOverview Predicts future bin fill levels based on historical data and external factors.
 *
 * - predictBinFillLevel - A function that handles the prediction of bin fill levels.
 * - PredictBinFillLevelInput - The input type for the predictBinFillLevel function.
 * - PredictBinFillLevelOutput - The return type for the predictBinFillLevel function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictBinFillLevelInputSchema = z.object({
  binId: z.string().describe('The ID of the bin to predict fill levels for.'),
  historicalData: z.string().describe('Historical data of waste levels for the bin.  Must be a CSV formatted string.'),
  externalFactors: z.string().describe('External factors such as weather, events, etc. Must be a CSV formatted string.'),
  predictionHorizonDays: z.number().describe('Number of days into the future to predict fill levels.'),
});
export type PredictBinFillLevelInput = z.infer<typeof PredictBinFillLevelInputSchema>;

const PredictBinFillLevelOutputSchema = z.object({
  predictedFillLevels: z.string().describe('Predicted waste levels for the specified number of days, as a CSV formatted string.'),
  confidenceIntervals: z.string().describe('Confidence intervals for the predicted waste levels, as a CSV formatted string.'),
});
export type PredictBinFillLevelOutput = z.infer<typeof PredictBinFillLevelOutputSchema>;

export async function predictBinFillLevel(input: PredictBinFillLevelInput): Promise<PredictBinFillLevelOutput> {
  return predictBinFillLevelFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictBinFillLevelPrompt',
  input: {schema: PredictBinFillLevelInputSchema},
  output: {schema: PredictBinFillLevelOutputSchema},
  prompt: `You are an AI expert in time-series analysis and prediction. You are tasked with predicting the future fill levels of waste bins based on historical data and external factors.

  Here is the historical data for bin {{binId}}:
  Historical Data: {{{historicalData}}}

  Here are the external factors that may affect fill levels:
  External Factors: {{{externalFactors}}}

  You must predict the fill levels for the next {{predictionHorizonDays}} days.

  Output the predicted fill levels and their confidence intervals as CSV strings.
  The predicted fill levels should be a comma separated list of waste level percentages, one percentage for each day.
  The confidence intervals should be a comma separated list of percentage ranges, one range for each day.
  For example, if the predictionHorizonDays is 3, the output should look like:
  predictedFillLevels: 50%,60%,70%
  confidenceIntervals: 45-55%,55-65%,65-75%
  `,
});

const predictBinFillLevelFlow = ai.defineFlow(
  {
    name: 'predictBinFillLevelFlow',
    inputSchema: PredictBinFillLevelInputSchema,
    outputSchema: PredictBinFillLevelOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
