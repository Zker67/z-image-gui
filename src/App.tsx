import { useState, useEffect } from 'react';
import { useSound, setGlobalSoundEnabled } from './hooks/useSound';
import './index.css';
import { TitleBar } from './components/TitleBar';
import { GeneratorPanel } from './components/GeneratorPanel';
import { SettingsModal } from './components/SettingsModal';
import { GuideModal } from './components/GuideModal';
import { Gallery } from './components/Gallery';
import { Lightbox } from './components/Lightbox';
import { CyberpunkConfirm } from './components/CyberpunkConfirm';
import { CyberpunkContextMenu } from './components/CyberpunkContextMenu';
import { MatrixRain } from './components/MatrixRain';
import { BootSequence } from './components/BootSequence';
import { ApiKeyModal } from './components/ApiKeyModal';
import { Sidebar } from './components/Sidebar';
import { AppHeader } from './components/AppHeader';
import { PreviewPanel } from './components/PreviewPanel';
import { generateImage } from './lib/api';
import { loadConfig, saveConfig, DEFAULT_CONFIG, toggleImageStar, removeImageFromHistory, updateImageHistoryItem, GeneratedImageRecord } from './lib/config';
import { SessionImage } from './lib/types';
import { useCompactMode } from './hooks/useCompactMode';
import { useContextMenu } from './hooks/useContextMenu';
import { remove, copyFile } from '@tauri-apps/plugin-fs';
import { save } from '@tauri-apps/plugin-dialog';
import { resolveFullPath } from './lib/utils';
import { revealItemInDir } from '@tauri-apps/plugin-opener';
import { getCurrentWindow } from '@tauri-apps/api/window';

import { HackerTools } from './components/HackerTools';
import { ServiceConfigPanel } from './components/ServiceConfigPanel';
import { Toast } from './components/Toast';

function App() {
  const [isBooting, setIsBooting] = useState(true);
  const [activeTab, setActiveTab] = useState<'create' | 'gallery' | 'hacker' | 'service'>('create');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);
  const [imageFlash, setImageFlash] = useState(false);
  const isCompactMode = useCompactMode();

  const { playGenerationComplete } = useSound(); // Use updated hook

  const [apiKey, setApiKey] = useState('');
  const [savePath, setSavePath] = useState('');
  const [defaultParams, setDefaultParams] = useState<any>(DEFAULT_CONFIG.defaultParams);
  const [skipBoot, setSkipBoot] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isConfigLoaded, setIsConfigLoaded] = useState(false);

  // Session History State (Stores full record + url)
  const [sessionImages, setSessionImages] = useState<SessionImage[]>([]);
  const [reusedParams, setReusedParams] = useState<any>(null); // New state for temporary reuse

  // New States for Interactions
  const [blurredImages, setBlurredImages] = useState<Set<string>>(new Set());
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [deleteCandidate, setDeleteCandidate] = useState<SessionImage | null>(null);
  // Replaced detailed number version with specific Action Signal
  const [galleryUpdateSignal, setGalleryUpdateSignal] = useState<import('./components/Gallery').GalleryUpdateSignal | null>(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' as 'success' | 'error' | 'info' });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ visible: true, message, type });
  };

  // Context Menu (state + global listener handled in hook; actions handled below)
  const { menu, showContextMenu, closeMenu } = useContextMenu();

  // Generation Timer (Optimized to prevent App re-renders)
  const [generationStartTime, setGenerationStartTime] = useState<number | undefined>(undefined);

  useEffect(() => {
    loadConfig().then(c => {
      if (c.apiKey) setApiKey(c.apiKey);
      if (c.savePath) setSavePath(c.savePath);
      if (c.defaultParams) setDefaultParams(c.defaultParams);
      if (c.skipBoot) {
        setIsBooting(false);
        setSkipBoot(true);
      } else {
        setSkipBoot(false);
      }

      const isSound = c.soundEnabled ?? true; // Default to true if undefined
      setSoundEnabled(isSound);
      setGlobalSoundEnabled(isSound);

    }).finally(() => {
      setIsConfigLoaded(true);
    });
  }, []);

  // API Key Check Effect
  useEffect(() => {
    if (isConfigLoaded && !isBooting && !apiKey) {
      setIsApiKeyModalOpen(true);
    }
  }, [isBooting, apiKey, isConfigLoaded]);

  const handleGenerate = async (params: any) => {
    setImageFlash(false); // Reset animation state for next run
    setIsGenerating(true);
    // Remove global timer reset here, we use per-image timer
    const now = Date.now();
    setGenerationStartTime(now);

    // 1. Create Placeholder
    const tempId = Date.now().toString();
    const placeholder: SessionImage = {
      id: tempId,
      path: '',
      url: 'placeholder', // Special flag or use a dummy image
      params: params,
      createdAt: new Date().toISOString(),
      status: 'generating',
      generationTime: 0
    };

    // 2. Insert Placeholder & Select it
    setSessionImages(prev => [...prev, placeholder]);
    setCurrentImage(placeholder.url);

    // Start localized timer for HUD
    const startTimeResult = Date.now();
    // Timer is now handled inside GenerationHUD via startTime prop

    try {
      if (!apiKey) {
        alert("请先在设置 (SYSTEM) 中配置 API Key");
        setIsSettingsOpen(true);
        // Remove placeholder if failed
        setSessionImages(prev => prev.filter(i => i.id !== tempId));
        return;
      }

      console.log('Generating with:', params);
      const results = await generateImage(params, apiKey);

      const finalDuration = Date.now() - startTimeResult;

      if (results.length > 0) {
        // 3. Update Placeholder with Real Data
        const firstResult = results[0];
        const newUrl = firstResult.previewUrl;

        // Optimistic update
        if (firstResult.record) {
          updateImageHistoryItem(firstResult.record.id, { generationTime: finalDuration });
        }

        setSessionImages(prev => prev.map(img => {
          if (img.id === tempId) {
            return {
              ...img,
              ...(firstResult.record || {}), // Merge record props (including path)
              id: firstResult.record?.id || tempId, // Update ID if available
              url: newUrl,
              generationTime: finalDuration,
              status: 'completed'
            };
          }
          return img;
        }));

        setCurrentImage(newUrl); // Switch view to real url

        // Success Effects
        try { playGenerationComplete(); } catch { }
        setImageFlash(true);
        const finalizedItem = {
          ...(firstResult.record || placeholder),
          url: newUrl,
          status: 'completed'
        };
        setGalleryUpdateSignal({ type: 'add', item: finalizedItem as SessionImage });

        // Reset animation state after completion to allow other filters (like blur) to work
        setTimeout(() => setImageFlash(false), 1600);

        if (!firstResult.savedPath) {
          console.warn("Auto-save failed for generated image");
        }
      } else {
        throw new Error("No results returned");
      }
    } catch (e) {
      console.error(e);
      alert('生成失败: ' + (e as Error).message);
      // Remove placeholder on error
      setSessionImages(prev => prev.filter(i => i.id !== tempId));
    } finally {
      setGenerationStartTime(undefined);
      setIsGenerating(false); // Enable Generate Button again
    }
  };

  const handleSaveApiKey = async (key: string) => {
    try {
      const currentConfig = await loadConfig();
      const newConfig = { ...currentConfig, apiKey: key };
      await saveConfig(newConfig);
      setApiKey(key);
      setIsApiKeyModalOpen(false);
      showToast('API Key 已保存 (SYSTEM SECURED)');
    } catch (e) {
      console.error("Failed to save API key", e);
      alert("保存失败 (Failed to save)");
    }
  };

  const handleSaveSettings = async (key: string, path: string, defParams: any, skipBoot: boolean, soundEnabled: boolean) => {
    try {
      const currentConfig = await loadConfig();
      const newConfig = {
        ...currentConfig,
        apiKey: key,
        savePath: path,
        defaultParams: defParams,
        skipBoot: skipBoot,
        soundEnabled: soundEnabled
      };
      await saveConfig(newConfig);
      const reloadedConfig = await loadConfig();
      setApiKey(reloadedConfig.apiKey || '');
      setSavePath(reloadedConfig.savePath || '');
      setDefaultParams(reloadedConfig.defaultParams);
      setSkipBoot(!!reloadedConfig.skipBoot);

      const newSound = reloadedConfig.soundEnabled ?? true;
      setSoundEnabled(newSound);
      setGlobalSoundEnabled(newSound);

    } catch (e) {
      console.error('Failed to save settings:', e);
      alert('保存设置失败 (Failed to save config)');
    }
  };

  const handleUpdateSavePath = async (newPath: string) => {
    try {
      const currentConfig = await loadConfig();
      const newConfig = { ...currentConfig, savePath: newPath };
      await saveConfig(newConfig);
      setSavePath(newPath);
      showToast('存储路径已更新 (PATH UPDATED)');
    } catch (e) {
      console.error("Failed to update save path", e);
      alert("更新路径失败 (Update Failed)");
    }
  };

  // --- Interaction Handlers ---

  const toggleBlur = (url: string) => {
    setBlurredImages(prev => {
      const next = new Set(prev);
      if (next.has(url)) next.delete(url);
      else next.add(url);
      return next;
    });
  };

  const handleReuseParams = (img: { params: any }) => {
    // Reuse params but separate from defaults to avoid overwriting config
    // Timestamp ensures change detection even for identical params
    const { seed, ...params } = img.params;
    setReusedParams({ ...params, seed: '', _ts: Date.now() });
    if (activeTab !== 'create') setActiveTab('create');
  };

  const handleToggleStar = async (img: SessionImage) => {
    // Optimistic update
    setSessionImages(prev => prev.map(i => i.id === img.id ? { ...i, star: !i.star } : i));
    // Persist
    await toggleImageStar(img.id);
    // Dispatch 'update' signal
    setGalleryUpdateSignal({ type: 'update', id: img.id, changes: { star: !img.star } });
  };

  const confirmDelete = (img: SessionImage) => {
    setDeleteCandidate(img);
  };

  const executeDelete = async () => {
    if (!deleteCandidate) return;

    try {
      // 0. (Fix) Call component-specific cleanup callback if exists (e.g. Gallery state update)
      if ((deleteCandidate as any)._onDelete) {
        await (deleteCandidate as any)._onDelete();
      }

      // 0.5. Calculate next image to show (Smart Navigation)
      // Standard: Next > Prev > Empty
      const deleteIndex = sessionImages.findIndex(img => img.url === deleteCandidate.url);
      let nextUrl: string | null = null;

      if (deleteIndex !== -1) {
        if (deleteIndex < sessionImages.length - 1) {
          // Has next image
          nextUrl = sessionImages[deleteIndex + 1].url;
        } else if (deleteIndex > 0) {
          // No next, but has prev
          nextUrl = sessionImages[deleteIndex - 1].url;
        }
      }

      // 1. Remove from session state
      setSessionImages(prev => prev.filter(img => img.url !== deleteCandidate.url));

      // 2. Update current image if we are deleting the active one
      if (currentImage === deleteCandidate.url) {
        setCurrentImage(nextUrl);
        // FORCE close lightbox if no images left to prevent ghost state
        if (!nextUrl) {
          setIsLightboxOpen(false);
          setImageFlash(false); // Reset flash state too just in case
        }
      }

      // 3. Remove physical file
      // Resolve path first (handles default relative paths)
      const config = await loadConfig();
      const fullPath = await resolveFullPath(deleteCandidate.path, config.savePath);

      if (fullPath) {
        try {
          await remove(fullPath);
        } catch (e) {
          console.warn("Failed to delete physical file", e);
        }
      }

      // 4. Remove from config history
      // Note: sessionImages are partly constructed, but 'id' corresponds to history record id
      await removeImageFromHistory(deleteCandidate.id);

      // Dispatch 'delete' signal to Gallery
      setGalleryUpdateSignal({ type: 'delete', id: deleteCandidate.id });

      setDeleteCandidate(null);
    } catch (e) {
      console.error("Delete failed", e);
      alert("删除失败 (Delete Failed)");
    }
  };

  const handleSaveAs = async (img: SessionImage | null) => {
    if (!img) return;
    try {
      const config = await loadConfig();
      const srcPath = await resolveFullPath(img.path, config.savePath);

      if (!srcPath) {
        alert("无法定位源文件 (Source file not found)");
        return;
      }

      // Open Save Dialog
      const targetPath = await save({
        defaultPath: `saved_image_${img.id}.png`,
        filters: [{
          name: 'Image',
          extensions: ['png', 'jpg', 'jpeg', 'webp']
        }]
      });

      if (targetPath) {
        await copyFile(srcPath, targetPath);
      }
    } catch (e) {
      console.error("Save As failed", e);
      alert("另存为失败 (Save As Failed)");
    }
  };

  const handleOpenLocation = async (item: SessionImage | null) => {
    if (!item) return;
    try {
      const config = await loadConfig();
      const fullPath = await resolveFullPath(item.path, config.savePath);

      if (fullPath) {
        await revealItemInDir(fullPath);
        showToast("已打开文件所在文件夹");
      } else {
        showToast("无法定位文件", "error");
      }
    } catch (e) {
      console.error("Failed to open location", e);
      showToast("无法定位文件", "error");
    }
  };

  // --- Menu Action Logic ---

  const handleMenuAction = async (action: string) => {
    // Close modals logic helper
    const closeModals = () => {
      setIsSettingsOpen(false);
      setIsGuideOpen(false);
    };

    switch (action) {
      // General
      case 'nav_create':
        closeModals();
        setActiveTab('create');
        break;
      case 'nav_gallery':
        closeModals();
        setActiveTab('gallery');
        break;
      case 'nav_hacker':
        closeModals();
        setActiveTab('hacker');
        break;
      case 'nav_service':
        closeModals();
        setActiveTab('service');
        break;
      case 'sys_help':
        closeModals();
        setTimeout(() => setIsGuideOpen(true), 150);
        break;
      case 'sys_settings':
        closeModals();
        setTimeout(() => setIsSettingsOpen(true), 150);
        break;
      case 'app_quit':
        try {
          await getCurrentWindow().close();
        } catch (e) { }
        break;

      // Input (Basic simulation)
      case 'copy':
        document.execCommand('copy');
        break;
      case 'cut':
        document.execCommand('cut');
        break;
      case 'paste':
        try {
          const text = await navigator.clipboard.readText();
          if (menu.contextData && (menu.contextData.tagName === 'INPUT' || menu.contextData.tagName === 'TEXTAREA')) {
            menu.contextData.focus();
            // Try to insert at cursor
            const start = menu.contextData.selectionStart;
            const end = menu.contextData.selectionEnd;
            const val = menu.contextData.value;
            if (typeof start === 'number' && typeof end === 'number') {
              menu.contextData.value = val.slice(0, start) + text + val.slice(end);
              menu.contextData.selectionStart = menu.contextData.selectionEnd = start + text.length;
              // Dispatch input event for React
              const event = new Event('input', { bubbles: true });
              menu.contextData.dispatchEvent(event);
            } else {
              document.execCommand('insertText', false, text || '');
            }
          }
        } catch (e) { console.error("Paste failed", e) }
        break;
      case 'select_all':
        if (menu.contextData && typeof menu.contextData.select === 'function') {
          menu.contextData.select();
        }
        break;

      // Image Ops
      case 'img_copy':
        if (menu.contextData) {
          try {
            // Dynamic import to match ImageToolbar logic and ensure fresh module
            const { copyImageToClipboard } = await import('./lib/utils');
            const { loadConfig } = await import('./lib/config');

            const config = await loadConfig();
            const currentSavePath = config.savePath;

            const targetPath = menu.contextData.path || '';
            const success = await copyImageToClipboard(targetPath, currentSavePath, menu.contextData.url);

            if (success) {
              showToast('已复制图片', 'success');
            } else {
              showToast('复制失败', 'error');
            }
          } catch (e) {
            console.error("Right-click Copy failed", e);
            showToast('复制失败', 'error');
          }
        }
        break;
      case 'img_save':
        // Save As: Export file
        if (menu.contextData) handleSaveAs(menu.contextData);
        break;
      case 'img_reuse':
        if (menu.contextData) handleReuseParams(menu.contextData);
        closeModals(); // If in gallery modal
        break;
      case 'img_star':
        if (menu.contextData) {
          // If Gallery provided a local update handler, use it to avoid full reload
          if ((menu.contextData as any)._onToggleStar) {
            (menu.contextData as any)._onToggleStar();
            // Optionally update session state optimistically too without triggering reload
            if ((menu.contextData as any).id) {
              const id = (menu.contextData as any).id;
              setSessionImages(prev => prev.map(i => i.id === id ? { ...i, star: !i.star } : i));
            }
          } else {
            handleToggleStar(menu.contextData);
          }
        }
        break;
      case 'img_locate': // Added extra
        if (menu.contextData) handleOpenLocation(menu.contextData);
        break;
      case 'img_delete':
        if (menu.contextData) confirmDelete(menu.contextData);
        break;
    }
  };

  // Filter out generating images for Lightbox navigation
  const validLightboxImages = sessionImages.filter(i => i.status !== 'generating');
  const validLightboxIndex = validLightboxImages.findIndex(i => i.url === currentImage);

  const handleLightboxNavigate = (direction: 'next' | 'prev') => {
    if (validLightboxIndex === -1 || validLightboxImages.length <= 1) return;

    let newIndex = direction === 'next' ? validLightboxIndex + 1 : validLightboxIndex - 1;

    // Cyclic navigation
    if (newIndex >= validLightboxImages.length) newIndex = 0;
    if (newIndex < 0) newIndex = validLightboxImages.length - 1;

    setCurrentImage(validLightboxImages[newIndex].url);
  };

  return (
    <div className="h-screen bg-cp-black text-white font-rajdhani overflow-hidden selection:bg-cp-red selection:text-white flex flex-col">
      {/* Pre-Boot Black Screen (Prevent Flash) */}
      {!isConfigLoaded && <div className="fixed inset-0 bg-black z-[100]" />}

      {/* Boot Overlay */}
      {isConfigLoaded && isBooting && <BootSequence onComplete={() => setIsBooting(false)} />}

      {/* Context Menu Overlay */}
      {menu.visible && (
        <CyberpunkContextMenu
          x={menu.x}
          y={menu.y}
          type={menu.type}
          onClose={closeMenu}
          onAction={handleMenuAction}
          currentTab={activeTab}
          isImgStarred={menu.contextData?.star}
        />
      )}

      <TitleBar />
      <div className="scanlines z-50 pointer-events-none"></div>
      <div className="fixed inset-0 z-0 bg-[url('https://images.unsplash.com/photo-1535370976884-f4376736ab06?q=80&w=2532&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
      <MatrixRain />
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-cp-black/50 to-cp-black"></div>

      <div className="relative z-10 flex flex-1 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenGuide={() => setIsGuideOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        <main className="flex-1 flex flex-col h-full overflow-hidden relative">
          {/* Compressed Header - Tuned Release */}
          {!isCompactMode && <AppHeader activeTab={activeTab} />}

          <div className="flex-1 overflow-hidden p-3 md:p-4 md:pt-0 pt-0">
            <div className={`h-full grid grid-cols-1 lg:grid-cols-[400px_1fr] xl:grid-cols-[480px_1fr] gap-3 ${activeTab === 'create' ? '' : 'hidden'}`}>
              {/* Generator Panel */}
              <div className="h-full bg-obsidian-glass border border-gray-800 relative group flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar p-3">
                  <GeneratorPanel
                    onGenerate={handleGenerate}
                    isGenerating={isGenerating}
                    defaultParams={defaultParams}
                    overrideParams={reusedParams} // Pass temp reuse params
                  />
                </div>
              </div>

              {/* Preview Panel */}
              <PreviewPanel
                currentImage={currentImage}
                sessionImages={sessionImages}
                savePath={savePath}
                blurredImages={blurredImages}
                imageFlash={imageFlash}
                generationStartTime={generationStartTime}
                onSelectImage={setCurrentImage}
                onOpenLightbox={() => setIsLightboxOpen(true)}
                onToggleBlur={toggleBlur}
                onConfirmDelete={confirmDelete}
                onReuseParams={handleReuseParams}
                onToggleStar={handleToggleStar}
                onOpenLocation={handleOpenLocation}
                onShowToast={showToast}
                onImageContextMenu={(e, img) => showContextMenu(e, 'image', img)}
              />
            </div>
            <div className={`h-full ${activeTab === 'gallery' ? '' : 'hidden'}`}>
              <Gallery
                onOpenSettings={() => setIsSettingsOpen(true)}
                onReuseParams={handleReuseParams}
                onContextMenu={(e: React.MouseEvent, img: GeneratedImageRecord) => showContextMenu(e, 'image', img)}
                refreshSignal={galleryUpdateSignal}
                savePath={savePath} // Pass savePath
                onUpdateSavePath={handleUpdateSavePath}
                onShowToast={showToast}
                isActive={activeTab === 'gallery'}
                isMenuOpen={menu.visible}
              />
            </div>
            <div className={`h-full ${activeTab === 'hacker' ? '' : 'hidden'}`}>
              <HackerTools onShowToast={showToast} />
            </div>
            <div className={`h-full ${activeTab === 'service' ? '' : 'hidden'}`}>
              <ServiceConfigPanel />
            </div>
          </div>
        </main>

        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          apiKey={apiKey}
          savePath={savePath}
          defaultParams={defaultParams}
          onSave={handleSaveSettings}
          skipBoot={skipBoot}
          soundEnabled={soundEnabled}
        />

        <GuideModal
          isOpen={isGuideOpen}
          onClose={() => setIsGuideOpen(false)}
        />

        <ApiKeyModal
          isOpen={isApiKeyModalOpen}
          onSave={handleSaveApiKey}
          onClose={() => setIsApiKeyModalOpen(false)}
        />

        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={toast.visible}
          onClose={() => setToast(prev => ({ ...prev, visible: false }))}
        />

        {/* Overlays */}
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


      </div >

      <Lightbox
        isOpen={isLightboxOpen}
        imageUrl={currentImage}
        onClose={() => setIsLightboxOpen(false)}
        onContextMenu={(e) => {
          if (currentImage) {
            const img = sessionImages.find(i => i.url === currentImage);
            if (img) showContextMenu(e, 'image', img);
          }
        }}
        onNavigate={handleLightboxNavigate}
        enableNavigation={validLightboxImages.length > 1}
        currentIndex={validLightboxIndex}
        totalImages={validLightboxImages.length}
      />
    </div >
  );
}

export default App;
