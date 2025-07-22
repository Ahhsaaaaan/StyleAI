import { mutation, query, action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";
import { Id } from "./_generated/dataModel";

// Generate upload URL for file uploads
export const generateUploadUrl = mutation(async (ctx) => {
  return await ctx.storage.generateUploadUrl();
});

// Action to handle the full analysis workflow
export const createAnalysisWithAI = action({
  args: {
    imageStorageId: v.id("_storage"), // Storage ID from uploaded file
    userId: v.id("users"),
    height: v.number(), // Now number
    weight: v.number(), // Now number
  },
  handler: async (ctx, args): Promise<{
    id: Id<"styleAnalysis">;
    aiDescription: string;
  }> => {
    // Get the storage URL for AI analysis
    const imageUrl = await ctx.storage.getUrl(args.imageStorageId);
    
    if (!imageUrl) {
      throw new Error("Failed to store image");
    }
    
    // Call AI analysis
    let aiDescription = "Unable to analyze image";
    
    try {
      const aiResult = await ctx.runAction(api.aiAnalysis.analyzeImage, {
        imageUrl: imageUrl,
        height: args.height,
        weight: args.weight,
      });
      
      aiDescription = aiResult.aiDescription;
    } catch (error) {
      console.error("AI analysis failed:", error);
      // Check if Azure OpenAI is configured
      const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
      const apiKey = process.env.AZURE_OPENAI_API_KEY;
      const deploymentName = process.env.AZURE_OPENAI_DEPLOYMENT_NAME;
      
      if (!endpoint || !apiKey || !deploymentName) {
        aiDescription = "Azure OpenAI is not configured. Please set up your Azure OpenAI credentials in the environment variables.";
      } else {
        aiDescription = "AI analysis temporarily unavailable. Please try again later.";
      }
    }
    
    // Store the analysis in the database
    const analysisId = await ctx.runMutation(api.styleAnalysis.createAnalysis, {
      imageStorageId: args.imageStorageId,
      userId: args.userId,
      height: args.height,
      weight: args.weight,
      aiDescription,
    });
    
    return {
      id: analysisId,
      aiDescription,
    };
  },
});

// Store style analysis data (mutation only stores data, no AI calls)
export const createAnalysis = mutation({
  args: {
    imageStorageId: v.id("_storage"),
    userId: v.id("users"),
    height: v.number(), // Now number
    weight: v.number(), // Now number
    aiDescription: v.string(),
    title: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<Id<"styleAnalysis">> => {
    const analysisId = await ctx.db.insert("styleAnalysis", {
      imageStorageId: args.imageStorageId,
      userId: args.userId,
      height: args.height,
      weight: args.weight,
      aiDescription: args.aiDescription,
      title: args.title,
      createdAt: Date.now(),
    });
    
    return analysisId;
  },
});

// Get analyses for a specific user
export const getUserAnalyses = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("styleAnalysis")
      .withIndex("by_user_created", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

// Get specific analysis by ID
export const getAnalysis = query({
  args: { id: v.id("styleAnalysis") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Update analysis title
export const updateAnalysisTitle = mutation({
  args: { 
    id: v.id("styleAnalysis"), 
    title: v.string(),
    userId: v.id("users")
  },
  handler: async (ctx, args) => {
    const analysis = await ctx.db.get(args.id);
    
    if (!analysis || analysis.userId !== args.userId) {
      throw new Error("Analysis not found or unauthorized");
    }
    
    await ctx.db.patch(args.id, { title: args.title });
    return analysis;
  },
});

// Delete analysis
export const deleteAnalysis = mutation({
  args: { 
    id: v.id("styleAnalysis"),
    userId: v.id("users")
  },
  handler: async (ctx, args) => {
    const analysis = await ctx.db.get(args.id);
    
    if (!analysis || analysis.userId !== args.userId) {
      throw new Error("Analysis not found or unauthorized");
    }
    
    await ctx.db.delete(args.id);
    return { success: true };
  },
});