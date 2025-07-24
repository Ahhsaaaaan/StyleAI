import React from 'react';
import { Upload } from 'lucide-react';

interface ImageUploadProps {
  onImageUpload: (file: File | null) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload }) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImageUpload(e.dataTransfer.files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center">
      <label
        htmlFor="file-upload"
        className="w-full flex flex-col items-center justify-center border-2 border-dashed border-purple-400 rounded-2xl p-10 bg-gradient-to-br from-gray-900/80 to-gray-800/80 hover:from-gray-800/90 hover:to-gray-900/90 transition-colors cursor-pointer shadow-xl focus-within:ring-4 focus-within:ring-purple-500/30"
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        onClick={handleClick}
      >
        <Upload className="w-12 h-12 text-purple-400 mb-4 drop-shadow-lg" />
        <span className="text-purple-200 mb-2 font-bold text-xl">Drop your photo here or click to browse</span>
        <span className="text-gray-300 text-base mb-4">Please upload a well-lit, front-facing photo</span>
        <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white px-6 py-3 rounded-lg font-bold mb-3 shadow-md hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 transition-all">Choose File</span>
        <span className="text-xs text-gray-400 mb-1">Supported formats: .jpg, .jpeg, .png</span>
        <span className="text-xs text-gray-400 mb-1">Maximum file size: 2MB (smaller files process faster)</span>
        <span className="text-xs text-gray-400">For best results, use a well-lit, front-facing photo</span>
        <input
          id="file-upload"
          type="file"
          accept=".jpg,.jpeg,.png"
          className="hidden"
          ref={fileInputRef}
          onChange={e => onImageUpload(e.target.files?.[0] || null)}
        />
      </label>
    </div>
  );
};

export default ImageUpload;