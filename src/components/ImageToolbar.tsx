/**
 * @file ImageToolbar.tsx
 * @description 图片浮动工具栏
 * 
 * 提供图片的快捷操作：放大、模糊、收藏、复制、另存为、打开位置等。
 * 支持紧凑模式 (compact)。
 */

import { Eye, EyeOff, Copy, Download, Trash2, Maximize, Check, Star, RefreshCw, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { save } from '@tauri-apps/plugin-dialog';
import { copyFile, writeFile } from '@tauri-apps/plugin-fs';

interface ImageToolbarProps {
  imageUrl: string;           // 图片预览链接
  imagePath: string | null;   // 本地物理路径
  savePath?: string;          // 保存根目录
  isBlurred: boolean;         // 是否模糊
  isStarred?: boolean;        // 是否收藏
  onToggleBlur: () => void;   // 切换模糊
  onDelete: () => void;       // 删除
  onMaximize: () => void;     // 全屏查看
  onReuse?: () => void;       // 复用参数
  onToggleStar?: () => void;  // 切换收藏
  onOpenLocation?: () => void;// 打开所在文件夹
  onCopySuccess?: () => void; // 复制成功回调
  onCopyError?: () => void;   // 复制失败回调
  compact?: boolean;          // 是否为紧凑模式 (用于卡片上)

  hideMaximize?: boolean;     // 是否隐藏全屏按钮
}

export function ImageToolbar({ imageUrl, imagePath, savePath, isBlurred, isStarred, onToggleBlur, onDelete, onMaximize, onReuse, onToggleStar, onOpenLocation, onCopySuccess, onCopyError, compact, hideMaximize }: ImageToolbarProps) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'success'>('idle');

  const handleCopy = async () => {
    try {
      const { copyImageToClipboard } = await import('../lib/utils');

      let currentSavePath = savePath;
      if (!currentSavePath) {
        const { loadConfig } = await import('../lib/config');
        const config = await loadConfig();
        currentSavePath = config.savePath;
      }

      const targetPath = imagePath || '';
      const success = await copyImageToClipboard(targetPath, currentSavePath, imageUrl);

      if (success) {
        setCopyStatus('success');
        setTimeout(() => setCopyStatus('idle'), 2000);
        if (onCopySuccess) onCopySuccess();
      } else {
        if (onCopyError) onCopyError();
      }
      // If failed, utils.ts has already alerted the user.
    } catch (e) {
      console.error("Copy failed", e);
      if (onCopyError) onCopyError();
    }
  };

  const handleSaveAs = async () => {
    try {
      const suggestedName = `z-image-${Date.now()}.png`;
      const filePath = await save({
        defaultPath: suggestedName,
        filters: [{
          name: 'Image',
          extensions: ['png', 'jpg']
        }]
      });

      if (!filePath) return;

      if (imagePath) {
        await copyFile(imagePath, filePath);
      } else {
        const response = await fetch(imageUrl);
        const buffer = await response.arrayBuffer();
        await writeFile(filePath, new Uint8Array(buffer));
      }
      alert("保存成功 (Saved)");
    } catch (e) {
      console.error("Save failed", e);
      alert("保存失败 (Save Failed)");
    }
  };

  return (
    <div className={`flex items-center gap-1.5 bg-black/80 backdrop-blur p-1.5 rounded-lg border border-gray-700 shadow-xl z-30 ${compact ? 'flex-row' : ''}`}>
      {!compact && !hideMaximize && (
        <Button onClick={onMaximize} title="全屏预览">
          <Maximize size={16} />
        </Button>
      )}

      {!compact && !hideMaximize && <Divider />}

      <Button onClick={onToggleBlur} active={isBlurred} title={isBlurred ? "取消模糊" : "模糊图片"}>
        {isBlurred ? <EyeOff size={16} className="text-cp-red" /> : <Eye size={16} />}
      </Button>

      {/* Reuse Params */}
      {onReuse && (
        <Button onClick={onReuse} title="复用参数">
          <RefreshCw size={16} />
        </Button>
      )}

      {/* Star / Favorite */}
      {onToggleStar && (
        <Button onClick={onToggleStar} active={isStarred} title={isStarred ? "取消收藏" : "收藏图片"}>
          <Star size={16} className={isStarred ? "fill-cp-yellow text-cp-yellow" : ""} />
        </Button>
      )}

      <Button onClick={handleCopy} title="复制图片">
        {copyStatus === 'success' ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
      </Button>

      {!compact && (
        <Button onClick={handleSaveAs} title="另存为">
          <Download size={16} />
        </Button>
      )}

      {onOpenLocation && (
        <Button onClick={onOpenLocation} title="打开所在文件夹">
          <FolderOpen size={16} />
        </Button>
      )}

      <Divider />

      <Button onClick={onDelete} className="hover:text-cp-red hover:bg-cp-red/10" title="删除">
        <Trash2 size={16} />
      </Button>
    </div>
  );
}

const Button = ({ children, onClick, active, className = "", title }: any) => (
  <button
    onClick={onClick}
    title={title}
    className={`p-2 rounded-full text-gray-300 transition-all hover:bg-white/10 hover:text-white hover:scale-110 active:scale-95 ${active ? 'bg-white/10 text-white' : ''} ${className}`}
  >
    {children}
  </button>
);

const Divider = () => <div className="w-px h-6 bg-gray-700 mx-1"></div>;
