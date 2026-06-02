import { useState, useRef, useEffect } from 'react';
import { X, ZoomIn, Grip, ChevronLeft, ChevronRight } from 'lucide-react';

interface LightboxProps {
  isOpen: boolean;
  imageUrl: string | null;
  onClose: () => void;
  onContextMenu?: (e: React.MouseEvent) => void;
  // Navigation Props
  onNavigate?: (direction: 'next' | 'prev') => void;
  enableNavigation?: boolean;
  currentIndex?: number;
  totalImages?: number;
}

export function Lightbox({
  isOpen,
  imageUrl,
  onClose,
  onContextMenu,
  onNavigate,
  enableNavigation = false,
  currentIndex = 0,
  totalImages = 0
}: LightboxProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const imgRef = useRef<HTMLImageElement>(null);
  const wheelTimeout = useRef<number | null>(null);

  // Reset state when opening or changing images
  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  }, [isOpen, imageUrl]); // Reset on imageUrl change too

  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') onClose();

      if (enableNavigation && onNavigate) {
        if (e.key === 'ArrowLeft') onNavigate('prev');
        if (e.key === 'ArrowRight') onNavigate('next');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, imageUrl, onClose, enableNavigation, onNavigate]);

  if (!isOpen || !imageUrl) return null;

  const handleWheel = (e: React.WheelEvent) => {
    e.stopPropagation();

    // Logic: 
    // If Ctrl key pressed OR not enabling navigation -> ZOOM
    // If enabling navigation AND no Ctrl key -> NAVIGATE

    if (e.ctrlKey || !enableNavigation) {
      const delta = e.deltaY * -0.001;
      const newScale = Math.min(Math.max(0.5, scale + delta), 5);
      setScale(newScale);
    } else if (onNavigate) {
      // Debounce wheel navigation
      if (wheelTimeout.current) return;

      if (e.deltaY > 0) onNavigate('next');
      if (e.deltaY < 0) onNavigate('prev');

      wheelTimeout.current = window.setTimeout(() => {
        wheelTimeout.current = null;
      }, 200); // 200ms delay between switches
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    setPosition({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/95 backdrop-blur-sm flex items-center justify-center overflow-hidden animate-in fade-in duration-300"
      onClick={onClose}
      onWheel={handleWheel}
    >
      {/* Controls Overlay */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-[10002] pointer-events-none mt-8 md:mt-0">
        <div className="flex flex-col gap-2 pointer-events-auto">
          {/* Counter Badge */}
          {enableNavigation && (
            <div className="bg-cp-blue/10 border border-cp-blue/30 text-cp-blue px-3 py-1 font-orbitron font-bold text-lg backdrop-blur rounded shadow-[0_0_15px_rgba(0,240,255,0.2)] w-fit">
              {currentIndex + 1} <span className="text-gray-500 mx-1">/</span> {totalImages}
            </div>
          )}

          <div className="bg-black/50 p-2 rounded border border-gray-800 backdrop-blur">
            <div className="text-xs font-mono text-cp-blue flex items-center gap-2">
              <ZoomIn size={14} />
              <span>{enableNavigation ? 'CTRL+滚轮缩放' : '滚轮缩放'} : {Math.round(scale * 100)}%</span>
            </div>
            {enableNavigation && (
              <div className="text-xs font-mono text-gray-400 flex items-center gap-2 mt-1">
                <ChevronRight size={14} />
                <span>滚轮/方向键切换</span>
              </div>
            )}
            <div className="text-xs font-mono text-gray-500 flex items-center gap-2 mt-1">
              <Grip size={14} />
              <span>拖拽移动</span>
            </div>
          </div>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          className="pointer-events-auto bg-cp-red/20 border border-cp-red text-cp-red hover:bg-cp-red hover:text-black p-3 rounded-full transition-all duration-300 group shadow-[0_0_20px_rgba(255,0,60,0.3)]"
        >
          <X size={32} className="group-hover:rotate-90 transition-transform" />
        </button>
      </div>

      {/* Navigation Arrows (Hover Zones) */}
      {enableNavigation && onNavigate && (
        <>
          {/* Left Zone */}
          <div
            className="absolute left-0 top-0 bottom-0 w-32 z-[10001] flex items-center justify-start pl-8 opacity-0 hover:opacity-100 transition-opacity duration-300 group/nav cursor-pointer"
            onClick={(e) => { e.stopPropagation(); onNavigate('prev'); }}
          >
            <div className="p-4 rounded-full bg-black/50 border border-cp-blue/50 text-cp-blue shadow-[0_0_20px_rgba(0,240,255,0.3)] group-active/nav:scale-90 transition-transform">
              <ChevronLeft size={48} />
            </div>
          </div>

          {/* Right Zone */}
          <div
            className="absolute right-0 top-0 bottom-0 w-32 z-[10001] flex items-center justify-end pr-8 opacity-0 hover:opacity-100 transition-opacity duration-300 group/nav cursor-pointer"
            onClick={(e) => { e.stopPropagation(); onNavigate('next'); }}
          >
            <div className="p-4 rounded-full bg-black/50 border border-cp-blue/50 text-cp-blue shadow-[0_0_20px_rgba(0,240,255,0.3)] group-active/nav:scale-90 transition-transform">
              <ChevronRight size={48} />
            </div>
          </div>
        </>
      )}

      {/* Image Container */}
      <div
        className="relative w-full h-full flex items-center justify-center p-0 md:p-8"
      >
        <img
          ref={imgRef}
          src={imageUrl}
          draggable={false}
          alt="Lightbox Preview"
          onClick={(e) => e.stopPropagation()}
          onContextMenu={onContextMenu}
          className="max-w-none transition-transform duration-75 ease-out select-none cursor-grab active:cursor-grabbing"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            maxHeight: '100vh',
            maxWidth: '100vw',
            objectFit: 'contain'
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>
    </div>
  );
}
