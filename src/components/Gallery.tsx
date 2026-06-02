/**
 * @file Gallery.tsx
 * @description 图库组件 (Data Warehouse) — 编排层
 *
 * 负责展示已生成的图片历史记录。
 * 数据加载 / 多选与批量操作 / 单图操作留在本组件；
 * 筛选排序逻辑见 useGalleryFilters，顶部控制栏见 GalleryToolbar，单卡片见 GalleryItem。
 */

import { useState, useEffect, useMemo } from 'react';
import { loadConfig, toggleImageStar, updateHistory, GeneratedImageRecord } from '../lib/config';
import { convertFileSrc, resolveFullPath, copyImageToClipboard } from '../lib/utils';
import { ImageDetailModal } from './ImageDetailModal';
import { Trash2, AlertTriangle, FolderOpen, Filter } from 'lucide-react';
import { CyberpunkConfirm } from './CyberpunkConfirm';
import { GallerySelectionBar } from './GallerySelectionBar';
import { GalleryToolbar } from './GalleryToolbar';
import { GalleryItem } from './GalleryItem';
import { useGalleryFilters } from '../hooks/useGalleryFilters';
import { invoke } from '@tauri-apps/api/core';
import { revealItemInDir } from '@tauri-apps/plugin-opener';
import { remove, exists } from '@tauri-apps/plugin-fs';
import { open } from '@tauri-apps/plugin-dialog';


// 组件属性定义
// Update Signal Types
export type GalleryUpdateSignal =
  | { type: 'reload' }
  | { type: 'add', item: GeneratedImageRecord }
  | { type: 'delete', id: string }
  | { type: 'update', id: string, changes: Partial<GeneratedImageRecord> };

interface GalleryProps {
  onOpenSettings: () => void;                                         // 打开设置的回调
  onReuseParams: (img: { params: any }) => void;                      // 复用参数的回调
  onContextMenu: (e: React.MouseEvent, img: GeneratedImageRecord) => void; // 右键菜单回调
  refreshSignal?: GalleryUpdateSignal | null;                         // 优化后的更新信号
  savePath?: string;                                                  // 当前图片保存路径
  onUpdateSavePath: (path: string) => void;                           // 更新保存路径回调
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void; // 显示 Toast 回调
  isActive: boolean;                                                  // 是否处于激活状态
  isMenuOpen?: boolean;                                               // 右键菜单是否打开
}

export function Gallery({ onReuseParams, onContextMenu, refreshSignal, savePath, onUpdateSavePath, onShowToast, isActive, isMenuOpen }: GalleryProps) {
  // --- 核心数据状态 ---
  const [images, setImages] = useState<GeneratedImageRecord[]>([]);       // 图片列表
  const [selectedImage, setSelectedImage] = useState<GeneratedImageRecord | null>(null); // 当前选中的大图

  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});   // 图片 Blob URL 缓存
  const [missingFiles, setMissingFiles] = useState(false);                // 是否检测到文件丢失
  const [blurredImages, setBlurredImages] = useState<Set<string>>(new Set()); // 模糊状态集合

  // --- 视觉状态 ---
  const [isDetailBlurred, setIsDetailBlurred] = useState(false); // 详情视图是否模糊

  // --- 筛选 / 排序 / 布局 (抽离至 hook) ---
  const {
    columnCount, setColumnCount,
    filterStarred, setFilterStarred,
    dateRange, setDateRange,
    sortAsc, setSortAsc,
    searchQuery, setSearchQuery,
    layoutMode, setLayoutMode,
    filteredImages,
    cols,
  } = useGalleryFilters(images);

  // Delete State
  const [deleteCandidate, setDeleteCandidate] = useState<GeneratedImageRecord | null>(null);

  // Copy State
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // --- Multi-Select State ---
  const [selectedImageIds, setSelectedImageIds] = useState<Set<string>>(new Set());
  const [lastSelectedId, setLastSelectedId] = useState<string | null>(null);
  const isSelectionMode = selectedImageIds.size > 0;

  // Close detail view when tab becomes inactive
  useEffect(() => {
    if (!isActive) {
      setSelectedImage(null);
    }
  }, [isActive]);

  // ESC Key to clear selection
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSelectionMode && !selectedImage) {
        e.preventDefault();
        setSelectedImageIds(new Set());
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSelectionMode, selectedImage]);

  const toggleSelection = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setLastSelectedId(id);
    setSelectedImageIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectionClick = (img: GeneratedImageRecord, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      // Ctrl+Click: Toggle Selection
      toggleSelection(img.id, e);
    } else if (e.shiftKey) {
      // Shift+Click: Range Select (Standard Explorer Mode)
      e.stopPropagation();

      const anchorId = lastSelectedId || img.id; // Fallback to self if no anchor
      const currentIndex = filteredImages.findIndex(i => i.id === img.id);
      const lastIndex = filteredImages.findIndex(i => i.id === anchorId);

      if (currentIndex !== -1 && lastIndex !== -1) {
        const start = Math.min(currentIndex, lastIndex);
        const end = Math.max(currentIndex, lastIndex);
        const range = filteredImages.slice(start, end + 1);

        // Replace selection with new range
        setSelectedImageIds(new Set(range.map(item => item.id)));
      }
    } else {
      // Normal Click -> Detail View (Does NOT update Anchor)
      handleImageClick(img);
    }
  };

  const handleBatchClear = () => setSelectedImageIds(new Set());

  // Batch Operations
  const handleBatchBlur = () => {
    // Smart Toggle: If ANY selected item is NOT blurred -> Blur ALL selected.
    const selectedIds = Array.from(selectedImageIds);
    const hasUnblurred = selectedIds.some(id => !blurredImages.has(id));

    setBlurredImages(prev => {
      const next = new Set(prev);
      if (hasUnblurred) {
        selectedIds.forEach(id => next.add(id));
      } else {
        selectedIds.forEach(id => next.delete(id));
      }
      return next;
    });
  };

  const handleBatchFavorite = async () => {
    const selectedIds = Array.from(selectedImageIds);
    const hasUnstarred = images.filter(img => selectedImageIds.has(img.id)).some(img => !img.star);
    const newStatus = hasUnstarred; // true=star all, false=unstar all

    // Optimistic Update
    setImages(prev => prev.map(img =>
      selectedImageIds.has(img.id) ? { ...img, star: newStatus } : img
    ));
    if (selectedImage && selectedImageIds.has(selectedImage.id)) {
      setSelectedImage(prev => prev ? { ...prev, star: newStatus } : null);
    }

    // Async Backend Update
    for (const id of selectedIds) {
      const currentRec = images.find(r => r.id === id);
      if (currentRec && currentRec.star !== newStatus) {
        await toggleImageStar(id);
      }
    }
  };

  const handleBatchDelete = () => {
    setIsBatchDeleteConfirmOpen(true);
  };
  const [isBatchDeleteConfirmOpen, setIsBatchDeleteConfirmOpen] = useState(false);

  const executeBatchDelete = async () => {
    const ids = Array.from(selectedImageIds);

    // 1. Files
    const config = await loadConfig();

    for (const id of ids) {
      const img = images.find(i => i.id === id);
      if (img) {
        try {
          const fullPath = await resolveFullPath(img.path, config.savePath);
          await remove(fullPath);
        } catch (e) { }
      }
    }

    // 2. State & History
    const nextImages = images.filter(i => !selectedImageIds.has(i.id));
    setImages(nextImages);

    // Clear Selection
    setSelectedImageIds(new Set());
    setIsBatchDeleteConfirmOpen(false);

    // Config Update
    await updateHistory(nextImages);

    onShowToast(`已批量删除 ${ids.length} 张图片`);
  };

  const handleBatchCopy = async () => {
    // Prepare paths
    const config = await loadConfig();
    const paths: string[] = [];

    for (const id of selectedImageIds) {
      const img = images.find(i => i.id === id);
      if (img) {
        const full = await resolveFullPath(img.path, config.savePath);
        if (full) paths.push(full);
      }
    }

    if (paths.length === 0) return;

    try {
      await invoke('copy_files_to_clipboard', { paths });
      onShowToast(`已复制 ${paths.length} 个文件`);
    } catch (e) {
      console.error("Batch copy failed", e);
      onShowToast("批量复制失败: " + String(e), "error");
    }
  };

  const handleCopyImage = async (img: GeneratedImageRecord) => {
    try {
      let currentSavePath = savePath;
      if (!currentSavePath) {
        const config = await loadConfig();
        currentSavePath = config.savePath;
      }

      const url = getImageUrl(img);
      const success = await copyImageToClipboard(img.path, currentSavePath, url);
      if (success) {
        setCopiedId(img.id);
        setTimeout(() => setCopiedId(null), 2000);
        onShowToast("已复制图片", "success");
      } else {
        onShowToast("复制失败", "error");
      }
    } catch (e) {
      console.error("Copy handler error", e);
    }
  };

  // Reset state when image changes
  useEffect(() => {
    setIsDetailBlurred(false); // Also reset blur on image switch
  }, [selectedImage]);

  // ESC to close detail view
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedImage) {
        setSelectedImage(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage]);

  useEffect(() => {
    if (!refreshSignal) return;

    const handleUpdate = async () => {
      if (refreshSignal.type === 'reload') {
        setImages([]);
        setBlobUrls({});
        setSelectedImage(null);
        loadGallery();
      } else if (refreshSignal.type === 'add') {
        // Prepend new image
        setImages(prev => [refreshSignal.item, ...prev]);
        // Load blob
        try {
          const config = await loadConfig();
          const fullPath = await resolveFullPath(refreshSignal.item.path, config.savePath);
          const url = await convertFileSrc(fullPath);
          if (url) {
            setBlobUrls(prev => ({ ...prev, [refreshSignal.item.id]: url }));
          }
        } catch (e) { }

        onShowToast("新图片已归档");
      } else if (refreshSignal.type === 'delete') {
        setImages(prev => prev.filter(i => i.id !== refreshSignal.id));
        if (selectedImage?.id === refreshSignal.id) {
          setSelectedImage(null);
        }
      } else if (refreshSignal.type === 'update') {
        setImages(prev => prev.map(i => i.id === refreshSignal.id ? { ...i, ...refreshSignal.changes } : i));
        if (selectedImage?.id === refreshSignal.id) {
          setSelectedImage(prev => prev ? { ...prev, ...refreshSignal.changes } : null);
        }
      }
    };

    handleUpdate();
  }, [refreshSignal]); // Dependency on signal object reference

  // Initial Load / Path Change
  useEffect(() => {
    setImages([]);
    setBlobUrls({});
    setSelectedImage(null);
    loadGallery();
  }, [savePath]);

  const loadGallery = async () => {
    setMissingFiles(false);
    const config = await loadConfig();
    const hist = [...config.history]; // Kept in original order (newest first usually in config)
    setImages(hist);

    // Sync selectedImage if it exists (for live updates like toggling star)
    if (selectedImage) {
      const updated = hist.find(img => img.id === selectedImage.id);
      if (updated) {
        setSelectedImage(updated);
      }
    }

    // Optimize: Load first 20 previews immediately for FCP
    const urls: Record<string, string> = {};
    const checkLimit = Math.min(hist.length, 20);

    for (let i = 0; i < checkLimit; i++) {
      const img = hist[i];
      try {
        const fullPath = await resolveFullPath(img.path, config.savePath);
        const url = await convertFileSrc(fullPath);
        if (!url) setMissingFiles(true);
        urls[img.id] = url;
      } catch (e) { }
    }

    setBlobUrls(prev => ({ ...prev, ...urls }));

    // Start background loading for the rest
    if (hist.length > checkLimit) {
      loadRemainingImages(hist, checkLimit, config.savePath);
    }
  };

  const loadRemainingImages = async (allImages: GeneratedImageRecord[], startIndex: number, savePath: string) => {
    const BATCH_SIZE = 10;

    const processBatch = async (currentIdx: number) => {
      if (currentIdx >= allImages.length) return;

      const endIdx = Math.min(currentIdx + BATCH_SIZE, allImages.length);
      const batchUrls: Record<string, string> = {};

      for (let i = currentIdx; i < endIdx; i++) {
        const img = allImages[i];
        try {
          const fullPath = await resolveFullPath(img.path, savePath);
          const url = await convertFileSrc(fullPath);
          if (!url) setMissingFiles(true);
          batchUrls[img.id] = url;
        } catch (e) { }
      }

      setBlobUrls(prev => ({ ...prev, ...batchUrls }));

      // Schedule next batch
      requestAnimationFrame(() => {
        setTimeout(() => processBatch(endIdx), 50);
      });
    };

    processBatch(startIndex);
  };

  const handleImageClick = async (img: GeneratedImageRecord) => {
    setSelectedImage(img);
    setIsDetailBlurred(false); // Reset blur state
    // Ensure we have the blob
    if (!blobUrls[img.id]) {
      const config = await loadConfig();
      const fullPath = await resolveFullPath(img.path, config.savePath);
      const url = await convertFileSrc(fullPath);
      setBlobUrls(prev => ({ ...prev, [img.id]: url }));
    }
  };

  const getImageUrl = (img: GeneratedImageRecord) => {
    return blobUrls[img.id] || '';
  };

  // Interactions
  const handleToggleStar = async (img: GeneratedImageRecord, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const newStatus = !img.star;
    // Optimistic
    setImages(prev => prev.map(i => i.id === img.id ? { ...i, star: newStatus } : i));
    if (selectedImage?.id === img.id) {
      setSelectedImage(prev => prev ? { ...prev, star: newStatus } : null);
    }
    await toggleImageStar(img.id);
  };

  const toggleBlur = (id: string) => {
    setBlurredImages(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleOpenFolder = async (img: GeneratedImageRecord) => {
    try {
      const config = await loadConfig();
      const fullPath = await resolveFullPath(img.path, config.savePath);
      if (!fullPath) throw new Error("Invalid path");
      await revealItemInDir(fullPath);
      onShowToast("已打开文件所在文件夹");
    } catch (e) {
      console.error("Failed to open location", e);
      onShowToast("无法定位文件，文件可能不存在。", "error");
    }
  };

  // 纯移除记录 (用于文件缺失时的清除)
  const handleRemoveRecord = async (img: GeneratedImageRecord) => {
    try {
      // 1. Remove from local state
      const nextImages = images.filter(i => i.id !== img.id);
      setImages(nextImages);
      setBlobUrls(prev => {
        const next = { ...prev };
        delete next[img.id];

        // Re-evaluate missing files status
        const hasMissing = Object.values(next).some(url => !url);
        setMissingFiles(hasMissing);

        return next;
      });

      // 2. Update config history
      await updateHistory(nextImages);

      onShowToast("记录已清除 (RECORD REMOVED)");
    } catch (e) {
      console.error("Remove record failed", e);
      onShowToast("移除失败 (REMOVE FAILED)");
    }
  };

  const performDelete = async (img: GeneratedImageRecord) => {
    try {
      const config = await loadConfig();

      const fullPath = await resolveFullPath(img.path, config.savePath);
      // Attempt physical deletion
      try {
        await remove(fullPath);
      } catch (e) {
        console.warn("Physical file delete failed (may not exist):", e);
      }

      // Remove from state (Calculate next before filtering)
      const currentIndex = images.findIndex(i => i.id === img.id);
      const nextImages = images.filter(i => i.id !== img.id);
      setImages(nextImages);

      // Smart Navigation for Detail Modal
      if (selectedImage?.id === img.id) {
        let nextSelected = null;
        if (nextImages.length > 0) {
          if (currentIndex < nextImages.length) {
            nextSelected = nextImages[currentIndex];
          } else {
            nextSelected = nextImages[nextImages.length - 1];
          }
        }
        setSelectedImage(nextSelected);
      }

      // Update config
      await updateHistory(nextImages);

      setBlobUrls(prev => {
        const next = { ...prev };
        delete next[img.id];
        return next;
      });

      onShowToast("资产已移除");
    } catch (e) {
      console.error("Delete failed", e);
      onShowToast("删除失败");
    }
  };

  const requestDelete = (img: GeneratedImageRecord) => {
    setDeleteCandidate(img);
  };

  const executeDelete = async () => {
    if (!deleteCandidate) return;
    await performDelete(deleteCandidate);
    setDeleteCandidate(null);
  };

  // Navigation Logic (depends on filteredImages)
  const [currentIndex, canGoLeft, canGoRight] = useMemo(() => {
    if (!selectedImage) return [-1, false, false];
    const idx = filteredImages.findIndex(img => img.id === selectedImage.id);
    return [
      idx,
      idx > 0,
      idx < filteredImages.length - 1
    ];
  }, [selectedImage, filteredImages]);

  const isPrevAvailable = canGoLeft;
  const isNextAvailable = canGoRight;

  const handlePrevImage = () => {
    if (canGoLeft && currentIndex !== -1) {
      setSelectedImage(filteredImages[currentIndex - 1]);
    }
  };

  const handleNextImage = () => {
    if (canGoRight && currentIndex !== -1) {
      setSelectedImage(filteredImages[currentIndex + 1]);
    }
  };

  const handleCleanMissingData = async () => {
    try {
      const config = await loadConfig();

      const existingImages: GeneratedImageRecord[] = [];
      const history = [...config.history];
      const initialCount = history.length;

      // Check all
      for (const img of history) {
        try {
          const fullPath = await resolveFullPath(img.path, config.savePath);
          const isExists = await exists(fullPath).catch(() => false);
          if (isExists) {
            existingImages.push(img);
          }
        } catch (e) { }
      }

      if (existingImages.length !== initialCount) {
        await updateHistory(existingImages);
        setImages(existingImages);
        setMissingFiles(false);
        onShowToast(`已清理无效记录 ${initialCount - existingImages.length} 条`);
      } else {
        onShowToast("未发现无效记录");
        setMissingFiles(false);
      }
    } catch (e) {
      console.error("Clean data failed", e);
      onShowToast("清理失败");
    }
  };

  const handleResetPath = async () => {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        defaultPath: savePath || undefined,
      });

      if (selected && typeof selected === 'string') {
        onUpdateSavePath(selected);
        setMissingFiles(false);
      }
    } catch (e) {
      console.error("Reset path failed", e);
    }
  };

  const renderGalleryItem = (img: GeneratedImageRecord, isEager: boolean = false) => (
    <GalleryItem
      key={img.id}
      img={img}
      url={blobUrls[img.id]}
      isLoaded={img.id in blobUrls}
      isEager={isEager}
      layoutMode={layoutMode}
      isActiveSelected={selectedImage?.id === img.id}
      isMultiSelected={selectedImageIds.has(img.id)}
      isSelectionMode={isSelectionMode}
      isBlurred={blurredImages.has(img.id)}
      isCopied={copiedId === img.id}
      onSelectionClick={handleSelectionClick}
      onContextMenu={(e, item, url) => onContextMenu(e, { ...item, url, _onToggleStar: () => handleToggleStar(item), _onDelete: () => performDelete(item) } as any)}
      onToggleSelection={toggleSelection}
      onToggleStar={handleToggleStar}
      onReuse={onReuseParams}
      onCopyImage={handleCopyImage}
      onOpenFolder={handleOpenFolder}
      onRequestDelete={requestDelete}
      onRemoveRecord={handleRemoveRecord}
      onToggleBlur={toggleBlur}
    />
  );

  return (
    <div className="h-full flex flex-col relative bg-obsidian-glass">

      {/* Selection Bar */}
      {isSelectionMode && (
        <GallerySelectionBar
          selectedCount={selectedImageIds.size}
          onClear={handleBatchClear}
          onBlur={handleBatchBlur}
          onFavorite={handleBatchFavorite}
          onCopy={handleBatchCopy}
          onDelete={handleBatchDelete}
          isBlurAction={Array.from(selectedImageIds).some(id => !blurredImages.has(id))}
          isFavoriteAction={Array.from(selectedImageIds).some(id => {
            const img = images.find(i => i.id === id);
            return img && !img.star;
          })}
        />
      )}

      <CyberpunkConfirm
        isOpen={isBatchDeleteConfirmOpen}
        message={
          <>
            <div>确认批量删除 {selectedImageIds.size} 张图片？</div>
            <div className="mt-2 text-cp-red font-bold">文件将被永久移除 (IRREVERSIBLE)。</div>
          </>
        }
        onConfirm={executeBatchDelete}
        onCancel={() => setIsBatchDeleteConfirmOpen(false)}
      />

      <CyberpunkConfirm
        isOpen={!!deleteCandidate}
        message={
          <>
            <div>确认从数据仓库中移除？</div>
            <div className="mt-2 text-cp-red font-bold">此操作将永久删除物理文件且不可恢复。</div>
          </>
        }
        onConfirm={executeDelete}
        onCancel={() => setDeleteCandidate(null)}
      />

      {/* Header Controls */}
      <GalleryToolbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        columnCount={columnCount}
        setColumnCount={setColumnCount}
        filterStarred={filterStarred}
        setFilterStarred={setFilterStarred}
        dateRange={dateRange}
        setDateRange={setDateRange}
        sortAsc={sortAsc}
        setSortAsc={setSortAsc}
        layoutMode={layoutMode}
        setLayoutMode={setLayoutMode}
        totalCount={images.length}
        filteredCount={filteredImages.length}
      />

      {/* Gallery Grid - Waterfall - Restored Scroll Container */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        {missingFiles && (
          <div className="bg-cp-red/10 border border-cp-red text-cp-red p-3 mb-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 animate-pulse-slow rounded">
            <div className="flex items-start gap-2 text-xs font-mono">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <span className="font-bold">警告：检测到文件丢失</span>
                <span className="opacity-80">是否删除过图片或更改了保存位置？</span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={handleCleanMissingData}
                className="bg-red-900/50 hover:bg-cp-red hover:text-black border border-cp-red/50 text-cp-red px-3 py-1.5 text-xs font-bold transition-colors flex items-center gap-1"
              >
                <Trash2 size={12} />
                清除已删除数据
              </button>
              <button
                onClick={handleResetPath}
                className="bg-red-900/50 hover:bg-white hover:text-black border border-cp-red/50 text-cp-red px-3 py-1.5 text-xs font-bold transition-colors flex items-center gap-1"
              >
                <FolderOpen size={12} />
                重新设定存储路径
              </button>
            </div>
          </div>
        )}

        {layoutMode === 'vertical' ? (
          <div className={`gap-4`} style={{ columnCount: columnCount }}>
            {filteredImages.map((img, i) => renderGalleryItem(img, i < 16))}
          </div>
        ) : (
          <div className="flex gap-4 items-start">
            {cols && cols.map((col, i) => (
              <div key={i} className="flex-1 flex flex-col gap-4">
                {col.map((img, j) => renderGalleryItem(img, j < 4))}
              </div>
            ))}
          </div>
        )}

        {
          filteredImages.length === 0 && (
            <div className="flex flex-col items-center justify-center text-gray-600 opacity-50 py-20 h-full">
              <Filter size={48} className="mb-4 text-gray-800" />
              <div className="font-orbitron tracking-widest text-sm">暂无数据 (NO SIGNAL)</div>
            </div>
          )
        }
      </div>

      {/* Detail Modal - Enhanced Cyberpunk Design - Refactored to Portal */}
      {selectedImage && (
        <ImageDetailModal
          image={selectedImage}
          imageUrl={blobUrls[selectedImage.id] || ''}
          onClose={() => setSelectedImage(null)}
          onPrev={handlePrevImage}
          onNext={handleNextImage}
          isPrevAvailable={isPrevAvailable}
          isNextAvailable={isNextAvailable}
          onToggleStar={handleToggleStar}
          onReuseParams={onReuseParams}
          onOpenFolder={handleOpenFolder}
          onDelete={requestDelete}
          onToggleBlur={() => setIsDetailBlurred(prev => !prev)}
          isBlurred={isDetailBlurred}
          onContextMenu={(e, img) => onContextMenu(e, { ...img, _onToggleStar: () => handleToggleStar(img), _onDelete: () => performDelete(img) } as any)}
          savePath={savePath || ''}
          isMenuOpen={!!isMenuOpen}
          onShowToast={onShowToast}
        />
      )}

    </div >
  );
}
