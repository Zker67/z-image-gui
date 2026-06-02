import { useState, useMemo } from 'react';
import { GeneratedImageRecord } from '../lib/config';

export type GalleryLayoutMode = 'vertical' | 'horizontal';

/**
 * 图库的筛选 / 排序 / 布局状态与派生数据。
 * 输入完整 images，输出过滤排序后的 filteredImages 以及横向布局所需的分列 cols。
 * 纯计算逻辑，与数据加载、选择、单图操作解耦。
 */
export function useGalleryFilters(images: GeneratedImageRecord[]) {
  const [columnCount, setColumnCount] = useState(4);          // 瀑布流列数
  const [filterStarred, setFilterStarred] = useState(false);  // 是否仅显示收藏
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [sortAsc, setSortAsc] = useState(false);              // 排序方式 (false=最新在前)
  const [searchQuery, setSearchQuery] = useState('');         // 搜索关键词
  const [layoutMode, setLayoutMode] = useState<GalleryLayoutMode>('horizontal');

  const filteredImages = useMemo(() => {
    let result = images.filter(img => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const p = img.params.prompt?.toLowerCase() || '';
        const n = img.params.negative_prompt?.toLowerCase() || '';
        if (!p.includes(q) && !n.includes(q)) return false;
      }

      if (filterStarred && !img.star) return false;

      // Date Range Filter
      const imgDate = img.createdAt.substring(0, 10); // YYYY-MM-DD
      if (dateRange.start && imgDate < dateRange.start) return false;
      if (dateRange.end && imgDate > dateRange.end) return false;

      return true;
    });

    // Sort
    return result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortAsc ? dateA - dateB : dateB - dateA;
    });
  }, [images, filterStarred, dateRange, sortAsc, searchQuery]);

  const cols = useMemo(() => {
    if (layoutMode === 'vertical') return null;
    const c = Array.from({ length: columnCount }, () => [] as GeneratedImageRecord[]);
    filteredImages.forEach((img, i) => {
      c[i % columnCount].push(img);
    });
    return c;
  }, [filteredImages, columnCount, layoutMode]);

  return {
    columnCount, setColumnCount,
    filterStarred, setFilterStarred,
    dateRange, setDateRange,
    sortAsc, setSortAsc,
    searchQuery, setSearchQuery,
    layoutMode, setLayoutMode,
    filteredImages,
    cols,
  };
}
