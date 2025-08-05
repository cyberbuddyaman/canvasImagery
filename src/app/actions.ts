"use server";

import { generatePhotoFromSketch } from "@/ai/flows/generate-photo-from-sketch";
import { suggestPrompt } from "@/ai/flows/suggest-prompt";

export async function handleSuggestPrompt(sketchDataUri: string): Promise<{prompt?: string, error?: string}> {
  try {
    const result = await suggestPrompt({ sketchDataUri });
    return { prompt: result.prompt };
  } catch (error) {
    console.error("Error suggesting prompt:", error);
    return { error: error instanceof Error ? error.message : "An unknown error occurred." };
  }
}

export async function handleGenerateImage(sketchDataUri: string, prompt: string): Promise<{photoDataUri?: string, error?: string}> {
    try {
        const result = await generatePhotoFromSketch({ sketchDataUri, prompt });
        return { photoDataUri: result.photoDataUri };
    } catch (error) {
        console.error("Error generating image:", error);
        return { error: error instanceof Error ? error.message : "An unknown error occurred." };
    }
}
