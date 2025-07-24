"use node";

import { internalAction } from "../_generated/server";
import { v } from "convex/values";

export const extractTraitsFromImage = internalAction({
    args: {
        imageUrl: v.string(),
    },
    returns: v.object({
        traits: v.object({
            faceShape: v.string(),
            eyeShape: v.string(),
            skinTone: v.string(),
            hairType: v.string(),
        }),
        searchQuery: v.string(),
    }),
    handler: async (ctx, { imageUrl }) => {
        const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
        const apiKey = process.env.AZURE_OPENAI_API_KEY;
        const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;

        if (!endpoint || !apiKey || !deploymentName) {
            throw new Error("Azure OpenAI credentials not configured");
        }

        const prompt = `Analyze this person's photo and extract their physical traits.

1. Extract the following visible physical traits from the photo:
   • faceShape (oval/round/square/etc)
   • eyeShape (almond/round/monolid/etc)
   • skinTone (fair/medium/tan/etc)
   • hairType (straight/wavy/curly/etc)

2. Craft a natural-language search query that can be used to find celebrities who match these physical traits.

Return EXACTLY this JSON structure and nothing else:
{
  "traits": {
    "faceShape": "...",
    "eyeShape": "...",
    "skinTone": "...",
    "hairType": "..."
  },
  "searchQuery": "<plain text query describing these traits>"
}`;

        try {
            const response = await fetch(`${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'api-key': apiKey,
                },
                body: JSON.stringify({
                    messages: [
                        {
                            role: "user",
                            content: [
                                {
                                    type: "text",
                                    text: prompt
                                },
                                {
                                    type: "image_url",
                                    image_url: {
                                        url: imageUrl,
                                        detail: "low"
                                    }
                                }
                            ]
                        }
                    ],
                    max_tokens: 150,
                    temperature: 0.3,
                    response_format: { type: "json_object" }
                }),
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error("Azure OpenAI API error:", response.status, errorText);
                throw new Error(`Azure OpenAI API error: ${response.status}`);
            }

            const data = await response.json();
            const parsed = JSON.parse(data.choices[0]?.message?.content || "{}");

            if (!parsed.traits || !parsed.searchQuery) {
                throw new Error("LLM response missing required keys");
            }

            const { traits } = parsed;

            if (!traits.faceShape || !traits.eyeShape || !traits.skinTone || !traits.hairType) {
                throw new Error("Invalid traits extracted from image");
            }

            return {
                traits: {
                    faceShape: traits.faceShape,
                    eyeShape: traits.eyeShape,
                    skinTone: traits.skinTone,
                    hairType: traits.hairType,
                },
                searchQuery: parsed.searchQuery,
            };
        } catch (error) {
            console.error("Error extracting traits:", error);
            throw new Error("Failed to extract traits from image");
        }
    },
}); 