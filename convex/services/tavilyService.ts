"use node";

import { internalAction } from "../_generated/server";
import { v } from "convex/values";
import { tavily as createTavilyClient } from "@tavily/core";
import { CelebrityProfile } from "../types/matching";
import { internal } from "../_generated/api";

export const searchForCelebrities = internalAction({
    args: {
        searchQuery: v.string(),
    },
    returns: v.object({
        searchQuery: v.string(),
        rawResults: v.string(),
        parsedCelebProfiles: v.array(v.any()),
    }),
    handler: async (ctx, args) => {
        const tavilyApiKey = process.env.TAVILY_API_KEY;
        if (!tavilyApiKey) {
            throw new Error("Tavily API key not configured");
        }
        const tavily = createTavilyClient({ apiKey: tavilyApiKey });
        const searchQuery = args.searchQuery;

        try {
            // Search with Tavily
            const searchResponse = await (tavily as any).search(searchQuery);

            // Store raw results for debugging/improvement
            const rawResults = JSON.stringify(searchResponse);

            // Parse results into structured celebrity profiles
            const parsedCelebProfiles: CelebrityProfile[] = [];
            
            // Process each search result
            for (const result of (searchResponse.results || []).slice(0, 10)) {
                try {
                    const parsed = await ctx.runAction(
                      internal.services.celebrityParser.parseCelebrityProfile,
                      {
                        name: result.title,
                        snippet: result.content || "",
                      }
                    );
                    parsedCelebProfiles.push({
                      name: parsed.name,
                      traits: parsed.traits,
                      image: "",
                      links: [result.url],
                    });
                } catch (parseError) {
                    console.error("Error parsing celebrity result:", parseError);
                    // Continue with next result
                    continue;
                }
            }

            return {
                searchQuery,
                rawResults,
                parsedCelebProfiles,
            };
        } catch (error) {
            console.error("Tavily search error:", error);
            throw new Error("Failed to search for celebrity matches");
        }
    },
}); 