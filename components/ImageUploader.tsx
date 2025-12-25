
import React, { useState, useCallback, useMemo, useEffect } from 'react';

interface ImageUploaderProps {
  title: string;
  description: string;
  onImageUpload: (file: File) => void;
  uploadedImage: File | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ title, description, onImageUpload, uploadedImage }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files[0]) {
      setIsProcessing(true);
      onImageUpload(files[0]);
    }
  };

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);
  
  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [handleFileChange]);

  const previewUrl = useMemo(() => {
    return uploadedImage ? URL.createObjectURL(uploadedImage) : null;
  }, [uploadedImage]);

  useEffect(() => {
    // When the uploadedImage prop updates, it means processing is done and we can show the preview.
    if (uploadedImage) {
      setIsProcessing(false);
    }
  }, [uploadedImage]);
  
  const renderContent = () => {
    if (isProcessing) {
      return (
        <div className="flex flex-col items-center justify-center text-center text-gray-400">
          <div className="w-10 h-10 border-4 border-dashed rounded-full animate-spin border-cyan-500"></div>
          <p className="mt-3 font-semibold">Đang xử lý...</p>
        </div>
      );
    }
    if (previewUrl) {
      return <img src={previewUrl} alt="Preview" className="w-full h-full object-contain rounded-lg" />;
    }
    return (
      <div className="text-center text-gray-500">
        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <p className="mt-2">Kéo và thả hoặc <span className="text-cyan-400 font-semibold">duyệt file</span></p>
      </div>
    );
  };

  return (
    <div className="bg-gray-800 p-6 rounded-xl border-2 border-dashed border-gray-600 transition-all duration-300 h-full flex flex-col justify-center items-center">
      <h3 className="text-lg font-semibold text-cyan-400 mb-2">{title}</h3>
      <p className="text-sm text-gray-400 mb-4 text-center">{description}</p>
      
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`relative w-full h-64 rounded-lg flex justify-center items-center transition-colors duration-300 ${isDragging ? 'bg-gray-700' : 'bg-gray-800'}`}
      >
        <input
          type="file"
          accept="image/png, image/jpeg, image/webp"
          onChange={(e) => handleFileChange(e.target.files)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          id={`file-upload-${title.replace(/\s+/g, '-')}`}
          disabled={isProcessing}
        />
        {renderContent()}
      </div>
    </div>
  );
};
