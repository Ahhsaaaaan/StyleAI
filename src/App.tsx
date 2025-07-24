import { useState } from 'react';
import { Camera, Ruler, Sparkles, History, Home } from 'lucide-react';
import { useMutation } from 'convex/react';
import { useUser, UserButton } from '@clerk/clerk-react';
import { api } from '../convex/_generated/api';
import ImageUpload from './components/ImageUpload';
import HeightWeightInputs from './components/HeightWeightInputs';
import SubmitButton from './components/SubmitButton';
import AuthPrompt from './components/AuthPrompt';
import ResultsPanel from './components/ResultsPanel';
import { FormData } from './types';
import { Id } from '../convex/_generated/dataModel';
import React from 'react';

interface MatchResults {
  matches: any[];
  explanations: string[];
}

type ViewType = 'analyze' | 'history' | 'results';
function App() {
  const { isSignedIn, user } = useUser();
  const [currentView, setCurrentView] = useState<ViewType>('analyze');
  const [formData, setFormData] = useState<FormData>({
    image: null,
    height: 0,
    weight: 0,
  });
  const [imageStorageId, setImageStorageId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [convexUserId, setConvexUserId] = useState<Id<'users'> | null>(null);
  const [results, setResults] = useState<MatchResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getOrCreateUser = useMutation(api.users.getOrCreateUser);
  const getUploadUrl = useMutation(api.storage.upload);
  const matchCelebrities = useMutation(api.celebrityMatcher.matchCelebrities);

  React.useEffect(() => {
    async function fetchOrCreateConvexUser() {
      if (!user?.id) return;
      try {
        const response = await getOrCreateUser({
          externalId: user.id,
          email: user.emailAddresses?.[0]?.emailAddress,
        });
        if (response && response._id) {
          setConvexUserId(response._id as Id<'users'>);
        } else {
          console.error('No _id returned from getOrCreateUser:', response);
        }
      } catch (e) {
        console.error('Error calling getOrCreateUser:', e);
      }
    }
    fetchOrCreateConvexUser();
  }, [user, getOrCreateUser]);

  const handleImageUpload = async (file: File | null) => {
    setFormData(prev => ({ ...prev, image: file }));
    setImageStorageId(null);
    setError(null);
    if (!file) return;
    setIsUploading(true);
    try {
      const uploadUrl = await getUploadUrl({});
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      });
      if (!response.ok) throw new Error('Upload failed');
      const { storageId } = await response.json();
      setImageStorageId(storageId);
    } catch (err) {
      setError('Failed to upload image. Please try again.');
      setImageStorageId(null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleHeightWeightChange = (field: string, value: number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setError(null);
    if (!formData.image || !formData.height || !formData.weight) {
      setError('Please fill in all fields');
      return;
    }
    if (!user?.id) {
      setError('Please sign in to analyze images');
      return;
    }
    if (!convexUserId) {
      setError('User not initialized');
      return;
    }
    if (!imageStorageId) {
      setError('Image not uploaded yet.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await matchCelebrities({
        userId: convexUserId,
        imageUrl: imageStorageId,
        height: formData.height,
        weight: formData.weight,
      });
      setResults(res);
      setCurrentView('results');
    } catch (error) {
      setError('Error submitting form. Please try again.');
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      image: null,
      height: 0,
      weight: 0,
    });
    setImageStorageId(null);
    setResults(null);
    setCurrentView('analyze');
    setError(null);
  };

  const isFormValid = formData.image && formData.height && formData.weight && imageStorageId;

  if (!isSignedIn) {
    return <AuthPrompt />;
  }

  return (
    <div className="min-h-screen aurora-bg relative overflow-hidden">
      {/* Aurora Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-1/2 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-4000"></div>
      </div>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <button
                className="flex items-center focus:outline-none bg-transparent border-none p-0 m-0 cursor-pointer"
                onClick={() => setCurrentView('analyze')}
                aria-label="Go to homepage"
              >
                <Sparkles className="w-10 h-10 text-purple-400 mr-3" />
                <h1 className="text-4xl font-bold gradient-text">
                  StyleAI
                </h1>
              </button>
            </div>
            <div className="flex items-center space-x-4">
              <nav className="flex space-x-2">
                {currentView !== 'history' && (
                  <button
                    onClick={() => setCurrentView('history')}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      currentView === 'history'
                        ? 'bg-purple-600 text-white'
                        : 'text-purple-400 hover:text-purple-300 hover:bg-purple-900/20'
                    }`}
                  >
                    <History className="w-4 h-4 inline mr-2" />
                    My Analyses
                  </button>
                )}
                {currentView === 'history' && (
                  <button
                    onClick={() => setCurrentView('analyze')}
                    className="px-4 py-2 rounded-lg transition-colors text-purple-400 hover:text-purple-300 hover:bg-purple-900/20"
                  >
                    <Home className="w-4 h-4 inline mr-2" />
                    Home
                  </button>
                )}
              </nav>
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "w-10 h-10"
                  }
                }}
              />
            </div>
          </div>
        </header>
        <div className="max-w-3xl mx-auto relative z-10">
          {currentView === 'history' ? (
            <div className="text-white text-center glass rounded-2xl shadow-2xl p-12">History will be implemented here.</div>
          ) : currentView === 'results' && results ? (
            <ResultsPanel
              results={{
                ...results,
                imageStorageId: imageStorageId!,
                height: formData.height,
                weight: formData.weight,
                aiDescription: (results as any).aiDescription || '',
              }}
              onReset={handleReset}
              userId={convexUserId || undefined}
            />
          ) : (
            <div className="glass rounded-3xl shadow-2xl p-10 md:p-16 flex flex-col gap-10">
              {/* Upload Section */}
              <div>
                <div className="flex items-center mb-6">
                  <Camera className="w-7 h-7 text-purple-400 mr-3" />
                  <h2 className="text-2xl font-bold text-white">Upload Your Photo</h2>
                </div>
                <ImageUpload onImageUpload={handleImageUpload} />
                {isUploading && <div className="text-purple-400 text-sm mt-2">Uploading image...</div>}
              </div>
              {/* Measurements Section */}
              <div>
                <div className="flex items-center mb-6">
                  <Ruler className="w-7 h-7 text-purple-400 mr-3" />
                  <h2 className="text-2xl font-bold text-white">Your Measurements</h2>
                </div>
                <HeightWeightInputs 
                  formData={formData}
                  onChange={handleHeightWeightChange}
                />
              </div>
              {/* Error Message */}
              {error && <div className="text-red-400 text-center mt-2 font-semibold">{error}</div>}
              {/* Submit Button */}
              <div className="flex justify-center mt-4">
                <SubmitButton 
                  onClick={handleSubmit}
                  disabled={!isFormValid || isSubmitting || !convexUserId || isUploading}
                  isLoading={isSubmitting}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;