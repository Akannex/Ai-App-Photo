import React from 'react';

export const Header: React.FC = () => (
  <header className="py-6 text-center border-b border-gray-700 shadow-lg bg-gray-900/80 backdrop-blur-sm">
    <h1 className="text-4xl md:text-5xl font-extrabold">
      <span className="bg-gradient-to-r from-cyan-400 to-teal-500 text-transparent bg-clip-text">
        Trình Tạo Ảnh Người Mẫu và Sản Phẩm AI
      </span>
    </h1>
    <p className="text-gray-400 mt-2">Tạo ra những bộ ảnh chuyên nghiệp một cách dễ dàng</p>
  </header>
);