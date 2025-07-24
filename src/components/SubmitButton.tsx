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
      className={`flex items-center justify-center px-10 py-5 rounded-2xl font-extrabold text-xl transition-all duration-300 transform tracking-wide shadow-xl border-2 border-transparent focus:outline-none focus:ring-4 focus:ring-purple-400/40 active:scale-95 select-none
        ${
        disabled 
          ? 'bg-gray-700 text-gray-400 cursor-not-allowed shadow-none' 
          : 'bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 hover:scale-105 shadow-2xl border-purple-500/40'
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