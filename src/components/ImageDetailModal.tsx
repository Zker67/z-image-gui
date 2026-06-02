
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Trash2, Copy, RefreshCw, FolderOpen, MousePointer2, ZoomIn, Move, ChevronLeft, ChevronRight, Database, HardDrive } from 'lucide-react';
import { GeneratedImageRecord } from '../lib/config';
import { ImageToolbar } from './ImageToolbar';

interface ImageDetailModalProps {
  image: GeneratedImageRecord;
  imageUrl: string;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  isPrevAvailable: boolean;
  isNextAvailable: boolean;
  onToggleStar: (img: GeneratedImageRecord) => void;
  onReuseParams: (img: GeneratedImageRecord) => void;
  onOpenFolder: (img: GeneratedImageRecord) => void;
  onDelete: (img: GeneratedImageRecord) => void;
  onToggleBlur: (id: string) => void;
  isBlurred: boolean;
  onContextMenu: (e: React.MouseEvent, img: GeneratedImageRecord) => void;
  savePath: string;
  isMenuOpen?: boolean;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function ImageDetailModal({
  image,
  imageUrl,
  onClose,
  onPrev,
  onNext,
  isPrevAvailable,
  isNextAvailable,
  onToggleStar,
  onReuseParams,
  onOpenFolder,
  onDelete,
  onToggleBlur,
  isBlurred,
  onContextMenu,
  savePath,
  isMenuOpen,
  onShowToast
}: ImageDetailModalProps) {
  // --- Local State for UI Interaction ---
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [copyFeedback, setCopyFeedback] = useState<'prompt' | 'negative' | null>(null);

  // Reset transform when image changes
  useEffect(() => {
    setTransform({ scale: 1, x: 0, y: 0 });
  }, [image.id]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If menu is open, do NOT close modal on ESC (menu will handle it)
      if (e.key === 'Escape') {
        if (!isMenuOpen) onClose();
      }
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext, isMenuOpen]);

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-2 animate-in fade-in duration-200" onClick={onClose}>
      <div
        className="w-[90vw] h-[92vh] relative group/modal bg-cp-blue/30 p-[1px]"
        onClick={e => e.stopPropagation()}
        style={{
          clipPath: 'polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px)',
        }}
      >
        {/* Border Glow & Decorations */}
        <div className="absolute top-0 left-0 w-32 h-32 border-l-2 border-t-2 border-cp-blue/80 rounded-tl-sm z-50 pointer-events-none"></div>
        <div className="absolute bottom-0 right-0 w-32 h-32 border-r-2 border-b-2 border-cp-yellow/80 rounded-br-sm z-50 pointer-events-none"></div>

        {/* Decorative Lines */}

        <div className="absolute bottom-4 left-12 w-48 h-1 bg-drawing-purple/20 z-50"></div>

        {/* Inner Content Wrapper for 1px Border Effect */}
        <div
          className="relative w-full h-full flex flex-col lg:flex-row bg-[#0a0a0f] overflow-hidden"
          style={{ clipPath: 'polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px)' }}
        >

          {/* Left: Image Canvas */}
          <div
            className="flex-1 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] bg-black/80 relative group flex items-center justify-center overflow-hidden select-none border-r border-gray-800/50"
            onWheel={(e) => {
              if (e.ctrlKey) {
                // Zoom Logic
                e.preventDefault();
                const delta = e.deltaY > 0 ? 0.9 : 1.1;
                setTransform(prev => ({
                  ...prev,
                  scale: Math.min(Math.max(prev.scale * delta, 0.5), 5)
                }));
              } else {
                // Navigation Logic (Scroll Wheel)
                if (e.deltaY > 0) onNext();
                else onPrev();
              }
            }}
            onMouseDown={(e) => {
              if (e.button === 0) { // Left click only
                e.preventDefault();
                setIsDragging(true);
                setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
              }
            }}
            onMouseMove={(e) => {
              if (isDragging) {
                e.preventDefault();
                setTransform(prev => ({
                  ...prev,
                  x: e.clientX - dragStart.x,
                  y: e.clientY - dragStart.y
                }));
              }
            }}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
          >
            {/* Operation Hint - Top Left - Styled */}
            <div className="absolute top-6 left-6 z-20 flex flex-col gap-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-[-10px] group-hover:translate-x-0">
              {/* Hints Items */}
              <div className="flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 border-l-2 border-cp-blue">
                <MousePointer2 size={12} className="text-cp-blue" />
                <span className="text-[10px] text-gray-300 font-mono tracking-wider">拖拽移动</span>
              </div>
              <div className="flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 border-l-2 border-cp-blue">
                <ZoomIn size={12} className="text-cp-blue" />
                <span className="text-[10px] text-gray-300 font-mono tracking-wider">CTRL+滚轮缩放</span>
              </div>
              <div className="flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1.5 border-l-2 border-cp-blue">
                <Move size={12} className="text-cp-blue" />
                <span className="text-[10px] text-gray-300 font-mono tracking-wider">滚轮切换图片</span>
              </div>
            </div>

            {/* Navigation Zones with Tech Overlay */}
            {/* Prev Zone */}
            <div
              className={`absolute left-0 top-0 bottom-0 w-24 z-10 flex items-center justify-start pl-4 transition-all duration-300 ${isPrevAvailable ? 'hover:bg-gradient-to-r hover:from-cp-blue/10 hover:to-transparent cursor-pointer group/nav' : 'cursor-default'}`}
              onClick={(e) => { e.stopPropagation(); onPrev(); }}
            >
              {isPrevAvailable && (
                <div className="p-4 rounded-full bg-black/40 border border-cp-blue/30 text-cp-blue opacity-0 group-hover/nav:opacity-100 group-hover/nav:scale-110 transition-all backdrop-blur-md shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                  <ChevronLeft size={24} />
                </div>
              )}
            </div>

            {/* Next Zone */}
            <div
              className={`absolute right-0 top-0 bottom-0 w-24 z-10 flex items-center justify-end pr-4 transition-all duration-300 ${isNextAvailable ? 'hover:bg-gradient-to-l hover:from-cp-blue/10 hover:to-transparent cursor-pointer group/nav' : 'cursor-default'}`}
              onClick={(e) => { e.stopPropagation(); onNext(); }}
            >
              {isNextAvailable && (
                <div className="p-4 rounded-full bg-black/40 border border-cp-blue/30 text-cp-blue opacity-0 group-hover/nav:opacity-100 group-hover/nav:scale-110 transition-all backdrop-blur-md shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                  <ChevronRight size={24} />
                </div>
              )}
            </div>


            <div style={{
              transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
              transition: isDragging ? 'none' : 'transform 0.1s ease-out',
              maskImage: `url("${imageUrl || image.path}")`,
              WebkitMaskImage: `url("${imageUrl || image.path}")`,
              maskSize: 'contain',
              WebkitMaskSize: 'contain',
              maskPosition: 'center',
              WebkitMaskPosition: 'center',
              maskRepeat: 'no-repeat',
              WebkitMaskRepeat: 'no-repeat'
            }} className="relative w-full h-full flex items-center justify-center">
              <img
                src={imageUrl || image.path}
                alt={image.params?.prompt || 'Detail'}
                className={`max-w-full max-h-full object-contain transition-all duration-500 ${isBlurred ? 'cyber-blur' : ''}`}
                onContextMenu={(e) => onContextMenu(e, {
                  ...image,
                  url: imageUrl,
                  _onToggleStar: () => onToggleStar(image)
                } as any)}
              />
              {isBlurred && <div className="noise-overlay" />}
            </div>

            {/* Hover Actions in Detail View - Normal Size */}
            <div
              className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 z-30 translate-y-4 group-hover:translate-y-0"
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <ImageToolbar
                imageUrl={imageUrl}
                imagePath={image.path ? image.path : null}
                isBlurred={isBlurred}
                isStarred={image.star}
                onToggleBlur={() => onToggleBlur(image.id)}
                onDelete={() => onDelete(image)}
                onMaximize={() => { }}
                onReuse={() => onReuseParams(image)}
                onToggleStar={() => onToggleStar(image)}
                onOpenLocation={() => onOpenFolder(image)}
                compact={false}
                hideMaximize
                onCopySuccess={() => onShowToast("已复制图片", "success")}
                onCopyError={() => onShowToast("复制失败", "error")}
                savePath={savePath}
              />
            </div>
          </div>

          {/* Right: Info Panel - Tech UI */}
          <div className="w-full lg:w-[420px] flex flex-col bg-gradient-to-b from-[#13151a] to-black relative after:content-[''] after:absolute after:inset-0 after:bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] after:opacity-[0.03] after:pointer-events-none border-l border-gray-800/50">

            {/* Header - Minimal & Elegant */}
            <div className="pt-6 px-6 pb-2 flex justify-between items-center z-10 relative shrink-0">
              <div className="relative pl-1 group/title select-none">
                <div className="text-[10px] text-cp-blue font-mono mb-1 tracking-[0.3em] font-medium opacity-40 group-hover/title:opacity-100 transition-opacity duration-700">SYSTEM_DUMP</div>
                <div className="font-orbitron font-bold text-xl tracking-widest text-white flex items-center gap-3 drop-shadow-[0_0_15px_rgba(0,240,255,0.1)] group-hover/title:drop-shadow-[0_0_25px_rgba(0,240,255,0.4)] transition-all duration-500">
                  <Database size={18} className="text-cp-blue opacity-80" />
                  图片元数据
                </div>
              </div>

              {/* Ultra-Elegant Close Button - Hugging Top Right */}
              <button
                onClick={onClose}
                className="absolute top-0 right-0 p-4 group/close"
              >
                <div className="relative flex items-center gap-3 z-10">
                  <span className="text-[10px] font-orbitron tracking-[0.2em] text-gray-600 group-hover/close:text-red-400 opacity-0 group-hover/close:opacity-100 transition-all duration-300 translate-x-4 group-hover/close:translate-x-0">
                    CLOSE
                  </span>
                  <div className="relative w-8 h-8 flex items-center justify-center border border-transparent group-hover/close:border-red-500/30 transition-colors duration-300 rounded-sm">
                    <X size={18} className="text-gray-500 group-hover/close:text-red-500 group-hover/close:rotate-90 transition-all duration-500" />
                    {/* Corner Accents */}
                    <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t border-r border-red-500 opacity-0 group-hover/close:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l border-red-500 opacity-0 group-hover/close:opacity-100 transition-opacity duration-300"></div>
                  </div>
                </div>
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar font-mono text-sm relative z-10">

              {/* Main Actions - Sleek & Modern */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => onReuseParams(image)}
                  className="group relative flex items-center justify-center gap-2 bg-white/5 border border-cp-yellow/20 text-cp-yellow hover:bg-white/10 hover:border-cp-yellow/50 transition-all duration-300 py-3 text-xs tracking-wider rounded-sm backdrop-blur-sm"
                >
                  <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500 opacity-80" />
                  <span className="font-medium opacity-90 group-hover:opacity-100">复用参数</span>
                  <div className="absolute bottom-0 left-0 h-[1px] w-0 bg-cp-yellow group-hover:w-full transition-all duration-500"></div>
                </button>
                <button
                  onClick={() => onOpenFolder(image)}
                  className="group relative flex items-center justify-center gap-2 bg-white/5 border border-cp-blue/20 text-cp-blue hover:bg-white/10 hover:border-cp-blue/50 transition-all duration-300 py-3 text-xs tracking-wider rounded-sm backdrop-blur-sm"
                >
                  <FolderOpen size={14} className="opacity-80" />
                  <span className="font-medium opacity-90 group-hover:opacity-100">打开目录</span>
                  <div className="absolute bottom-0 right-0 h-[1px] w-0 bg-cp-blue group-hover:w-full transition-all duration-500"></div>
                </button>
              </div>

              {/* Grid Stats - Clean Data Block */}
              <div className="relative p-5 border border-gray-800/40 bg-white/[0.02] rounded-sm">
                <div className="text-[10px] text-cp-blue tracking-[0.2em] mb-4 uppercase flex items-center gap-2 font-medium opacity-60">
                  <Database size={12} /> 生成参数快照
                </div>
                <div className="grid grid-cols-2 gap-y-6 gap-x-4 text-xs">
                  <div className="flex flex-col border-l border-gray-800 pl-4 hover:border-cp-blue/50 transition-colors duration-300">
                    <div className="text-gray-500 text-[10px] uppercase mb-1">分辨率</div>
                    <div className="text-gray-200 font-medium text-sm font-orbitron tracking-wide opacity-90">{image.params.width} x {image.params.height}</div>
                  </div>
                  <div className="flex flex-col border-l border-gray-800 pl-4 hover:border-cp-blue/50 transition-colors duration-300">
                    <div className="text-gray-500 text-[10px] uppercase mb-1">迭代步数</div>
                    <div className="text-gray-200 font-medium text-sm font-orbitron tracking-wide opacity-90">{image.params.steps || image.params.num_inference_steps || 9}</div>
                  </div>
                  <div className="flex flex-col border-l border-gray-800 pl-4 overflow-hidden hover:border-cp-blue/50 transition-colors duration-300">
                    <div className="text-gray-500 text-[10px] uppercase mb-1">随机种子</div>
                    <div className="text-gray-200 font-medium text-sm font-mono truncate tracking-wide opacity-90">{image.params.seed || '随机'}</div>
                  </div>
                  <div className="flex flex-col border-l border-gray-800 pl-4 hover:border-cp-blue/50 transition-colors duration-300">
                    <div className="text-gray-500 text-[10px] uppercase mb-1">创建时间</div>
                    <div className="text-gray-300 text-[10px] mt-0.5 opacity-80">{new Date(image.createdAt).toLocaleDateString()}</div>
                    <div className="text-gray-600 text-[10px]">{new Date(image.createdAt).toLocaleTimeString()}</div>
                  </div>
                </div>
              </div>

              {/* Prompt - Clean & Minimal */}
              <div className="space-y-2 group">
                <div className="flex justify-between items-center px-1">
                  <label className="text-xs text-cp-blue font-bold tracking-widest flex items-center gap-2 uppercase opacity-80 group-hover:opacity-100 transition-opacity">
                    <span className="w-1.5 h-1.5 bg-cp-blue rounded-full shadow-[0_0_5px_rgba(0,240,255,0.5)]"></span>
                    正面提示 / PROMPT
                  </label>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(image.params.prompt);
                      setCopyFeedback('prompt');
                      setTimeout(() => setCopyFeedback(null), 2000);
                    }}
                    className="text-gray-500 hover:text-white transition-colors flex items-center gap-1 bg-white/5 hover:bg-white/10 px-2 py-1 rounded-sm text-[10px]"
                    title="复制提示词"
                  >
                    {copyFeedback === 'prompt' ? <span className="text-green-500 font-bold">SUCCESS</span> : <Copy size={12} />}
                  </button>
                </div>
                <div className="relative border border-cp-blue/20 bg-[#08080a] rounded-sm overflow-hidden group-hover:border-cp-blue/60 transition-all duration-300 group-hover:shadow-[0_0_15px_rgba(0,240,255,0.1)]">
                  <div className="relative p-3 text-xs leading-relaxed max-h-48 overflow-y-auto select-text font-mono text-cp-blue/70 group-hover:text-cp-blue group-hover:text-shadow-neon-blue transition-all duration-300 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
                    {image.params.prompt}
                  </div>
                </div>
              </div>

              {/* Negative Prompt - Clean & Minimal */}
              {image.params.negative_prompt && (
                <div className="space-y-2 group">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-xs text-red-500 font-bold tracking-widest flex items-center gap-2 uppercase opacity-80 group-hover:opacity-100 transition-opacity">
                      <span className="w-1.5 h-1.5 bg-red-500 rounded-full shadow-[0_0_5px_rgba(255,0,0,0.5)]"></span>
                      负面提示 / NEGATIVE
                    </label>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(image.params.negative_prompt!);
                        setCopyFeedback('negative');
                        setTimeout(() => setCopyFeedback(null), 2000);
                      }}
                      className="text-gray-500 hover:text-white transition-colors flex items-center gap-1 bg-white/5 hover:bg-white/10 px-2 py-1 rounded-sm text-[10px]"
                    >
                      {copyFeedback === 'negative' ? <span className="text-green-500 font-bold">SUCCESS</span> : <Copy size={12} />}
                    </button>
                  </div>
                  <div className="relative border border-red-500/20 bg-[#08080a] rounded-sm overflow-hidden group-hover:border-red-500/60 transition-all duration-300 group-hover:shadow-[0_0_15px_rgba(255,0,0,0.1)]">
                    <div className="relative p-3 text-xs leading-relaxed max-h-24 overflow-y-auto select-text font-mono text-red-500/70 group-hover:text-red-500 group-hover:text-shadow-neon-red transition-all duration-300 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
                      {image.params.negative_prompt}
                    </div>
                  </div>
                </div>
              )}

              {/* Path - Footer Tech Style */}
              <div className="pt-6 mt-4 border-t border-gray-800/30">
                <div className="text-gray-600 text-[10px] mb-2 uppercase tracking-widest flex items-center gap-2">
                  <HardDrive size={10} /> 存储路径
                </div>
                <div className="flex items-center gap-2 bg-black/60 p-3 border border-gray-700 group hover:border-cp-blue/50 transition-colors">
                  <code className="text-[10px] text-gray-500 break-all font-mono select-all group-hover:text-cp-blue transition-colors">
                    {image.path}
                  </code>
                </div>
              </div>

            </div>

            {/* Footer Actions - Dark Red to Bright Red Special Effect */}
            <div className="p-1 z-10 bg-black/20 backdrop-blur-sm">
              <button
                onClick={() => onDelete(image)}
                className="relative w-full group flex items-center justify-center gap-3 py-5 overflow-hidden transition-all duration-500 border border-transparent hover:border-red-600/50"
              >
                {/* Background: Dark idle, Bright hover */}
                <div className="absolute inset-0 bg-red-950/10 group-hover:bg-red-600/10 transition-colors duration-500"></div>

                {/* Scanline Effect on Hover */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(255,0,0,0.1)_3px)] animate-scanline"></div>
                </div>

                {/* Central Glow on Hover */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1/2 h-full bg-red-500/20 blur-[20px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-full"></div>

                <Trash2 size={14} className="relative z-10 text-red-900 group-hover:text-red-500 group-hover:scale-125 transition-all duration-500 group-hover:drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]" />
                <span className="relative z-10 font-bold font-orbitron tracking-[0.3em] text-[10px] uppercase text-red-900/70 group-hover:text-red-500 transition-all duration-500 group-hover:tracking-[0.5em] group-hover:text-shadow-neon-red">
                  彻底删除图片
                </span>

                {/* Top/Bottom Lines */}
                <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-red-900/30 to-transparent group-hover:via-red-500/80 transition-all duration-500"></div>
                <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-red-900/30 to-transparent group-hover:via-red-500/80 transition-all duration-500"></div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div >
  );

  return createPortal(modalContent, document.body);
}
