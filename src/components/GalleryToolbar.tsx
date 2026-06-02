import { useState, useEffect, useRef } from 'react';
import { Star, Calendar, X, ArrowDownUp, ArrowDown, ArrowRight, Search } from 'lucide-react';
import { CyberDatePicker } from './CyberDatePicker';
import { GalleryLayoutMode } from '../hooks/useGalleryFilters';

interface GalleryToolbarProps {
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  columnCount: number;
  setColumnCount: (v: number) => void;
  filterStarred: boolean;
  setFilterStarred: (v: boolean) => void;
  dateRange: { start: string; end: string };
  setDateRange: (v: { start: string; end: string }) => void;
  sortAsc: boolean;
  setSortAsc: (v: boolean) => void;
  layoutMode: GalleryLayoutMode;
  setLayoutMode: (v: GalleryLayoutMode) => void;
  totalCount: number;
  filteredCount: number;
}

const formatDate = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/**
 * 图库顶部控制栏：搜索、列数、收藏筛选、日期范围 (含弹出式日期选择器)、布局切换、排序、计数。
 * 日期选择器的展开状态与点击外部关闭逻辑在组件内部自包含。
 */
export function GalleryToolbar({
  searchQuery, setSearchQuery,
  columnCount, setColumnCount,
  filterStarred, setFilterStarred,
  dateRange, setDateRange,
  sortAsc, setSortAsc,
  layoutMode, setLayoutMode,
  totalCount, filteredCount,
}: GalleryToolbarProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const dateFilterRef = useRef<HTMLDivElement>(null);
  const dateFilterToggleRef = useRef<HTMLButtonElement>(null);

  // Date Picker Click Outside Logic
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dateFilterRef.current && dateFilterRef.current.contains(event.target as Node)) {
        return;
      }
      if (dateFilterToggleRef.current && dateFilterToggleRef.current.contains(event.target as Node)) {
        return;
      }
      if (showDatePicker) {
        setShowDatePicker(false);
      }
    };

    if (showDatePicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDatePicker]);

  return (
    <div className="p-3 border-b border-gray-800 bg-black/40 flex flex-wrap items-center justify-between gap-3 shrink-0 backdrop-blur-md z-10">
      <div className="flex items-center gap-4">

        {/* Search Input */}
        <div className="relative group">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500 group-hover:text-cp-blue transition-colors" size={14} />
          <input
            type="text"
            placeholder="搜索提示词..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-black/40 border border-gray-700 rounded pl-8 pr-2 py-1 text-xs text-cp-blue focus:border-cp-blue focus:outline-none w-32 focus:w-48 transition-all font-mono placeholder:text-gray-700"
          />
        </div>

        <div className="h-4 w-px bg-gray-700"></div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-orbitron text-cp-yellow">视图</span>
          <input
            type="range"
            min="2"
            max="6"
            value={columnCount}
            onChange={(e) => setColumnCount(parseInt(e.target.value))}
            className="w-24 accent-cp-yellow h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            title="调整列数"
          />
        </div>

        <div className="h-4 w-px bg-gray-700"></div>

        <button
          onClick={() => setFilterStarred(!filterStarred)}
          className={`flex items-center gap-1.5 px-2 py-1 rounded border transition-all text-xs font-bold
              ${filterStarred ? 'bg-cp-yellow/10 text-cp-yellow border-cp-yellow' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          title="仅显示收藏"
        >
          <Star size={14} fill={filterStarred ? "currentColor" : "none"} />
          <span>收藏</span>
        </button>

        <div className="relative group">
          <button
            ref={dateFilterToggleRef}
            onClick={() => setShowDatePicker(!showDatePicker)}
            className={`flex items-center gap-1.5 px-2 py-1 rounded border transition-all text-xs font-bold
                  ${(dateRange.start || dateRange.end) ? 'bg-cp-blue/10 text-cp-blue border-cp-blue' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
          >
            <Calendar size={14} />
            <span>
              {(!dateRange.start && !dateRange.end) ? '日期筛选' :
                (dateRange.start && !dateRange.end) ? `${dateRange.start} → 以后` :
                  (!dateRange.start && dateRange.end) ? `以前 → ${dateRange.end}` :
                    `${dateRange.start} ~ ${dateRange.end}`}
            </span>
            {(dateRange.start || dateRange.end) && (
              <X
                size={12}
                className="ml-1 hover:text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  setDateRange({ start: '', end: '' });
                }}
              />
            )}
          </button>

          {showDatePicker && (
            <div ref={dateFilterRef} className="absolute top-full left-0 mt-2 p-3 bg-black/95 border border-cp-blue shadow-[0_0_20px_rgba(0,240,255,0.2)] rounded z-[100] flex flex-col gap-2 min-w-[200px] animate-in slide-in-from-top-2 duration-200">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-gray-500 font-mono">起始 (START)</span>
                <CyberDatePicker
                  value={dateRange.start}
                  onChange={(val) => setDateRange({ ...dateRange, start: val })}
                  placeholder="年 / 月 / 日"
                  className="w-full"
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-gray-500 font-mono">结束 (END)</span>
                <CyberDatePicker
                  value={dateRange.end}
                  onChange={(val) => setDateRange({ ...dateRange, end: val })}
                  placeholder="年 / 月 / 日"
                  className="w-full"
                />
              </div>
              <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-800/50">
                <button
                  onClick={() => {
                    const now = new Date();
                    const currentDay = now.getDay();
                    const distanceToMon = (currentDay + 6) % 7;

                    const start = new Date(now);
                    start.setDate(now.getDate() - distanceToMon);

                    const end = new Date(now);
                    end.setDate(now.getDate() + (6 - distanceToMon));

                    setDateRange({ start: formatDate(start), end: formatDate(end) });
                  }}
                  className="flex-1 text-[10px] bg-gray-800/50 border border-gray-700 hover:border-cp-blue hover:text-cp-blue py-1 rounded text-center transition-all text-gray-400"
                >
                  本周
                </button>
                <button
                  onClick={() => {
                    const now = new Date();
                    const start = new Date(now.getFullYear(), now.getMonth(), 1);
                    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

                    setDateRange({ start: formatDate(start), end: formatDate(end) });
                  }}
                  className="flex-1 text-[10px] bg-gray-800/50 border border-gray-700 hover:border-cp-blue hover:text-cp-blue py-1 rounded text-center transition-all text-gray-400"
                >
                  本月
                </button>
              </div>
              {(dateRange.start || dateRange.end) && (
                <button
                  onClick={() => setDateRange({ start: '', end: '' })}
                  className="text-[10px] text-cp-red hover:bg-cp-red hover:text-black border border-cp-red/30 w-full mt-2 py-1 rounded transition-all font-bold"
                >
                  清除筛选
                </button>
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => setLayoutMode(layoutMode === 'vertical' ? 'horizontal' : 'vertical')}
          className={`flex items-center gap-1.5 px-2 py-1 rounded border transition-all text-xs font-bold border-transparent text-gray-500 hover:text-gray-300`}
          title={layoutMode === 'vertical' ? "当前：纵向瀑布流" : "当前：横向排序"}
        >
          {layoutMode === 'vertical' ? <ArrowDown size={14} /> : <ArrowRight size={14} />}
          <span>{layoutMode === 'vertical' ? '纵向' : '横向'}</span>
        </button>

        <button
          onClick={() => setSortAsc(!sortAsc)}
          className={`flex items-center gap-1.5 px-2 py-1 rounded border border-transparent transition-all text-xs font-bold text-gray-500 hover:text-gray-300`}
          title="切换排序"
        >
          <ArrowDownUp size={14} />
          <span>{sortAsc ? '旧 → 新' : '新 → 旧'}</span>
        </button>
      </div>

      <div className="text-[10px] font-mono text-gray-600">
        总计: <span className="text-cp-terminal">{totalCount}</span> | 当前: <span className="text-cp-terminal">{filteredCount}</span>
      </div>
    </div>
  );
}
