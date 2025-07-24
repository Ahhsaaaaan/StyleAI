import React from 'react';
import { SignInButton } from '@clerk/clerk-react';
import { Sparkles, User, Shield, Star } from 'lucide-react';

const AuthPrompt: React.FC = () => {
  return (
    <div className="min-h-screen aurora-bg relative overflow-hidden flex items-center justify-center">
      {/* Aurora Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-1/2 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse animation-delay-4000"></div>
      </div>
      
      <div className="max-w-md mx-auto text-center relative z-10 px-6">
        <div className="glass rounded-2xl shadow-2xl p-8">
          {/* Logo */}
          <div className="flex items-center justify-center mb-6">
            <Sparkles className="w-12 h-12 text-purple-400 mr-3" />
            <h1 className="text-4xl font-bold gradient-text">
              StyleAI
            </h1>
            
          </div>
          
          {/* Welcome Message */}
          <h2 className="text-2xl font-semibold text-white mb-4">
            Welcome to StyleAI
          </h2>
          <p className="text-gray-300 mb-8">
            Discover your unique style with AI-powered analysis. Sign in to save your analyses and track your style journey.
          </p>
          
          {/* Features */}
          <div className="space-y-4 mb-8">
            <div className="flex items-center text-left">
              <div className="w-10 h-10 bg-purple-900/30 rounded-full flex items-center justify-center mr-3">
                <Star className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-white font-medium">AI Style Analysis</h3>
                <p className="text-gray-400 text-sm">Get personalized style insights</p>
              </div>
            </div>
            
            <div className="flex items-center text-left">
              <div className="w-10 h-10 bg-blue-900/30 rounded-full flex items-center justify-center mr-3">
                <Shield className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-medium">Save Your Analyses</h3>
                <p className="text-gray-400 text-sm">Keep track of your style evolution</p>
              </div>
            </div>
            
            <div className="flex items-center text-left">
              <div className="w-10 h-10 bg-pink-900/30 rounded-full flex items-center justify-center mr-3">
                <User className="w-5 h-5 text-pink-400" />
              </div>
              <div>
                <h3 className="text-white font-medium">Personal Dashboard</h3>
                <p className="text-gray-400 text-sm">Access all your saved analyses</p>
              </div>
            </div>
          </div>
          
          {/* Sign In Button */}
          <SignInButton mode="modal">
            <button className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg">
              Sign In to Get Started
            </button>
          </SignInButton>
          
          <p className="text-gray-400 text-xs mt-4">
            Secure authentication powered by Clerk
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPrompt;