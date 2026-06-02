
import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';

interface CyberTooltipProps {
  text: React.ReactNode;
}

export const CyberTooltip = ({ text }: CyberTooltipProps) => {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setCoords({
        top: rect.top - 10,
        left: rect.left + rect.width / 2
      });
      setVisible(true);
    }
  };

  return (
    <>
      <div
        ref={triggerRef}
        className="inline-block ml-1 relative cursor-help"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setVisible(false)}
      >
        <Info size={12} className="text-gray-500 hover:text-cp-yellow transition-colors" />
      </div>
      {visible && createPortal(
        <div
          className="fixed pointer-events-none z-[9999] p-2 bg-black border border-cp-yellow text-xs text-cp-yellow shadow-[0_0_20px_rgba(0,0,0,0.8)] whitespace-pre"
          style={{
            top: coords.top,
            left: coords.left,
            transform: 'translate(-50%, -100%)'
          }}
        >
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-cp-yellow"></div>
        </div>,
        document.body
      )}
    </>
  );
};
