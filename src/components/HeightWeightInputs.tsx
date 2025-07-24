import React from 'react';
import { Ruler, Weight } from 'lucide-react';
import { FormData } from '../types';

interface HeightWeightInputsProps {
  formData: FormData;
  onChange: (field: string, value: number) => void;
}

const HeightWeightInputs: React.FC<HeightWeightInputsProps> = ({ formData, onChange }) => {
  return (
    <div className="space-y-8">
      <div className="mb-8 bg-gray-800/80 rounded-2xl shadow-lg p-6 border border-purple-500/30 hover:border-purple-400 transition-all">
        <label className="block text-purple-200 font-bold mb-3 flex items-center text-lg">
          <Ruler className="w-6 h-6 text-purple-400 mr-2" />
          Height (cm)
        </label>
        <input
          type="number"
          min={0}
          className="w-full rounded-xl bg-gray-900 text-white border-2 border-purple-500/40 p-4 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all shadow-inner placeholder-gray-400"
          placeholder="Enter height in centimeters"
          value={formData.height || ''}
          onChange={e => onChange('height', Number(e.target.value))}
        />
        <p className="text-gray-300 text-base mt-2">Enter height in centimeters</p>
      </div>
      <div className="mb-8 bg-gray-800/80 rounded-2xl shadow-lg p-6 border border-purple-500/30 hover:border-purple-400 transition-all">
        <label className="block text-purple-200 font-bold mb-3 flex items-center text-lg">
          <Weight className="w-6 h-6 text-purple-400 mr-2" />
          Weight (kg)
        </label>
        <input
          type="number"
          min={0}
          className="w-full rounded-xl bg-gray-900 text-white border-2 border-purple-500/40 p-4 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all shadow-inner placeholder-gray-400"
          placeholder="Enter weight in kilograms"
          value={formData.weight || ''}
          onChange={e => onChange('weight', Number(e.target.value))}
        />
        <p className="text-gray-300 text-base mt-2">Enter your current weight in kilograms</p>
      </div>
    </div>
  );
};

export default HeightWeightInputs;