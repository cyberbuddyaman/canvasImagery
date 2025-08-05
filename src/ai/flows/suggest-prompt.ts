// This file implements the Genkit flow for suggesting prompts based on a sketch.

'use server';

/**
 * @fileOverview An AI agent that suggests prompts based on a user's sketch.
 *
 * - suggestPrompt - A function that suggests a prompt based on the sketch.
 * - SuggestPromptInput - The input type for the suggestPrompt function.
 * - SuggestPromptOutput - The return type for the suggestPrompt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestPromptInputSchema = z.object({
  sketchDataUri: z
    .string()
    .describe(
      "A sketch drawn by the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type SuggestPromptInput = z.infer<typeof SuggestPromptInputSchema>;

const SuggestPromptOutputSchema = z.object({
  prompt: z.string().describe('A suggested prompt based on the sketch.'),
});
export type SuggestPromptOutput = z.infer<typeof SuggestPromptOutputSchema>;

export async function suggestPrompt(input: SuggestPromptInput): Promise<SuggestPromptOutput> {
  return suggestPromptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestPromptPrompt',
  input: {schema: SuggestPromptInputSchema},
  output: {schema: SuggestPromptOutputSchema},
  prompt: `You are an AI that suggests prompts for generating images based on a user's sketch.

  Analyze the sketch and provide a prompt that can be used to generate a photorealistic image.

  Sketch: {{media url=sketchDataUri}}

  Suggested Prompt: `,
});

const suggestPromptFlow = ai.defineFlow(
  {
    name: 'suggestPromptFlow',
    inputSchema: SuggestPromptInputSchema,
    outputSchema: SuggestPromptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
