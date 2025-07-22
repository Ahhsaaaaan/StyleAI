import React from 'react';
import { User, ArrowLeft, Star, Save, Check } from 'lucide-react';
import { useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { AnalysisResults } from '../types';
import { Id } from '../../convex/_generated/dataModel';

interface ResultsPanelProps {
  results: AnalysisResults & { imageStorageId: string; height: number; weight: number };
  onReset: () => void;
  userId?: Id<'users'>;
}

const ResultsPanel: React.FC<ResultsPanelProps> = ({ results, onReset, userId }) => {
  const [isSaved, setIsSaved] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [title, setTitle] = React.useState('Style Analysis');

  const createAnalysis = useMutation(api.styleAnalysis.createAnalysis);

  const handleSaveAnalysis = async () => {
    if (!userId || isSaved) return;
    setIsSaving(true);
    try {
      await createAnalysis({
        imageStorageId: results.imageStorageId,
        userId,
        height: results.height,
        weight: results.weight,
        aiDescription: results.aiDescription,
        title,
      });
      setIsSaved(true);
    } catch (error) {
      console.error('Error saving analysis:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Split the AI description into person description and celebrity comparison
  const splitDescription = (description: string) => {
    // Look for common patterns that separate person description from celebrity comparison
    const patterns = [
      /They resemble|looks like|similar to|reminds me of|comparable to/i,
      /Celebrity|famous|actor|actress|singer|model/i,
      /\. [A-Z][^.]*(?:resemble|look|similar)/i
    ];
    
    let splitIndex = -1;
    for (const pattern of patterns) {
      const match = description.match(pattern);
      if (match && match.index !== undefined) {
        splitIndex = match.index;
        break;
      }
    }
    
    if (splitIndex > 0) {
      const personDesc = description.substring(0, splitIndex).trim();
      const celebrityDesc = description.substring(splitIndex).trim();
      return { personDesc, celebrityDesc };
    }
    
    // If no clear split found, put everything in person description
    return { 
      personDesc: description, 
      celebrityDesc: "No specific celebrity comparison available." 
    };
  };

  const { personDesc, celebrityDesc } = splitDescription(results.aiDescription);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
          AI Analysis Results
        </h2>
        <div className="flex items-center space-x-3">
          {userId && !isSaved && (
            <>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="px-3 py-2 rounded-lg border border-purple-400 bg-gray-900 text-white mr-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Analysis Title"
                disabled={isSaved}
                style={{ minWidth: 180 }}
              />
              <button
                onClick={handleSaveAnalysis}
                disabled={isSaving || isSaved}
                className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                  isSaved
                    ? 'bg-green-600 text-white cursor-default'
                    : isSaving
                      ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                      : 'bg-purple-600 text-white hover:bg-purple-700'
                }`}
              >
                {isSaving ? (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Analysis
                  </>
                )}
              </button>
            </>
          )}
          {isSaved && (
            <span className="flex items-center px-4 py-2 rounded-lg bg-green-600 text-white">
              <Check className="w-4 h-4 mr-2" />
              Saved
            </span>
          )}
          <button
            onClick={onReset}
            className="flex items-center px-4 py-2 text-purple-400 hover:text-purple-300 transition-colors bg-gray-800/50 rounded-lg border border-purple-500/20 hover:border-purple-400/40"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Start Over
          </button>
        </div>
      </div>

      {/* Two Cards Layout */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Person Description Card */}
        <div className="bg-gray-800/50 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-full flex items-center justify-center mr-3">
              <User className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-xl font-semibold text-white">Person Description</h3>
          </div>
          
          <div className="bg-gradient-to-br from-purple-900/20 to-blue-900/20 rounded-xl p-4 border border-purple-500/10">
            <p className="text-gray-200 leading-relaxed">
              {personDesc}
            </p>
          </div>
        </div>

        {/* Celebrity Comparison Card */}
        <div className="bg-gray-800/50 backdrop-blur-xl border border-pink-500/20 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center mb-4">
            <div className="w-10 h-10 bg-gradient-to-r from-pink-600/20 to-purple-600/20 rounded-full flex items-center justify-center mr-3">
              <Star className="w-5 h-5 text-pink-400" />
            </div>
            <h3 className="text-xl font-semibold text-white">Celebrity Look-Alike</h3>
          </div>
          
          <div className="bg-gradient-to-br from-pink-900/20 to-purple-900/20 rounded-xl p-4 border border-pink-500/10">
            <p className="text-gray-200 leading-relaxed">
              {celebrityDesc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsPanel;