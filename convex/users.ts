import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const getOrCreateUser = mutation({
  args: {
    externalId: v.string(),
    email: v.string(), // Now required
  },
  handler: async (ctx, args) => {
    // Try to find user by externalId
    const existing = await ctx.db
      .query("users")
      .withIndex("by_externalId", (q) => q.eq("externalId", args.externalId))
      .first();
    if (existing) return existing;
    // Create new user
    const userId = await ctx.db.insert("users", {
      externalId: args.externalId,
      email: args.email,
    });
    return await ctx.db.get(userId);
  },
}); 