
import React, { useState, useEffect } from 'react';

const loadingMessages = [
    "AI đang phân tích hình ảnh...",
    "Thiết lập ánh sáng và bóng đổ...",
    "Kết hợp các chi tiết một cách chân thực...",
    "Tinh chỉnh phối cảnh và tỷ lệ...",
    "Sắp hoàn thành rồi, vui lòng chờ trong giây lát..."
];

export const Loader: React.FC = () => {
    const [messageIndex, setMessageIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setMessageIndex(prevIndex => (prevIndex + 1) % loadingMessages.length);
        }, 3000); // Change message every 3 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-80 backdrop-blur-sm flex flex-col justify-center items-center z-50">
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-cyan-500"></div>
            <p className="text-white text-lg mt-6 font-semibold">Đang tạo hình ảnh của bạn...</p>
            <p className="text-gray-400 mt-2 text-center w-80">{loadingMessages[messageIndex]}</p>
        </div>
    );
};
