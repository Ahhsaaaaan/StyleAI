import { mutation } from "./_generated/server";
import { v } from "convex/values";

// Mutation to generate an upload URL for the client
export const upload = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// Mutation to get the download URL for a stored file
export const getUrl = mutation({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
}); 