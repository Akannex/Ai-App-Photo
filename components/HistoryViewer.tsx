
import React from 'react';

export interface HistoryItem {
  id: string;
  timestamp: number;
  prompt: string;
  images: string[];
  aspectRatio: string;
}

interface HistoryViewerProps {
  history: HistoryItem[];
  onReusePrompt: (prompt: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const ReuseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

export const HistoryViewer: React.FC<HistoryViewerProps> = ({ history, onReusePrompt, onDelete, onClearAll }) => {
  if (history.length === 0) return null;

  const handleDownload = (base64Image: string, sessionId: string, index: number) => {
    const link = document.createElement('a');
    link.href = base64Image;
    link.download = `history-${sessionId}-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="mt-16 border-t border-gray-700 pt-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-300">Lịch sử tạo ảnh</h2>
        <button
          onClick={onClearAll}
          className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1 transition-colors px-3 py-1 rounded-md hover:bg-red-900/20"
        >
          <TrashIcon /> Xóa tất cả
        </button>
      </div>

      <div className="space-y-8">
        {history.map((item) => (
          <div key={item.id} className="bg-gray-800/50 rounded-xl p-6 border border-gray-700">
            <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-gray-500 bg-gray-900 px-2 py-0.5 rounded">
                    {formatDate(item.timestamp)}
                  </span>
                  <span className="text-xs font-mono text-cyan-500/80 bg-cyan-900/20 px-2 py-0.5 rounded border border-cyan-900/30">
                    {item.aspectRatio}
                  </span>
                </div>
                <p className="text-gray-300 italic">"{item.prompt}"</p>
              </div>
              <div className="flex gap-2 shrink-0">
                 <button
                  onClick={() => onReusePrompt(item.prompt)}
                  className="bg-cyan-900/30 hover:bg-cyan-900/50 text-cyan-400 border border-cyan-800 hover:border-cyan-600 text-xs font-medium py-1.5 px-3 rounded-lg transition-all flex items-center"
                  title="Sử dụng lại mô tả này"
                >
                  <ReuseIcon /> Sử dụng Prompt
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  className="bg-gray-700 hover:bg-red-900/30 text-gray-400 hover:text-red-400 p-1.5 rounded-lg transition-all"
                  title="Xóa mục này"
                >
                  <TrashIcon />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {item.images.map((img, idx) => (
                <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden bg-gray-900">
                  <img
                    src={img}
                    alt={`Historical ${idx}`}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                    loading="lazy"
                  />
                  <button
                    onClick={() => handleDownload(img, item.id, idx)}
                    className="absolute bottom-2 right-2 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm"
                    title="Tải xuống"
                  >
                    <DownloadIcon />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
