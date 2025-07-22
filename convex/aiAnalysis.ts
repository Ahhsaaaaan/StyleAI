"use node";

import { action, mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const analyzeImage = action({
  args: {
    imageUrl: v.string(),
    height: v.number(), // Now number
    weight: v.number(), // Now number
  },
  handler: async (ctx, args): Promise<{
    aiDescription: string;
  }> => {
    const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
    const apiKey = process.env.AZURE_OPENAI_API_KEY;
    const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;

    if (!endpoint || !apiKey || !deploymentName) {
      throw new Error("Azure OpenAI credentials not configured");
    }

    // Updated prompt for person description and celebrity look-alike
    const prompt = `Analyze this person’s photo and provide two things:
– A physical description of the person (appearance, clothing style, etc.)
– Which celebrity they resemble and why.

Keep the response concise and professional. Write in full sentences without using bullet points or numbered lists. No markdown formatting.`;

    try {
      // Set a timeout for the request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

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
                    url: args.imageUrl,
                    detail: "low" // Use low detail for faster processing
                  }
                }
              ]
            }
          ],
          max_tokens: 400,
          temperature: 0.3,
          top_p: 0.8
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Azure OpenAI API error:", response.status, errorText);
        throw new Error(`Azure OpenAI API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      const analysis = data.choices[0]?.message?.content || "Unable to analyze image";

      // Clean up the response - remove markdown formatting
      const cleanedAnalysis = analysis
        .replace(/\*\*/g, '')
        .replace(/\*/g, '')
        .replace(/#{1,6}\s*/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .replace(/^[:\-\s]+/, '')
        .replace(/\s+/g, ' ')
        .trim();

      return {
        aiDescription: cleanedAnalysis,
      };
    } catch (error) {
      console.error("Error calling Azure OpenAI:", error);
      
      // Check if it's a timeout error
      if (error instanceof Error && error.name === 'AbortError') {
        return {
          aiDescription: "Analysis timed out. The image may be too large or the service is busy. Please try with a smaller image.",
        };
      }
      
      return {
        aiDescription: "AI analysis temporarily unavailable. Please check your connection and try again.",
      };
    }
  },
});