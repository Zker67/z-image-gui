import { Trash2, AlertTriangle, Star, FolderOpen, RefreshCw, Eye, EyeOff, Copy, Check } from 'lucide-react';
import { GeneratedImageRecord } from '../lib/config';
import { HoloCard } from './HoloCard';
import { GalleryLayoutMode } from '../hooks/useGalleryFilters';

interface GalleryItemProps {
  img: GeneratedImageRecord;
  url: string | undefined;          // blobUrls[img.id]
  isLoaded: boolean;                // img.id in blobUrls
  isEager: boolean;
  layoutMode: GalleryLayoutMode;
  isActiveSelected: boolean;        // selectedImage?.id === img.id (详情视图选中)
  isMultiSelected: boolean;         // selectedImageIds.has(img.id)
  isSelectionMode: boolean;
  isBlurred: boolean;
  isCopied: boolean;                // copiedId === img.id
  onSelectionClick: (img: GeneratedImageRecord, e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent, img: GeneratedImageRecord, url: string | undefined) => void;
  onToggleSelection: (id: string, e?: React.MouseEvent) => void;
  onToggleStar: (img: GeneratedImageRecord) => void;
  onReuse: (img: GeneratedImageRecord) => void;
  onCopyImage: (img: GeneratedImageRecord) => void;
  onOpenFolder: (img: GeneratedImageRecord) => void;
  onRequestDelete: (img: GeneratedImageRecord) => void;
  onRemoveRecord: (img: GeneratedImageRecord) => void;
  onToggleBlur: (id: string) => void;
}

/**
 * 图库瀑布流中的单张图片卡片。
 * 含：多选复选框、选中描边、赛博角标、加载/丢失占位、收藏角标、悬浮操作栏。
 */
export function GalleryItem({
  img, url, isLoaded, isEager, layoutMode,
  isActiveSelected, isMultiSelected, isSelectionMode, isBlurred, isCopied,
  onSelectionClick, onContextMenu, onToggleSelection,
  onToggleStar, onReuse, onCopyImage, onOpenFolder, onRequestDelete, onRemoveRecord, onToggleBlur,
}: GalleryItemProps) {
  const isLoading = !isLoaded;
  const isMissing = !isLoading && !url;

  return (
    <div
      className={`break-inside-avoid relative group ${layoutMode === 'vertical' ? 'mb-4' : ''}`}
    >
      <HoloCard
        className={`
          preserve-3d relative transition-all duration-300 group !overflow-visible
          ${
          isActiveSelected
            ? 'bg-cp-yellow/5' // Border handled by overlay below
            : isMultiSelected
              ? 'border-2 border-cp-yellow/60 bg-cp-yellow/5 hover:border-cp-yellow hover:shadow-[0_0_15px_rgba(252,238,10,0.4)]'
              : isMissing
                ? 'border-2 border-cp-red/60 bg-cp-red/5 hover:border-cp-red hover:shadow-[0_0_15px_rgba(255,0,0,0.5)]'
                : isBlurred
                  ? 'border-2 border-gray-500/60 bg-black/40 hover:border-white hover:shadow-[0_0_15px_rgba(255,255,255,0.3)]'
                  : 'border-2 border-cp-blue/60 bg-black/20 hover:border-cp-blue hover:shadow-[0_0_15px_rgba(0,240,255,0.4)]' // Thick, sharp glow
          }
          backdrop-blur-sm
          ${!isBlurred ? 'crt-texture' : ''}
        `}
        onClick={(e) => !isMissing && onSelectionClick(img, e)}
        onContextMenu={(e) => onContextMenu(e, img, url)}
      >
        {/* --- CHECKBOX (MULTI-SELECT) --- */}
        <div
          className={`absolute top-2 left-2 z-[70] transition-opacity duration-200
              ${(isSelectionMode || isMultiSelected) ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
           `}
          onClick={(e) => onToggleSelection(img.id, e)}
        >
          <div className={`
              w-5 h-5 border-2 rounded-sm flex items-center justify-center transition-all bg-black/60 backdrop-blur
              ${isMultiSelected
              ? 'border-cp-yellow bg-cp-yellow/20 text-cp-yellow shadow-[0_0_10px_rgba(252,238,10,0.5)]'
              : 'border-cp-blue/50 hover:border-cp-blue hover:bg-cp-blue/20 text-transparent'
            }
           `}>
            {isMultiSelected && <Check size={14} strokeWidth={4} />}
          </div>
        </div>
        {/* SELECTION OVERLAY (OUTER BORDER) - Covers the edge perfectly */}
        {isActiveSelected && (
          <div className="absolute inset-0 border-2 border-cp-yellow shadow-[0_0_15px_rgba(252,238,10,0.6),inset_0_0_10px_rgba(252,238,10,0.2)] pointer-events-none z-20"></div>
        )}

        {/* Cyberpunk Corner Accents - 3D Pop & Lock-on Animation */}
        {/* Top Left */}
        <div className="absolute -top-[2px] -left-[2px] w-4 h-4 z-[60] pointer-events-none" style={{ transform: 'translateZ(1px)' }}>
          <div className="w-full h-full border-l-[3px] border-t-[3px] border-cp-yellow opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out -translate-x-1 -translate-y-1 group-hover:translate-x-0 group-hover:translate-y-0"></div>
        </div>
        {/* Top Right */}
        <div className="absolute -top-[2px] -right-[2px] w-4 h-4 z-[60] pointer-events-none" style={{ transform: 'translateZ(1px)' }}>
          <div className="w-full h-full border-r-[3px] border-t-[3px] border-cp-yellow opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out translate-x-1 -translate-y-1 group-hover:translate-x-0 group-hover:translate-y-0"></div>
        </div>
        {/* Bottom Left */}
        <div className="absolute -bottom-[2px] -left-[2px] w-4 h-4 z-[60] pointer-events-none" style={{ transform: 'translateZ(1px)' }}>
          <div className="w-full h-full border-l-[3px] border-b-[3px] border-cp-yellow opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out -translate-x-1 translate-y-1 group-hover:translate-x-0 group-hover:translate-y-0"></div>
        </div>
        {/* Bottom Right */}
        <div className="absolute -bottom-[2px] -right-[2px] w-4 h-4 z-[60] pointer-events-none" style={{ transform: 'translateZ(1px)' }}>
          <div className="w-full h-full border-r-[3px] border-b-[3px] border-cp-yellow opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out translate-x-1 translate-y-1 group-hover:translate-x-0 group-hover:translate-y-0"></div>
        </div>

        {/* INNER CLIPPER: Contains Image and Scanline. Clips them to the card bounds. */}
        <div className="relative w-full h-full overflow-hidden">

          {/* Independent Holographic Scanner (Only on active, clear images) */}
          {!isMissing && !isBlurred && (
            <div className="holo-scanner"></div>
          )}

          {url ? (
            <>
              <img
                src={url}
                alt=""
                className={`w-full h-auto object-cover block transition-all duration-700 ${isBlurred ? 'cyber-blur' : ''}`}
                loading={isEager ? "eager" : "lazy"}
                style={{
                  aspectRatio: img.params?.width && img.params?.height ? `${img.params.width}/${img.params.height}` : 'auto'
                }}
              />
              {/* Noise Overlay for Cyber Blur */}
              {isBlurred && <div className="noise-overlay" />}
            </>
          ) : (
            <div
              className={`w-full flex flex-col items-center justify-center text-xs p-4 text-center ${isMissing ? 'text-cp-red' : 'text-gray-700 animate-pulse bg-black/50'}`}
              style={{
                aspectRatio: img.params?.width && img.params?.height ? `${img.params.width}/${img.params.height}` : '2/3',
                minHeight: '128px' // Fallback min height
              }}
            >
              {isMissing ? (
                <>
                  <div className="mb-2 opacity-50 relative">
                    <AlertTriangle size={24} />
                    <div className="absolute inset-0 animate-ping opacity-20"></div>
                  </div>
                  <div className="font-bold tracking-widest">信号丢失</div>
                  <div className="text-[10px] opacity-60 mt-1 font-mono">文件未找到</div>
                </>
              ) : (
                '加载中...'
              )}
            </div>
          )}
        </div>

        {/* Persistent Star */}
        {img.star && (
          <div className="absolute top-2 right-2 text-cp-yellow z-10 drop-shadow-md">
            <Star size={14} fill="currentColor" />
          </div>
        )}

        {/* Hover Overlay - Compact Bottom Right */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none">
          <div
            className="absolute bottom-2 right-2 left-2 flex flex-wrap justify-end gap-1 pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
          >
            {isMissing ? (
              <button
                onClick={() => onRemoveRecord(img)}
                className="p-1.5 rounded bg-red-950/80 text-red-200 border border-red-800/50 hover:bg-cp-red hover:text-black hover:border-cp-red backdrop-blur-sm transition-all shadow-[0_0_10px_rgba(255,0,0,0.2)]"
                title="清除此记录 (CLEAR INFO)"
              >
                <Trash2 size={14} />
              </button>
            ) : (
              <>
                <button
                  onClick={() => onToggleBlur(img.id)}
                  className="p-1.5 rounded bg-black/60 text-gray-300 hover:bg-cp-blue hover:text-black backdrop-blur-sm transition-all"
                  title={isBlurred ? "取消模糊" : "模糊图片"}
                >
                  {isBlurred ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>

                <button
                  onClick={() => onReuse(img)}
                  className="p-1.5 rounded bg-black/60 text-gray-300 hover:bg-cp-yellow hover:text-black backdrop-blur-sm transition-all"
                  title="复用参数"
                >
                  <RefreshCw size={14} />
                </button>

                <button
                  onClick={() => onToggleStar(img)}
                  className={`p-1.5 rounded bg-black/60 hover:bg-white hover:text-black backdrop-blur-sm transition-all ${img.star ? 'text-cp-yellow' : 'text-gray-300'}`}
                  title={img.star ? "取消收藏" : "收藏"}
                >
                  <Star size={14} className={img.star ? "fill-current" : ""} />
                </button>

                <button
                  onClick={() => onCopyImage(img)}
                  className="p-1.5 rounded bg-black/60 text-gray-300 hover:bg-white hover:text-black backdrop-blur-sm transition-all"
                  title="复制图片"
                >
                  {isCopied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                </button>

                <button
                  onClick={() => onOpenFolder(img)}
                  className="p-1.5 rounded bg-black/60 text-gray-300 hover:bg-white hover:text-black backdrop-blur-sm transition-all"
                  title="打开位置"
                >
                  <FolderOpen size={14} />
                </button>

                <button
                  onClick={() => onRequestDelete(img)}
                  className="p-1.5 rounded bg-black/60 text-gray-300 hover:bg-cp-red hover:text-white backdrop-blur-sm transition-all"
                  title="删除"
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        </div>
      </HoloCard>
    </div>
  );
}
