import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X, ChevronUp } from 'lucide-react';

interface CyberDatePickerProps {
  value: string; // YYYY-MM-DD
  onChange: (date: string) => void;
  placeholder?: string;
  className?: string;
}

type ViewMode = 'day' | 'month' | 'year';

const parseDate = (input: string): string | null => {
  // 1. Normalize separators to hyphen
  const normalized = input.replace(/[./]/g, '-');
  // 2. Regex match strict structure YYYY-M(M)-D(D)
  const match = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!match) return null;

  const y = parseInt(match[1]);
  const m = parseInt(match[2]);
  const d = parseInt(match[3]);

  const date = new Date(y, m - 1, d);
  // Validate logical date (e.g., prevent 2023-02-30)
  if (date.getFullYear() !== y || date.getMonth() + 1 !== m || date.getDate() !== d) return null;

  // Return standard YYYY-MM-DD
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
};

export function CyberDatePicker({ value, onChange, placeholder = "选择日期", className = "" }: CyberDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [inputValue, setInputValue] = useState(value);
  const initialDate = value ? new Date(value) : new Date();
  const [viewDate, setViewDate] = useState(isNaN(initialDate.getTime()) ? new Date() : initialDate);
  const [viewMode, setViewMode] = useState<ViewMode>('day');

  useEffect(() => {
    setInputValue(value);
    if (value) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) setViewDate(date);
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setViewMode('day');
        // Optional: Revert input to prop value on blur if invalid?
        // setInputValue(value); 
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [value]); // Added value dependancy for strict revert if needed, though removed logic

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);

    if (val === '') {
      onChange('');
      return;
    }

    // Auto-confirm Logic:
    // Matches YYYY-M-DD (Day is 2 digits) or YYYY-MM-DD
    // Explicitly allow . / - separators
    // e.g., 2025-3-05 -> match. 2025-3-5 -> no match.
    const autoConfirmRegex = /^\d{4}[-./]\d{1,2}[-./]\d{2}$/;

    if (autoConfirmRegex.test(val)) {
      const formatted = parseDate(val);
      if (formatted) {
        onChange(formatted);
        setViewDate(new Date(formatted));
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const formatted = parseDate(inputValue);
      if (formatted) {
        onChange(formatted);
        setViewDate(new Date(formatted));
        setInputValue(formatted); // Format visualization
        setIsOpen(false);
      }
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (viewMode === 'day') {
      setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
    } else if (viewMode === 'month') {
      setViewDate(new Date(viewDate.getFullYear() - 1, viewDate.getMonth(), 1));
    } else if (viewMode === 'year') {
      setViewDate(new Date(viewDate.getFullYear() - 10, viewDate.getMonth(), 1));
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (viewMode === 'day') {
      setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
    } else if (viewMode === 'month') {
      setViewDate(new Date(viewDate.getFullYear() + 1, viewDate.getMonth(), 1));
    } else if (viewMode === 'year') {
      setViewDate(new Date(viewDate.getFullYear() + 10, viewDate.getMonth(), 1));
    }
  };

  const handleHeaderClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (viewMode === 'day') setViewMode('month');
    else if (viewMode === 'month') setViewMode('year');
    else setViewMode('day');
  };

  const handleSelectDate = (day: number) => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth() + 1;
    const dateStr = `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
    onChange(dateStr);
    setInputValue(dateStr);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setInputValue('');
  };

  const renderDays = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    // Monday start logic: Mon(1)->0, Sun(0)->6
    const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;

    const days = [];
    for (let i = 0; i < firstDayIndex; i++) days.push(<div key={`empty-${i}`} className="h-8 w-8"></div>);

    for (let d = 1; d <= daysInMonth; d++) {
      const currentMonthStr = (month + 1).toString().padStart(2, '0');
      const currentDayStr = d.toString().padStart(2, '0');
      const currentDateStr = `${year}-${currentMonthStr}-${currentDayStr}`;
      const isSelected = value === currentDateStr;
      const isToday = new Date().toDateString() === new Date(year, month, d).toDateString();

      days.push(
        <button
          key={d}
          onClick={(e) => { e.stopPropagation(); handleSelectDate(d); }}
          className={`
                    h-8 w-8 text-xs font-mono flex items-center justify-center rounded transition-all duration-200
                    ${isSelected
              ? 'bg-cp-blue text-black font-bold shadow-[0_0_10px_rgba(0,240,255,0.6)]'
              : isToday
                ? 'border border-cp-yellow text-cp-yellow hover:bg-cp-yellow hover:text-black'
                : 'text-gray-300 hover:text-white hover:bg-white/10'
            }
                `}
        >
          {d}
        </button>
      );
    }
    return days;
  };

  const renderMonths = () => {
    return ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'].map((m, index) => (
      <button
        key={m}
        onClick={(e) => {
          e.stopPropagation();
          setViewDate(new Date(viewDate.getFullYear(), index, 1));
          setViewMode('day');
        }}
        className={`
          h-10 text-xs font-mono flex items-center justify-center rounded transition-all
          ${viewDate.getMonth() === index
            ? 'bg-cp-blue/20 text-cp-blue border border-cp-blue/50'
            : 'text-gray-400 hover:bg-white/10 hover:text-white'}
        `}
      >
        {m}
      </button>
    ));
  };

  const renderYears = () => {
    const currentYear = viewDate.getFullYear();
    const startYear = currentYear - (currentYear % 10);
    const years = [];
    for (let i = 0; i < 12; i++) {
      const y = startYear - 1 + i;
      years.push(
        <button
          key={y}
          onClick={(e) => {
            e.stopPropagation();
            setViewDate(new Date(y, viewDate.getMonth(), 1));
            setViewMode('month');
          }}
          className={`
                  h-10 text-xs font-mono flex items-center justify-center rounded transition-all
                  ${viewDate.getFullYear() === y
              ? 'bg-cp-blue/20 text-cp-blue border border-cp-blue/50'
              : 'text-gray-400 hover:bg-white/10 hover:text-white'}
                  ${(y < startYear || y > startYear + 9) ? 'opacity-50' : ''}
                `}
        >
          {y}
        </button>
      );
    }
    return years;
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {/* Input Group */}
      <div
        className={`
            flex items-center justify-between px-2 py-1.5 rounded border bg-black/40 backdrop-blur-sm transition-all duration-300
            ${isOpen ? 'border-cp-blue shadow-[0_0_10px_rgba(0,240,255,0.2)]' : 'border-gray-700 hover:border-gray-500'}
        `}
      >
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="bg-transparent border-none outline-none text-xs font-mono text-cp-blue flex-1 min-w-0 placeholder:text-gray-600 focus:placeholder:text-gray-500"
        />
        <div className="flex items-center gap-1">
          {inputValue && (
            <button
              onClick={handleClear}
              className="hover:bg-red-500/20 rounded p-0.5 group transition-colors"
              title="清除"
            >
              <X size={12} className="text-gray-500 group-hover:text-red-400" />
            </button>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
            className="hover:bg-white/10 rounded p-0.5 transition-colors"
            title="选择日期"
          >
            <Calendar size={14} className={isOpen ? "text-cp-blue" : "text-gray-500"} />
          </button>
        </div>
      </div>

      {/* Dropdown Calendar */}
      {isOpen && (
        <div
          className="absolute top-full right-0 mt-2 p-3 bg-[#0d131a] border border-cp-blue/50 shadow-[0_0_30px_rgba(0,240,255,0.15)] rounded z-[120] w-64 animate-in slide-in-from-top-2 duration-200"
          onMouseDown={(e) => e.preventDefault()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-700/50">
            <button onClick={handlePrev} className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-colors">
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={handleHeaderClick}
              className="text-sm font-bold font-orbitron text-cp-blue tracking-widest hover:text-white transition-colors flex items-center gap-1"
            >
              {viewMode === 'day' && `${viewDate.getFullYear()}年 ${viewDate.getMonth() + 1}月`}
              {viewMode === 'month' && `${viewDate.getFullYear()}年`}
              {viewMode === 'year' && `${viewDate.getFullYear() - (viewDate.getFullYear() % 10)} - ${viewDate.getFullYear() - (viewDate.getFullYear() % 10) + 9}`}
              <ChevronUp size={12} className={`transform transition-transform ${viewMode !== 'day' ? 'rotate-180' : ''}`} />
            </button>
            <button onClick={handleNext} className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-colors">
              <ChevronRight size={16} />
            </button>
          </div>

          {/* View Content */}
          {viewMode === 'day' && (
            <>
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['一', '二', '三', '四', '五', '六', '日'].map(day => (
                  <div key={day} className="h-6 flex items-center justify-center text-[10px] text-gray-400 font-bold tracking-wider">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {renderDays()}
              </div>
            </>
          )}

          {viewMode === 'month' && (
            <div className="grid grid-cols-3 gap-2">
              {renderMonths()}
            </div>
          )}

          {viewMode === 'year' && (
            <div className="grid grid-cols-3 gap-2">
              {renderYears()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
