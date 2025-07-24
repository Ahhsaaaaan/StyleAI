"use node";
import { internalAction } from "../_generated/server";
import { v } from "convex/values";

export const parseCelebrityProfile = internalAction({
  args: {
    name: v.string(),
    snippet: v.string(), // short snippet or summary from Tavily
  },
  returns: v.object({
    name: v.string(),
    traits: v.object({
      faceShape: v.optional(v.string()),
      eyeShape: v.optional(v.string()),
      skinTone: v.optional(v.string()),
      hairType: v.optional(v.string()),
      height: v.optional(v.number()),
      weight: v.optional(v.number()),
    }),
  }),
  handler: async (ctx, { name, snippet }) => {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey = process.env.AZURE_OPENAI_API_KEY;
    const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
    if (!endpoint || !apiKey || !deploymentName) {
      throw new Error("Azure OpenAI credentials not configured");
    }

    const prompt = `You are given information about a celebrity. Your job is to infer their visible physical traits. If a trait is unknown, output null.

Return JSON only in this format:
{
  "name": "<celebrity name>",
  "traits": {
     "faceShape": "oval|round|square|null",
     "eyeShape": "almond|round|monolid|null",
     "skinTone": "fair|medium|tan|olive|null",
     "hairType": "straight|wavy|curly|null",
     "height": <number|null>,
     "weight": <number|null>
  }
}

Celebrity snippet:
"""
${snippet}
"""`;

    const response = await fetch(`${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 300,
        temperature: 0.3,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      console.error("OpenAI error", await response.text());
      throw new Error("OpenAI parse error");
    }

    const data = await response.json();
    const parsed = JSON.parse(data.choices[0]?.message?.content || "{}");
    return parsed;
  },
}); 