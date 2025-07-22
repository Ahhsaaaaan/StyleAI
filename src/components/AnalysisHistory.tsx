import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from 'convex/react';
import { useUser } from '@clerk/clerk-react';
import { api } from '../../convex/_generated/api';
import { Calendar, Edit2, Trash2, Eye, User, Star, Image as ImageIcon } from 'lucide-react';
import { SavedAnalysis } from '../types';
import { Id } from '../../convex/_generated/dataModel';

const AnalysisHistory: React.FC = () => {
  const { user } = useUser();
  const [selectedAnalysis, setSelectedAnalysis] = useState<SavedAnalysis | null>(null);
  const [editingTitle, setEditingTitle] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const getOrCreateUser = useMutation(api.users.getOrCreateUser);
  const [convexUserId, setConvexUserId] = useState<Id<'users'> | null>(null);

  useEffect(() => {
    async function fetchOrCreateConvexUser() {
      if (!user?.id) return;
      try {
        const response = await getOrCreateUser({
          externalId: user.id,
          email: user.emailAddresses?.[0]?.emailAddress,
        });
        if (response && response._id) {
          setConvexUserId(response._id as Id<'users'>);
        }
      } catch (e) {
        console.error('Error calling getOrCreateUser:', e);
      }
    }
    fetchOrCreateConvexUser();
  }, [user, getOrCreateUser]);

  const analyses = useQuery(api.styleAnalysis.getUserAnalyses, 
    convexUserId ? { userId: convexUserId } : "skip"
  );
  
  const updateTitle = useMutation(api.styleAnalysis.updateAnalysisTitle);
  const deleteAnalysis = useMutation(api.styleAnalysis.deleteAnalysis);

  const handleTitleEdit = async (analysisId: string) => {
    if (!convexUserId || !newTitle.trim()) return;
    
    try {
      await updateTitle({
        id: analysisId as Id<"styleAnalysis">,
        title: newTitle.trim(),
        userId: convexUserId
      });
      setEditingTitle(null);
      setNewTitle('');
    } catch (error) {
      console.error('Error updating title:', error);
    }
  };

  const handleDelete = async (analysisId: string) => {
    if (!convexUserId || !confirm('Are you sure you want to delete this analysis?')) return;
    
    try {
      await deleteAnalysis({
        id: analysisId as Id<"styleAnalysis">,
        userId: convexUserId
      });
    } catch (error) {
      console.error('Error deleting analysis:', error);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatMeasurement = (value: number, unit: string) => `${value}${unit}`;

  const splitDescription = (description: string) => {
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
    
    return { 
      personDesc: description, 
      celebrityDesc: "No specific celebrity comparison available." 
    };
  };

  if (!analyses) {
    return (
      <div className="glass rounded-2xl shadow-2xl p-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
          <span className="ml-3 text-gray-300">Loading your analyses...</span>
        </div>
      </div>
    );
  }

  if (analyses.length === 0) {
    return (
      <div className="glass rounded-2xl shadow-2xl p-8 text-center">
        <div className="py-12">
          <ImageIcon className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-300 mb-2">No Analyses Yet</h3>
          <p className="text-gray-400">
            Start by analyzing your first photo to see your results here.
          </p>
        </div>
      </div>
    );
  }

  if (selectedAnalysis) {
    const { personDesc, celebrityDesc } = splitDescription(selectedAnalysis.aiDescription);
    
    return (
      <div className="space-y-6">
        {/* Back Button */}
        <button
          onClick={() => setSelectedAnalysis(null)}
          className="flex items-center text-purple-400 hover:text-purple-300 transition-colors"
        >
          ← Back to All Analyses
        </button>
        
        {/* Analysis Detail */}
        <div className="glass rounded-2xl shadow-2xl p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-white">
                {selectedAnalysis.title || 'Style Analysis'}
              </h2>
              <p className="text-gray-400 flex items-center mt-1">
                <Calendar className="w-4 h-4 mr-2" />
                {formatDate(selectedAnalysis.createdAt)}
              </p>
            </div>
          </div>
          
          {/* Analysis Results */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Person Description */}
            <div className="bg-gray-800/50 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-6">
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

            {/* Celebrity Comparison */}
            <div className="bg-gray-800/50 backdrop-blur-xl border border-pink-500/20 rounded-2xl p-6">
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
          
          {/* Measurements */}
          <div className="mt-6 bg-gray-800/30 rounded-xl p-4">
            <h4 className="text-lg font-semibold text-white mb-2">Measurements</h4>
            <div className="flex space-x-6 text-gray-300">
              <span>Height: {formatMeasurement(selectedAnalysis.height, ' cm')}</span>
              <span>Weight: {formatMeasurement(selectedAnalysis.weight, ' kg')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl shadow-2xl p-8">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
          My Style Analyses
        </h2>
        <span className="text-gray-400">
          {analyses.length} {analyses.length === 1 ? 'analysis' : 'analyses'}
        </span>
      </div>
      
      <div className="grid gap-4">
        {analyses.map((analysis) => (
          <div
            key={analysis._id}
            className="bg-gray-800/50 border border-gray-700 rounded-xl p-6 hover:border-purple-500/30 transition-all duration-300 hover:bg-gray-800/70"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center mb-2">
                  {editingTitle === analysis._id ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleTitleEdit(analysis._id);
                          if (e.key === 'Escape') {
                            setEditingTitle(null);
                            setNewTitle('');
                          }
                        }}
                        className="bg-gray-700 text-white px-3 py-1 rounded border border-gray-600 focus:border-purple-500 focus:outline-none"
                        placeholder="Enter title..."
                        autoFocus
                      />
                      <button
                        onClick={() => handleTitleEdit(analysis._id)}
                        className="text-green-400 hover:text-green-300"
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => {
                          setEditingTitle(null);
                          setNewTitle('');
                        }}
                        className="text-red-400 hover:text-red-300"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <h3 className="text-lg font-semibold text-white mr-2">
                        {analysis.title || 'Style Analysis'}
                      </h3>
                      <button
                        onClick={() => {
                          setEditingTitle(analysis._id);
                          setNewTitle(analysis.title || '');
                        }}
                        className="text-gray-400 hover:text-purple-400 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center text-sm text-gray-400 mb-3">
                  <Calendar className="w-4 h-4 mr-2" />
                  {formatDate(analysis.createdAt)}
                  <span className="mx-2">•</span>
                  <span>Height: {formatMeasurement(analysis.height, 'cm')}</span>
                  <span className="mx-2">•</span>
                  <span>Weight: {formatMeasurement(analysis.weight, 'kg')}</span>
                </div>
                
                <p className="text-gray-300 text-sm line-clamp-2">
                  {analysis.aiDescription.substring(0, 150)}...
                </p>
              </div>
              
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => setSelectedAnalysis(analysis)}
                  className="flex items-center px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                >
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </button>
                
                <button
                  onClick={() => handleDelete(analysis._id)}
                  className="flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalysisHistory;