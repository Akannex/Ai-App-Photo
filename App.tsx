
import React, { useState, useCallback, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { GeneratedImageViewer } from './components/GeneratedImageViewer';
import { Loader } from './components/Loader';
import { Header } from './components/Header';
import { HistoryViewer, HistoryItem } from './components/HistoryViewer';
import { generateCompositeImages } from './services/geminiService';
import { fileToBase64 } from './utils/fileUtils';

const ALL_PROMPTS = [
  "Chụp ảnh lookbook thời trang dạo phố, người mẫu mặc áo khoác, bối cảnh là một con phố ở Tokyo về đêm với ánh đèn neon.",
  "Phong cách tối giản (Minimalism), chụp trong studio với nền màu be. Người mẫu đeo túi xách, ánh sáng mềm mại, tự nhiên.",
  "Concept mùa hè rực rỡ, người mẫu mặc trang phục đi biển tại Bali lúc hoàng hôn, tông màu ảnh ấm áp (Golden Hour).",
  "Ảnh bìa tạp chí thời trang cao cấp (High Fashion), người mẫu tạo dáng quyền lực, bối cảnh kiến trúc cổ điển châu Âu.",
  "Chụp ảnh sản phẩm thương mại, bối cảnh văn phòng hiện đại, ánh sáng ban ngày trong trẻo, phong cách doanh nhân.",
  "Phong cách Cyberpunk tương lai, ánh sáng xanh tím, người mẫu đứng giữa thành phố công nghệ cao với các bảng hiệu hologram.",
  "Phong cách Vintage thập niên 90, màu film hoài cổ, hạt nhiễu (film grain), chụp tại một quán cà phê cũ.",
  "Chụp ảnh dã ngoại (Picnic), bối cảnh công viên xanh mát, ánh nắng rực rỡ, phong cách tươi vui, năng động.",
  "Concept huyền bí (Fantasy), chụp trong rừng sương mù, ánh sáng ma mị, trang phục dạ hội lộng lẫy.",
  "Phong cách thể thao (Sporty), chụp tại sân vận động hoặc phòng gym, ánh sáng tương phản cao, thể hiện sự mạnh mẽ.",
  "Chụp ảnh chân dung nghệ thuật (Fine Art), nền tối, ánh sáng Rembrandt tập trung vào khuôn mặt và sản phẩm.",
  "Phong cách Boho-Chic, chụp tại sa mạc hoặc đồi cát, trang phục phóng khoáng, tông màu đất (Earth tones)."
];

const getRandomPrompts = (count: number) => {
  const shuffled = [...ALL_PROMPTS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

const HISTORY_KEY = 'ai_photoshoot_history';

const App: React.FC = () => {
  const [modelImage, setModelImage] = useState<File | null>(null);
  const [productImage, setProductImage] = useState<File | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [aspectRatio, setAspectRatio] = useState<string>('4:3');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setSuggestions(getRandomPrompts(4));
    
    // Load history from localStorage
    try {
      const savedHistory = localStorage.getItem(HISTORY_KEY);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  const handleRefreshSuggestions = () => {
    setSuggestions(getRandomPrompts(4));
  };

  const saveHistory = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    // Recursive function to try saving. If quota exceeded, remove oldest item and try again.
    const trySave = (items: HistoryItem[]) => {
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
      } catch (e) {
        if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
           if (items.length > 0) {
             // Remove the last (oldest) item and try again
             const popped = items.slice(0, -1);
             trySave(popped);
             // Update state to match what was actually saved
             setHistory(popped); 
           }
        } else {
          console.error("Storage error:", e);
        }
      }
    };
    trySave(newHistory);
  };

  const handleDeleteHistoryItem = (id: string) => {
    const newHistory = history.filter(item => item.id !== id);
    saveHistory(newHistory);
  };

  const handleClearHistory = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử không?")) {
      setHistory([]);
      localStorage.removeItem(HISTORY_KEY);
    }
  };

  const handleReusePrompt = (reusedPrompt: string) => {
    setPrompt(reusedPrompt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerate = useCallback(async () => {
    if (!modelImage || !productImage) {
      setError('Vui lòng tải lên cả ảnh người mẫu và ảnh sản phẩm.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const modelBase64 = await fileToBase64(modelImage);
      const productBase64 = await fileToBase64(productImage);
      
      const images = await generateCompositeImages(
        modelBase64,
        modelImage.type,
        productBase64,
        productImage.type,
        prompt,
        aspectRatio
      );
      setGeneratedImages(images);

      // Save to history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        prompt: prompt || "(Không có mô tả)",
        images: images,
        aspectRatio: aspectRatio
      };
      
      saveHistory([newItem, ...history]);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  }, [modelImage, productImage, prompt, aspectRatio, history]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans pb-12">
      {isLoading && <Loader />}
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-lg text-gray-400 mb-12">
            Tải lên ảnh người mẫu và ảnh sản phẩm, mô tả phong cách bạn muốn, và để AI tạo ra bộ ảnh photoshoot chuyên nghiệp, sắc nét với chất lượng 4K.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <ImageUploader
              title="1. Tải ảnh người mẫu"
              description="Ảnh chụp rõ mặt và toàn thân sẽ cho kết quả tốt nhất."
              onImageUpload={setModelImage}
              uploadedImage={modelImage}
            />
            <ImageUploader
              title="2. Tải ảnh sản phẩm"
              description="Ảnh sản phẩm với nền trong suốt (PNG) được khuyến khích."
              onImageUpload={setProductImage}
              uploadedImage={productImage}
            />
          </div>

          <div className="mb-8">
            <label htmlFor="prompt" className="block text-lg font-semibold mb-2 text-cyan-400">3. Mô tả phong cách & bối cảnh</label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ví dụ: người mẫu mặc chiếc váy này, đứng trong một khu vườn hoa ở Paris vào buổi sáng, ảnh chụp theo phong cách tạp chí Vogue."
              className="w-full bg-gray-800 border border-gray-600 rounded-lg p-4 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-200 h-28 resize-none"
            />
            <div className="mt-3">
              <div className="flex justify-between items-end mb-2">
                <p className="text-sm text-gray-400">Gợi ý cho bạn:</p>
                <button 
                  onClick={handleRefreshSuggestions}
                  className="text-cyan-400 hover:text-cyan-300 text-xs flex items-center gap-1 transition-colors duration-200"
                  title="Lấy gợi ý ngẫu nhiên khác"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Làm mới
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => setPrompt(suggestion)}
                    className="bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-left"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mb-10">
            <label className="block text-lg font-semibold mb-3 text-cyan-400">4. Chọn tỷ lệ khung hình</label>
            <div className="flex flex-wrap gap-4 w-full">
              <button
                onClick={() => setAspectRatio('4:3')}
                className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg border-2 font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  aspectRatio === '4:3'
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                    : 'bg-gray-800 border-gray-600 text-gray-400 hover:border-gray-500'
                }`}
              >
                <div className="w-5 h-3.5 border-2 border-current rounded-[1px]"></div>
                4:3 (Ngang)
              </button>
              <button
                onClick={() => setAspectRatio('16:9')}
                className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg border-2 font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  aspectRatio === '16:9'
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                    : 'bg-gray-800 border-gray-600 text-gray-400 hover:border-gray-500'
                }`}
              >
                <div className="w-6 h-3.5 border-2 border-current rounded-[1px]"></div>
                16:9 (Rộng)
              </button>
              <button
                onClick={() => setAspectRatio('9:16')}
                className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg border-2 font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                  aspectRatio === '9:16'
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400'
                    : 'bg-gray-800 border-gray-600 text-gray-400 hover:border-gray-500'
                }`}
              >
                <div className="w-3.5 h-6 border-2 border-current rounded-[1px]"></div>
                9:16 (Dọc)
              </button>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={handleGenerate}
              disabled={isLoading || !modelImage || !productImage}
              className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 px-10 rounded-full text-lg transition-transform transform hover:scale-105 duration-300 shadow-lg shadow-cyan-500/20"
            >
              {isLoading ? 'Đang tạo...' : 'Tạo bộ ảnh'}
            </button>
          </div>

          {error && (
            <div className="mt-8 text-center bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
              <p>{error}</p>
            </div>
          )}

          {generatedImages.length > 0 && (
            <GeneratedImageViewer images={generatedImages} aspectRatio={aspectRatio} />
          )}

          <HistoryViewer 
            history={history} 
            onReusePrompt={handleReusePrompt}
            onDelete={handleDeleteHistoryItem}
            onClearAll={handleClearHistory}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
