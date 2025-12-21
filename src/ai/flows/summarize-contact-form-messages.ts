'use server';
/**
 * @fileOverview Summarizes contact form messages for admin users.
 *
 * - summarizeContactFormMessages - A function that summarizes contact form messages.
 * - SummarizeContactFormMessagesInput - The input type for the summarizeContactFormMessages function.
 * - SummarizeContactFormMessagesOutput - The return type for the summarizeContactFormMessages function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeContactFormMessagesInputSchema = z.object({
  messages: z.array(z.string()).describe('An array of contact form messages to summarize.'),
});
export type SummarizeContactFormMessagesInput = z.infer<typeof SummarizeContactFormMessagesInputSchema>;

const SummarizeContactFormMessagesOutputSchema = z.object({
  summary: z.string().describe('A summary of the contact form messages.'),
});
export type SummarizeContactFormMessagesOutput = z.infer<typeof SummarizeContactFormMessagesOutputSchema>;

export async function summarizeContactFormMessages(
  input: SummarizeContactFormMessagesInput
): Promise<SummarizeContactFormMessagesOutput> {
  return summarizeContactFormMessagesFlow(input);
}

const summarizeContactFormMessagesPrompt = ai.definePrompt({
  name: 'summarizeContactFormMessagesPrompt',
  input: {schema: SummarizeContactFormMessagesInputSchema},
  output: {schema: SummarizeContactFormMessagesOutputSchema},
  prompt: `You are an AI assistant helping to summarize contact form messages.

  Summarize the following messages into a concise summary, identifying common themes and issues:

  {% each messages %}
  - {{{this}}}
  {% endeach %}
  `,
});

const summarizeContactFormMessagesFlow = ai.defineFlow(
  {
    name: 'summarizeContactFormMessagesFlow',
    inputSchema: SummarizeContactFormMessagesInputSchema,
    outputSchema: SummarizeContactFormMessagesOutputSchema,
  },
  async input => {
    const {output} = await summarizeContactFormMessagesPrompt(input);
    return output!;
  }
);
