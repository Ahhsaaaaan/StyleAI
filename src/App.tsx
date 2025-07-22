import { useState } from 'react';
import { Camera, Ruler, Sparkles, History, Home } from 'lucide-react';
import { useAction, useMutation } from 'convex/react';
import { useUser, UserButton } from '@clerk/clerk-react';
import { api } from '../convex/_generated/api';
import ImageUpload from './components/ImageUpload';
import HeightWeightInputs from './components/HeightWeightInputs';
import SubmitButton from './components/SubmitButton';
import ResultsPanel from './components/ResultsPanel';
import AnalysisHistory from './components/AnalysisHistory';
import AuthPrompt from './components/AuthPrompt';
import { FormData, AnalysisResults } from './types';
import { Id } from '../convex/_generated/dataModel';
import React from 'react';

type ViewType = 'analyze' | 'history';
function App() {
  const { isSignedIn, user } = useUser();
  const [currentView, setCurrentView] = useState<ViewType>('analyze');
  const [formData, setFormData] = useState<FormData>({
    image: null,
    height: 0,
    weight: 0,
  });
  
  const [results, setResults] = useState<(AnalysisResults & { imageStorageId: string; height: number; weight: number }) | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [convexUserId, setConvexUserId] = useState<Id<'users'> | null>(null);
  const getOrCreateUser = useMutation(api.users.getOrCreateUser);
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
  
  const createAnalysisWithAI = useAction(api.styleAnalysis.createAnalysisWithAI);
  const generateUploadUrl = useMutation(api.styleAnalysis.generateUploadUrl);

  const handleImageUpload = (file: File | null) => {
    setFormData(prev => ({ ...prev, image: file }));
  };

  const handleHeightWeightChange = (field: string, value: number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.image || !formData.height || !formData.weight) {
      alert('Please fill in all fields');
      return;
    }

    if (!user?.id) {
      alert('Please sign in to analyze images');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Use the direct Convex action instead of HTTP endpoint
      const uploadUrl = await generateUploadUrl();
      
      const uploadResponse = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": formData.image.type },
        body: formData.image,
      });
      
      if (!uploadResponse.ok) {
        throw new Error("Failed to upload image");
      }
      
      const { storageId } = await uploadResponse.json();
      
      const analysis = await createAnalysisWithAI({
        imageStorageId: storageId,
        userId: convexUserId!,
        height: formData.height,
        weight: formData.weight,
      });
      
      setResults({
        aiDescription: analysis.aiDescription,
        imageStorageId: storageId,
        height: formData.height,
        weight: formData.weight,
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      // Show fallback results instead of alert
      setResults({
        aiDescription: "AI analysis temporarily unavailable. Please check your Azure OpenAI configuration and try again.",
        imageStorageId: "",
        height: 0,
        weight: 0,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setFormData({
      image: null,
      height: 0,
      weight: 0,
    });
    setCurrentView('analyze');
  };

  const isFormValid = formData.image && formData.height && formData.weight;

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
        <header className="text-center mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <button
                className="flex items-center focus:outline-none"
                onClick={() => setCurrentView('analyze')}
                style={{ background: 'none', border: 'none', padding: 0, margin: 0, cursor: 'pointer' }}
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
                {currentView !== ('history' as ViewType) && (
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
                {currentView === ('history' as ViewType) && (
                  <button
                    onClick={() => setCurrentView('analyze')}
                    className={`px-4 py-2 rounded-lg transition-colors text-purple-400 hover:text-purple-300 hover:bg-purple-900/20`}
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

        <div className="max-w-4xl mx-auto relative z-10">
          {currentView === 'history' ? (
            <AnalysisHistory />
          ) : !results ? (
            <div className="glass rounded-2xl shadow-2xl p-8 mb-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-center mb-4">
                    <Camera className="w-6 h-6 text-purple-400 mr-2" />
                    <h2 className="text-2xl font-semibold text-white">Upload Your Photo</h2>
                  </div>
                  <ImageUpload onImageUpload={handleImageUpload} />
                </div>

                <div className="space-y-6">
                  <div className="flex items-center mb-4">
                    <Ruler className="w-6 h-6 text-purple-400 mr-2" />
                    <h2 className="text-2xl font-semibold text-white">Your Measurements</h2>
                  </div>
                  <HeightWeightInputs 
                    formData={formData}
                    onChange={handleHeightWeightChange}
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-center">
                <SubmitButton 
                  onClick={handleSubmit}
                  disabled={!isFormValid || isSubmitting || !convexUserId}
                  isLoading={isSubmitting}
                />
              </div>
            </div>
          ) : (
            results && convexUserId && (
              <ResultsPanel
                results={results}
                onReset={handleReset}
                userId={convexUserId as Id<'users'>}
              />
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default App;