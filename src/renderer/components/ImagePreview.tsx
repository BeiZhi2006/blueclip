import React from 'react';
import { useAppStore } from '../store/useAppStore';

const ImagePreview: React.FC = () => {
  const { previewImage, setPreviewImage } = useAppStore();

  if (!previewImage) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={() => setPreviewImage(null)}
    >
      <div
        className="relative max-w-[90vw] max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={`file://${previewImage}`}
          alt="预览"
          className="max-w-[90vw] max-h-[85vh] object-contain"
        />
        {/* 关闭按钮 */}
        <button
          onClick={() => setPreviewImage(null)}
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full 
                     bg-black/40 text-white hover:bg-black/60 transition-all duration-200 active:scale-90"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ImagePreview;
