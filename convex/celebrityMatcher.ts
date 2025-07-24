import { action } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";

export const analyzeWithAgent = action({
  args: {
    userId: v.id("users"),
    imageUrl: v.string(),
    height: v.number(),
    weight: v.number(),
  },
  handler: async (
    ctx,
    { userId, imageUrl, height, weight }: { userId: Id<"users">; imageUrl: string; height: number; weight: number }
  ): Promise<any> => {
    // Step 1: Extract traits from image
    const { traits, searchQuery } = await ctx.runAction(
      internal.services.traitExtractor.extractTraitsFromImage,
      { imageUrl }
    );
    const fullTraits = { ...traits, height, weight };
    const traitsId: Id<"extractedCharacteristics"> = await ctx.runMutation(
      internal.agents.helpers.insertExtracted,
      { userId, traits: fullTraits, searchQuery }
    );

    // Step 2: Search for celebrity candidates
    const { searchQuery: usedQuery, rawResults, parsedCelebProfiles } = await ctx.runAction(
      internal.services.tavilyService.searchForCelebrities,
      { searchQuery }
    );
    const tavilyResultsId: Id<"tavilyResults"> = await ctx.runMutation(
      internal.agents.helpers.insertTavily,
      { userId, searchQuery: usedQuery, rawResults, parsedCelebProfiles }
    );

    // Step 3: Score and rank matches
    await ctx.runMutation(
      internal.services.matchScorer.scoreMatches,
      { traitsId, tavilyResultsId }
    );
    const matchResults = await ctx.runQuery(
      internal.agents.helpers.getLatestMatchResults,
      { traitsId }
    );
    return matchResults;
  },
});

export default analyzeWithAgent; 