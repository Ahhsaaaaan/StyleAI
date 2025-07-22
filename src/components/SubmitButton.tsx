import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface SubmitButtonProps {
  onClick: () => void;
  disabled: boolean;
  isLoading: boolean;
}

const SubmitButton: React.FC<SubmitButtonProps> = ({ onClick, disabled, isLoading }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-300 transform ${
        disabled 
          ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
          : 'bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 hover:scale-105 shadow-lg hover:shadow-2xl'
      }`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-6 h-6 mr-2 animate-spin" />
          Analyzing Your Style...
        </>
      ) : (
        <>
          <Sparkles className="w-6 h-6 mr-2" />
          Analyze My Style
        </>
      )}
    </button>
  );
};

export default SubmitButton;