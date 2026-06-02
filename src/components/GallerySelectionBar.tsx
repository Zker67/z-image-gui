/**
 * @file GallerySelectionBar.tsx
 * @description 画廊多选操作栏 (Gallery Batch Operation Bar)
 * 
 * 悬浮在页面底部的操作栏，当用户选中图片时显示。
 * 提供批量模糊、收藏、复制（路径）、删除功能。
 */

import { Eye, EyeOff, Copy, Trash2, Star, Check, X } from 'lucide-react';
import { useState } from 'react';

interface GallerySelectionBarProps {
  selectedCount: number;
  onClear: () => void;
  onBlur: () => void;
  onFavorite: () => void;
  onCopy: () => void;
  onDelete: () => void;
  isBlurAction: boolean; // true = Perform Blur (Eye), false = Perform Unblur (EyeOff)
  isFavoriteAction: boolean; // true = Perform Favorite (Stars), false = Perform Unfavorite (Lit Star)
}

export function GallerySelectionBar({
  selectedCount,
  onClear,
  onBlur,
  onFavorite,
  onCopy,
  onDelete,
  isBlurAction,
  isFavoriteAction
}: GallerySelectionBarProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success'>('idle');

  const handleCopy = () => {
    onCopy();
    setCopyStatus('success');
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center gap-1 bg-black/80 backdrop-blur-md p-1.5 rounded-full border border-cp-blue/30 shadow-[0_0_20px_rgba(0,0,0,0.5)]">

        {/* Count Badge */}
        {/* Count Badge - Clickable to Clear */}
        <button
          onClick={onClear}
          className="flex items-center px-3 py-2 rounded-full transition-all text-cp-blue hover:bg-white hover:text-black group cursor-pointer"
          title="取消选择 (ESC)"
        >
          <span className="text-xs font-bold font-mono whitespace-nowrap mr-2">
            选中 {selectedCount} 项
          </span>
          <X size={14} />
        </button>

        <div className="w-px h-4 bg-gray-700 mx-1"></div>

        {/* Actions */}
        <ActionButton onClick={onBlur} title={isBlurAction ? "批量隐藏/模糊" : "批量显示/取消模糊"}>
          {isBlurAction ? <Eye size={16} /> : <EyeOff size={16} />}
          <span className="text-xs font-bold ml-1 hidden sm:inline">{isBlurAction ? "模糊" : "取消模糊"}</span>
        </ActionButton>

        <ActionButton onClick={onFavorite} title={isFavoriteAction ? "批量收藏" : "批量取消收藏"}>
          <Star size={16} className={!isFavoriteAction ? "fill-current text-cp-yellow" : ""} />
          <span className="text-xs font-bold ml-1 hidden sm:inline">{isFavoriteAction ? "收藏" : "取消收藏"}</span>
        </ActionButton>

        <ActionButton onClick={handleCopy} title="复制选中文件的路径">
          {copyStatus === 'success' ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
          <span className="text-xs font-bold ml-1 hidden sm:inline">复制</span>
        </ActionButton>

        <div className="w-px h-4 bg-gray-700 mx-1"></div>

        <ActionButton onClick={onDelete} isDanger title="批量删除">
          <Trash2 size={16} />
          <span className="text-xs font-bold ml-1 hidden sm:inline">删除</span>
        </ActionButton>
      </div>
    </div>
  );
}

const ActionButton = ({ children, onClick, title, isDanger }: { children: React.ReactNode, onClick: () => void, title?: string, isDanger?: boolean }) => (
  <button
    onClick={onClick}
    title={title}
    className={`
      flex items-center px-3 py-2 rounded-full transition-all
      ${isDanger
        ? 'text-red-400 hover:bg-cp-red hover:text-white'
        : 'text-gray-300 hover:bg-cp-blue hover:text-black'
      }
    `}
  >
    {children}
  </button>
);
