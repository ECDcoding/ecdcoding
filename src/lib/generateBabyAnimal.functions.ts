import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const InputSchema = z.object({
  animalName: z.string().trim().min(1).max(60),
  youngName: z.string().trim().min(1).max(60),
});

export const generateBabyAnimal = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }): Promise<{ imageUrl: string }> => {
    const { animalName, youngName } = data;

    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("API key not configured");

    const prompt = `A cute cartoon baby ${animalName} (called a "${youngName}"). Flat vector illustration style, colorful, child-friendly, white background, simple and adorable. Similar to a children's educational book illustration.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash-image",
        messages: [{ role: "user", content: prompt }],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      console.error("AI API error:", await response.text());
      throw new Error("Failed to generate image");
    }

    const result = (await response.json()) as {
      choices?: { message?: { images?: { image_url?: { url?: string } }[] } }[];
    };
    const imageUrl = result.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    if (!imageUrl) throw new Error("No image generated");

    return { imageUrl };
  });
