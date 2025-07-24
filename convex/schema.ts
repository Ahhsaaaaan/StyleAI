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
  extractedCharacteristics: defineTable({
    userId: v.id("users"),
    traits: v.object({
      // Physical traits from image analysis
      faceShape: v.string(),
      eyeShape: v.string(),
      skinTone: v.string(),
      hairType: v.string(),
      // Measurements from form input
      height: v.number(),
      weight: v.number(),
    }),
    searchQuery: v.string(),
    timestamp: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_timestamp", ["userId", "timestamp"])
    .index("by_timestamp", ["timestamp"]),

  tavilyResults: defineTable({
    userId: v.id("users"),
    searchQuery: v.string(),
    rawResults: v.string(), // JSON string of Tavily raw response
    parsedCelebProfiles: v.array(
      v.object({
        name: v.string(),
        traits: v.object({
          // Physical traits
          faceShape: v.string(),
          eyeShape: v.string(),
          skinTone: v.string(),
          hairType: v.string(),
          // Optional measurements if found
          height: v.optional(v.number()),
          weight: v.optional(v.number()),
        }),
        image: v.string(),
        links: v.array(v.string()),
      })
    ),
    timestamp: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_timestamp", ["userId", "timestamp"]),

  matchResults: defineTable({
    userId: v.id("users"),
    traitsId: v.id("extractedCharacteristics"),
    tavilyResultsId: v.id("tavilyResults"),
    matches: v.array(
      v.object({
        celebProfile: v.object({
          name: v.string(),
          image: v.string(),
        }),
        similarityScore: v.number(),
        explanation: v.string(),
      })
    ),
    timestamp: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_timestamp", ["userId", "timestamp"]),
});