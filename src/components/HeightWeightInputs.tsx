import React from 'react';
import { Ruler, Weight } from 'lucide-react';
import { FormData } from '../types';

interface HeightWeightInputsProps {
  formData: FormData;
  onChange: (field: string, value: number) => void;
}

const HeightWeightInputs: React.FC<HeightWeightInputsProps> = ({ formData, onChange }) => {
  // Prevent scroll from changing number input values
  const handleWheel = (e: React.WheelEvent<HTMLInputElement>) => {
    e.currentTarget.blur();
  };

  // Prevent arrow keys from changing values when not focused
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
    }
  };

  return (
    <div className="space-y-6">
      {/* Height Input */}
      <div className="space-y-3">
        <label className="flex items-center text-sm font-medium text-gray-200">
          <Ruler className="w-4 h-4 mr-2" />
          Height (cm)
        </label>
        <div className="flex items-center space-x-3">
          <div className="flex-1">
            <input
              type="number"
              placeholder="170"
              value={formData.height}
              onChange={(e) => onChange('height', Number(e.target.value))}
              onWheel={handleWheel}
              onKeyDown={handleKeyDown}
              className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors text-white placeholder-gray-400"
            />
          </div>
        </div>
        <p className="text-xs text-gray-400">
          Enter height in centimeters
        </p>
      </div>
      {/* Weight Input */}
      <div className="space-y-3">
        <label className="flex items-center text-sm font-medium text-gray-200">
          <Weight className="w-4 h-4 mr-2" />
          Weight (kg)
        </label>
        <div className="flex items-center space-x-3">
          <div className="flex-1">
            <input
              type="number"
              placeholder="70"
              value={formData.weight}
              onChange={(e) => onChange('weight', Number(e.target.value))}
              onWheel={handleWheel}
              onKeyDown={handleKeyDown}
              className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors text-white placeholder-gray-400"
            />
          </div>
        </div>
        <p className="text-xs text-gray-400">
          Enter your current weight in kilograms
        </p>
      </div>
    </div>
  );
};

export default HeightWeightInputs;