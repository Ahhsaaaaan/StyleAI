export interface FormData {
  image: File | null;
  height: number;
  weight: number;
}

export interface AnalysisResults {
  aiDescription: string;
}

export interface SavedAnalysis {
  _id: string;
  userId: string; // Will be Id<"users"> after migration
  imageStorageId: string;
  height: number;
  weight: number;
  aiDescription: string;
  title?: string;
  createdAt: number;
  _creationTime: number;
}