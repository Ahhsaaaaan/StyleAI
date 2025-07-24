import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";
import { Id } from "./_generated/dataModel";

const http = httpRouter();

// Handle image upload and analysis
http.route({
  path: "/upload-image",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    try {
      const formData = await request.formData();
      const image = formData.get("image") as File;
      const height = Number(formData.get("height"));
      const weight = Number(formData.get("weight"));
      const userId = formData.get("userId") as string;
      
      if (!image || isNaN(height) || isNaN(weight) || !userId) {
        return new Response("Missing or invalid required fields (image, height, weight, userId)", { status: 400 });
      }
      
      // Generate upload URL and upload the file
      const uploadUrl = await ctx.storage.generateUploadUrl();
      
      // Upload file using fetch
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": image.type },
        body: image,
      });
      
      if (!uploadResponse.ok) {
        throw new Error("Failed to upload image");
      }
      
      const { storageId } = await uploadResponse.json();
      const imageUrl = await ctx.storage.getUrl(storageId as Id<"_storage">);
      
      if (!imageUrl) {
        throw new Error("Failed to get image URL");
      }

      // Run the celebrity matching agent
      const results = await ctx.runAction(api.celebrityMatcher.default, {
        userId: userId as Id<"users">,
        imageUrl,
        height,
        weight,
      });
      
      return new Response(JSON.stringify(results), {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    } catch (error) {
      console.error("Error processing upload:", error);
      return new Response("Internal server error", { status: 500 });
    }
  }),
});

// Handle CORS preflight requests
http.route({
  path: "/upload-image",
  method: "OPTIONS",
  handler: httpAction(async () => {
    return new Response(null, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }),
});

export default http;