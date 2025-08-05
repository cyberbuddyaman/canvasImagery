// Implemented the flow for generating a photorealistic image from a sketch and text prompt.

'use server';
/**
 * @fileOverview An AI agent that generates a photorealistic image from a sketch and text prompt.
 *
 * - generatePhotoFromSketch - A function that handles the image generation process.
 * - GeneratePhotoFromSketchInput - The input type for the generatePhotoFromSketch function.
 * - GeneratePhotoFromSketchOutput - The return type for the generatePhotoFromSketch function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePhotoFromSketchInputSchema = z.object({
  sketchDataUri: z
    .string()
    .describe(
      "A sketch drawn by the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  prompt: z.string().describe('A text prompt to guide the AI photo generation.'),
});
export type GeneratePhotoFromSketchInput = z.infer<
  typeof GeneratePhotoFromSketchInputSchema
>;

const GeneratePhotoFromSketchOutputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'The generated photorealistic image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type GeneratePhotoFromSketchOutput = z.infer<
  typeof GeneratePhotoFromSketchOutputSchema
>;

export async function generatePhotoFromSketch(
  input: GeneratePhotoFromSketchInput
): Promise<GeneratePhotoFromSketchOutput> {
  return generatePhotoFromSketchFlow(input);
}

const generatePhotoFromSketchPrompt = ai.definePrompt({
  name: 'generatePhotoFromSketchPrompt',
  input: {schema: GeneratePhotoFromSketchInputSchema},
  output: {schema: GeneratePhotoFromSketchOutputSchema},
  prompt: `You are an AI that generates photorealistic images based on a sketch and a text prompt.

  The user has provided a sketch and a prompt. Use both to generate a photorealistic image that accurately reflects the content of the sketch and adheres to the instructions in the prompt.

  Sketch: {{media url=sketchDataUri}}
  Prompt: {{{prompt}}}`,
});

const generatePhotoFromSketchFlow = ai.defineFlow(
  {
    name: 'generatePhotoFromSketchFlow',
    inputSchema: GeneratePhotoFromSketchInputSchema,
    outputSchema: GeneratePhotoFromSketchOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      prompt: [
        {media: {url: input.sketchDataUri}},
        {text: input.prompt}
        ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    });
    return {photoDataUri: media!.url!};
  }
);
