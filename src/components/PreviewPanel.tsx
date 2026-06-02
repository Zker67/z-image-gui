import { Layers, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { ImageToolbar } from './ImageToolbar';
import { GenerationHUD } from './GenerationHUD';
import { useHistoryCarousel } from '../hooks/useHistoryCarousel';
import { SessionImage } from '../lib/types';

interface PreviewPanelProps {
  currentImage: string | null;
  sessionImages: SessionImage[];
  savePath: string;
  blurredImages: Set<string>;
  imageFlash: boolean;
  generationStartTime: number | undefined;
  onSelectImage: (url: string) => void;
  onOpenLightbox: () => void;
  onToggleBlur: (url: string) => void;
  onConfirmDelete: (img: SessionImage) => void;
  onReuseParams: (img: SessionImage) => void;
  onToggleStar: (img: SessionImage) => void;
  onOpenLocation: (img: SessionImage) => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  onImageContextMenu: (e: React.MouseEvent, img: SessionImage) => void;
}

/**
 * Create 页右侧预览面板：主图显示 + 生成耗时 HUD + 交互工具栏 + 状态 HUD + 会话历史缩略图轮播。
 * 滚动逻辑委托 useHistoryCarousel；所有业务操作通过回调上抛 App。
 */
export function PreviewPanel({
  currentImage,
  sessionImages,
  savePath,
  blurredImages,
  imageFlash,
  generationStartTime,
  onSelectImage,
  onOpenLightbox,
  onToggleBlur,
  onConfirmDelete,
  onReuseParams,
  onToggleStar,
  onOpenLocation,
  onShowToast,
  onImageContextMenu,
}: PreviewPanelProps) {
  const { historyScrollRef, canScrollLeft, canScrollRight, checkScroll, scrollHistory } =
    useHistoryCarousel(sessionImages.length, currentImage);

  const activeImage = sessionImages.find(i => i.url === currentImage);

  return (
    <div className="h-full bg-obsidian-glass border border-gray-800 relative group flex flex-col overflow-hidden">
      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-cp-blue pointer-events-none z-40"></div>
      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cp-blue pointer-events-none z-40"></div>
      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cp-blue pointer-events-none z-40"></div>
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-cp-blue pointer-events-none z-40"></div>

      {/* Main Image Display */}
      <div
        className="flex-1 min-h-0 relative flex items-center justify-center p-2 group/preview overflow-hidden"
        data-no-context="true"
        onContextMenu={(e) => {
          if (currentImage && activeImage) onImageContextMenu(e, activeImage);
        }}
      >
        {currentImage ? (
          <>
            <div
              className={`relative max-w-full max-h-full flex items-center justify-center ${!imageFlash ? 'overflow-hidden' : ''}`}
              style={{
                aspectRatio: activeImage?.params ? `${activeImage.params.width}/${activeImage.params.height}` : 'auto'
              }}
            >
              {currentImage !== 'placeholder' && (
                <img
                  key={currentImage} /* Force remount on switch to prevent filter transitions */
                  src={currentImage}
                  alt="Generated"
                  className={`max-w-full max-h-full object-contain
                      ${blurredImages.has(currentImage) ? 'cyber-blur' : ''}
                      ${imageFlash ? 'animate-cyber-entry' : ''}
                      cursor-zoom-in`}
                  onClick={onOpenLightbox}
                />
              )}
              {blurredImages.has(currentImage) && <div className="noise-overlay" />}
            </div>

            {/* Generation Time HUD */}
            {(activeImage?.generationTime || 0) > 0 && (
              <div className="absolute top-4 right-4 z-20 flex items-center gap-2 group/timer pointer-events-none">
                <div className="h-[2px] w-4 bg-cp-blue/50 group-hover/timer:w-8 transition-all"></div>
                <div className="bg-black/60 backdrop-blur-sm border border-cp-blue/30 px-2 py-1 text-[10px] font-mono text-cp-blue tracking-widest shadow-[0_0_10px_rgba(0,240,255,0.1)]">
                  生成耗时: <span className="text-white font-bold ml-1">{(activeImage!.generationTime! / 1000).toFixed(2)}s</span>
                </div>
              </div>
            )}

            {/* Interactive Toolbar (Hide when generating) */}
            {activeImage?.status !== 'generating' && (
              <div className="absolute bottom-6 opacity-0 group-hover/preview:opacity-100 transition-opacity z-20">
                <ImageToolbar
                  imageUrl={currentImage}
                  imagePath={activeImage?.path || null}
                  savePath={savePath}
                  isBlurred={blurredImages.has(currentImage)}
                  isStarred={activeImage?.star}
                  onToggleBlur={() => onToggleBlur(currentImage)}
                  onDelete={() => activeImage && onConfirmDelete(activeImage)}
                  onMaximize={onOpenLightbox}
                  onReuse={() => { if (activeImage) onReuseParams(activeImage); }}
                  onToggleStar={() => { if (activeImage) onToggleStar(activeImage); }}
                  onOpenLocation={() => { if (activeImage) onOpenLocation(activeImage); }}
                  onCopySuccess={() => onShowToast('已复制图片', 'success')}
                  onCopyError={() => onShowToast('复制失败', 'error')}
                />
              </div>
            )}
          </>
        ) : (
          <div className="text-center space-y-4 opacity-50">
            <Layers size={64} className="mx-auto text-gray-700" />
            <div className="font-orbitron tracking-widest text-gray-700">暂无信号输入<br />(NO SIGNAL INPUT)</div>
          </div>
        )}

        {/* Status-based HUD */}
        <GenerationHUD
          isVisible={activeImage?.status === 'generating'}
          startTime={generationStartTime}
          params={activeImage?.params || {}}
          onCopyPrompt={() => {
            navigator.clipboard.writeText(activeImage?.params?.prompt || '');
            onShowToast('已复制正面提示词', 'success');
          }}
          onCopyNegative={() => {
            navigator.clipboard.writeText(activeImage?.params?.negative_prompt || '');
            onShowToast('已复制负面提示词', 'success');
          }}
        />
      </div>

      {/* Session History Gallery (Thumbnail Carousel) - Show only if > 1 image */}
      {sessionImages.length > 1 && (
        <div className="h-24 xl:h-32 2xl:h-40 bg-black/80 border-t border-gray-800 p-2 relative shrink-0 z-20 group/history transition-all duration-300">

          {/* Left Scroll Arrow */}
          <div
            className={`absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black via-black/80 to-transparent z-30 flex items-center justify-center transition-opacity duration-300 ${canScrollLeft ? 'opacity-0 group-hover/history:opacity-100' : 'opacity-0 pointer-events-none'}`}
          >
            <button
              onClick={() => scrollHistory('left')}
              className="p-1 rounded-full bg-black/60 border border-cp-blue/30 text-cp-blue hover:scale-110 hover:bg-cp-blue/20 transition-all"
            >
              <ChevronLeft size={16} />
            </button>
          </div>

          {/* Scroll Container */}
          <div
            ref={historyScrollRef}
            onScroll={checkScroll}
            onWheel={(e) => {
              if (historyScrollRef.current) {
                historyScrollRef.current.scrollLeft += e.deltaY;
              }
            }}
            className="h-full flex gap-2 overflow-x-auto scrollbar-hide scroll-smooth relative"
          >
            {sessionImages.map((img, idx) => (
              <div
                key={idx}
                data-url={img.url}
                onClick={() => onSelectImage(img.url)}
                onContextMenu={(e) => onImageContextMenu(e, img)}
                className={`h-full aspect-square shrink-0 cursor-pointer border-2 transition-all relative overflow-hidden ${currentImage === img.url ? 'border-cp-yellow scale-95' : 'border-gray-700 hover:border-cp-blue'}`}
              >
                {img.status === 'generating' ? (
                  <div className="w-full h-full bg-black flex flex-col items-center justify-center relative overflow-hidden group/placeholder">
                    {/* Scanline Effect - Yellow */}
                    <div className="absolute inset-0 bg-[linear-gradient(transparent_0%,rgba(252,238,10,0.2)_50%,transparent_100%)] w-full h-full animate-[scan_2s_linear_infinite] opacity-50"></div>
                    {/* Grid Background - Yellow */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(252,238,10,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(252,238,10,0.1)_1px,transparent_1px)] bg-[size:20px_20px] opacity-30"></div>

                    <Layers className="text-cp-yellow animate-pulse relative z-10" size={24} />
                    <div className="text-[10px] text-cp-yellow font-mono mt-1 tracking-widest animate-pulse relative z-10">数据解析...</div>
                  </div>
                ) : (
                  <>
                    <img
                      src={img.url}
                      className={`w-full h-full object-cover transition-all ${blurredImages.has(img.url) ? 'cyber-blur-sm' : ''}`}
                    />
                    {blurredImages.has(img.url) && <div className="noise-overlay" />}
                    {img.star && (
                      <div className="absolute top-1 right-1 text-cp-yellow drop-shadow-md z-30">
                        <Star size={12} fill="currentColor" />
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>

          {/* Right Scroll Arrow */}
          <div
            className={`absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-black via-black/80 to-transparent z-30 flex items-center justify-center transition-opacity duration-300 ${canScrollRight ? 'opacity-0 group-hover/history:opacity-100' : 'opacity-0 pointer-events-none'}`}
          >
            <button
              onClick={() => scrollHistory('right')}
              className="p-1 rounded-full bg-black/60 border border-cp-blue/30 text-cp-blue hover:scale-110 hover:bg-cp-blue/20 transition-all"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
