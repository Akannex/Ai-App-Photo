
import React from 'react';

interface GeneratedImageViewerProps {
  images: string[];
  aspectRatio?: string;
}

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const ShareIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
  </svg>
);

export const GeneratedImageViewer: React.FC<GeneratedImageViewerProps> = ({ images, aspectRatio = '4:3' }) => {
  const handleDownload = (base64Image: string, index: number) => {
    const link = document.createElement('a');
    link.href = base64Image;
    link.download = `generated-image-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async (base64Image: string, index: number) => {
    try {
      // Convert base64 to Blob/File for sharing
      const response = await fetch(base64Image);
      const blob = await response.blob();
      const mimeType = blob.type;
      const ext = mimeType.split('/')[1] || 'png';
      const file = new File([blob], `generated-image-${index + 1}.${ext}`, { type: mimeType });

      // Check if the browser supports sharing files
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'Ảnh AI của tôi',
          text: 'Xem ảnh tôi vừa tạo bằng AI này!',
        });
      } else {
        alert("Trình duyệt của bạn không hỗ trợ chia sẻ trực tiếp hình ảnh. Vui lòng tải xuống để chia sẻ.");
      }
    } catch (error) {
      console.error('Error sharing image:', error);
    }
  };

  let aspectClass = 'aspect-[4/3]';
  if (aspectRatio === '9:16') {
    aspectClass = 'aspect-[9/16]';
  } else if (aspectRatio === '16:9') {
    aspectClass = 'aspect-[16/9]';
  }

  return (
    <div className="mt-12">
      <h2 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-cyan-400 to-teal-500 text-transparent bg-clip-text">Kết quả của bạn</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {images.map((img, index) => (
          <div key={index} className="group relative rounded-xl overflow-hidden shadow-2xl shadow-black/30">
            <img 
              src={img} 
              alt={`Generated result ${index + 1}`} 
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${aspectClass}`} 
            />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col sm:flex-row justify-center items-center gap-4 p-4">
              <button
                onClick={() => handleDownload(img, index)}
                className="bg-white/20 backdrop-blur-sm text-white font-semibold py-2 px-4 rounded-lg flex items-center transition-all duration-300 hover:bg-white/30 transform hover:scale-105 w-full sm:w-auto justify-center shadow-lg"
              >
                <DownloadIcon />
                Tải xuống
              </button>
              <button
                onClick={() => handleShare(img, index)}
                className="bg-cyan-600/90 backdrop-blur-sm text-white font-semibold py-2 px-4 rounded-lg flex items-center transition-all duration-300 hover:bg-cyan-600 transform hover:scale-105 w-full sm:w-auto justify-center shadow-lg"
              >
                <ShareIcon />
                Chia sẻ
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
