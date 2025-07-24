// Shared types for the celebrity matching workflow
import { Id } from "../_generated/dataModel";

export type ExtractedTraits = {
  // Physical traits extracted from image
  faceShape: string;
  eyeShape: string;
  skinTone: string;
  hairType: string;
  // Measurements from form input
  height: number;
  weight: number;
};

export type CelebrityProfile = {
  name: string;
  traits: Partial<ExtractedTraits>;
  image: string;
  links: string[];
};

export type MatchResult = {
  celebProfile: CelebrityProfile;
  similarityScore: number;
  explanation: string;
};

export type ExtractionResult = {
  traits: ExtractedTraits;
  searchQuery: string;
}; 