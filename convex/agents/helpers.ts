import { internalMutation, internalQuery } from "../_generated/server";
import { v } from "convex/values";
import { internal } from "../_generated/api";

export const insertExtracted = internalMutation({
  args: {
    userId: v.id("users"),
    traits: v.any(), // Not strictly typed to avoid circular dependencies
    searchQuery: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("extractedCharacteristics", {
      ...args,
      timestamp: Date.now(),
    });
  },
});

export const insertTavily = internalMutation({
  args: {
    userId: v.id("users"),
    searchQuery: v.string(),
    rawResults: v.string(),
    parsedCelebProfiles: v.array(v.any()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("tavilyResults", {
      ...args,
      timestamp: Date.now(),
    });
  },
});

export const getLatestMatchResults = internalQuery({
  args: {
    traitsId: v.id("extractedCharacteristics"),
  },
  handler: async (ctx, { traitsId }) => {
    const result = await ctx.db
      .query("matchResults")
      .withIndex("by_user_timestamp")
      .filter((q) => q.eq(q.field("traitsId"), traitsId))
      .order("desc")
      .first();
    if (!result) throw new Error("Match results not found");
    return result;
  },
}); 