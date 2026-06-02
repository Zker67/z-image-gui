import { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';

export interface CyberDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: { label: string; value: string }[];
}

export const CyberDropdown = ({ value, onChange, options }: CyberDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedLabel = options.find(o => o.value === value)?.label || value;

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full bg-black/80 border p-1.5 flex items-center justify-between
          text-xs font-orbitron transition-all duration-300
          ${isOpen
            ? 'border-cp-blue shadow-[0_0_10px_rgba(0,240,255,0.3)] text-cp-blue'
            : 'border-gray-700 text-gray-300 hover:border-cp-blue/50 hover:text-cp-blue'}
        `}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          size={12}
          className={`transition-transform duration-300 ${isOpen ? 'rotate-180 text-cp-blue' : 'text-gray-500'}`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-[200] w-full mt-1 bg-black/95 border border-cp-blue shadow-[0_0_15px_rgba(0,240,255,0.2)] max-h-48 overflow-y-auto custom-scrollbar">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`
                w-full text-left px-2 py-1.5 text-[10px] font-orbitron transition-colors border-l-2
                ${value === opt.value
                  ? 'bg-cp-blue/20 text-cp-blue border-cp-blue'
                  : 'text-gray-400 border-transparent hover:bg-white/5 hover:text-white hover:border-white/50'}
              `}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
