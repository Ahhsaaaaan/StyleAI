import { internalMutation } from "../_generated/server";
import { v } from "convex/values";
import { internal } from "../_generated/api";

const WEIGHTS = {
  faceShape: 9,
  eyeShape: 6,
  skinTone: 5,
  hairType: 5,
  height: 4,
  weight: 3,
};
const TOTAL_WEIGHT = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);

function categoricalMatch(a: string | undefined, b: string | undefined): number {
  if (!a || !b) return 0;
  return a.toLowerCase() === b.toLowerCase() ? 1 : 0;
}

function numericSimilarity(a: number, b: number, tolerance: number): number {
  const diff = Math.abs(a - b);
  if (diff >= tolerance) return 0;
  return 1 - diff / tolerance; // linear drop-off
}

export const scoreMatches = internalMutation({
  args: {
    traitsId: v.id("extractedCharacteristics"),
    tavilyResultsId: v.id("tavilyResults"),
  },
  returns: v.null(),
  handler: async (ctx, { traitsId, tavilyResultsId }) => {
    const traitsDoc = await ctx.db.get(traitsId);
    const tavilyDoc = await ctx.db.get(tavilyResultsId);
    if (!traitsDoc || !tavilyDoc) throw new Error("Missing input documents");

    const userTraits = traitsDoc.traits as any;
    const profiles: any[] = tavilyDoc.parsedCelebProfiles || [];

    const scored = profiles.map((p) => {
      const t = p.traits || {};
      const faceShapeScore = categoricalMatch(userTraits.faceShape, t.faceShape) * WEIGHTS.faceShape;
      const eyeShapeScore = categoricalMatch(userTraits.eyeShape, t.eyeShape) * WEIGHTS.eyeShape;
      const skinToneScore = categoricalMatch(userTraits.skinTone, t.skinTone) * WEIGHTS.skinTone;
      const hairTypeScore = categoricalMatch(userTraits.hairType, t.hairType) * WEIGHTS.hairType;

      const heightScore = t.height
        ? numericSimilarity(userTraits.height, t.height, 20) * WEIGHTS.height
        : 0;
      const weightScore = t.weight
        ? numericSimilarity(userTraits.weight, t.weight, 20) * WEIGHTS.weight
        : 0;

      const rawScore =
        faceShapeScore +
        eyeShapeScore +
        skinToneScore +
        hairTypeScore +
        heightScore +
        weightScore;
      const similarityScore = Number((rawScore / TOTAL_WEIGHT).toFixed(2));

      const explanationParts: string[] = [];
      if (faceShapeScore) explanationParts.push("similar face shape");
      if (eyeShapeScore) explanationParts.push("similar eye shape");
      if (skinToneScore) explanationParts.push("similar skin tone");
      if (hairTypeScore) explanationParts.push("similar hair type");
      if (heightScore) explanationParts.push("comparable height");
      if (weightScore) explanationParts.push("comparable weight");

      return {
        celebProfile: {
          name: p.name,
          image: p.image,
        },
        similarityScore,
        explanation: explanationParts.join(", ") || "General resemblance",
      };
    });

    scored.sort((a, b) => b.similarityScore - a.similarityScore);

    await ctx.db.insert("matchResults", {
      userId: traitsDoc.userId,
      traitsId,
      tavilyResultsId,
      matches: scored.slice(0, 5),
      timestamp: Date.now(),
    });

    return null;
  },
}); 