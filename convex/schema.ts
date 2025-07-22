import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    /**
     * External authentication provider user ID (e.g., Clerk or Auth provider)
     */
    externalId: v.string(),
    /**
     * User email address (required)
     */
    email: v.string(),
    // Add more fields as needed
  }).index("by_externalId", ["externalId"]),
  styleAnalysis: defineTable({
    /**
     * Reference to users table
     */
    userId: v.id("users"),
    /**
     * Reference to Convex storage for the uploaded image
     */
    imageStorageId: v.id("_storage"),
    /**
     * User height in centimeters
     */
    height: v.number(),
    /**
     * User weight in kilograms
     */
    weight: v.number(),
    /**
     * AI-generated description of the user's style
     */
    aiDescription: v.string(),
    /**
     * Optional title for the analysis
     */
    title: v.optional(v.string()),
    /**
     * Record creation timestamp (Unix epoch ms)
     */
    createdAt: v.number(),
  })
    .index("by_created_at", ["createdAt"])
    .index("by_user", ["userId"])
    .index("by_user_created", ["userId", "createdAt"])
    .index("by_imageStorageId", ["imageStorageId"]),
});