import { useState, useEffect } from 'react';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { X, Minus, Square, Copy } from 'lucide-react';

export function TitleBar() {
  const appWindow = getCurrentWindow();
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    // Check initial state
    appWindow.isMaximized().then(setIsMaximized);

    // Listen for resize events to update state (e.g. from snap layouts)
    const unlisten = appWindow.listen('tauri://resize', async () => {
      setIsMaximized(await appWindow.isMaximized());
    });

    return () => {
      unlisten.then(f => f());
    };
  }, []);

  const minimize = () => appWindow.minimize();
  const toggleMaximize = async () => {
    const max = await appWindow.isMaximized();
    if (max) {
      await appWindow.unmaximize();
      setIsMaximized(false);
    } else {
      await appWindow.maximize();
      setIsMaximized(true);
    }
  };
  const close = () => appWindow.close();

  return (
    <div className="w-full shrink-0 h-9 bg-black border-b border-gray-800 flex justify-between items-center pl-2 z-[100] select-none relative overflow-hidden">
      {/* Tech Background Pattern */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 pointer-events-none"></div>
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-900/50 to-transparent pointer-events-none"></div>

      {/* Title Area - Reverted to Original */}
      <div data-tauri-drag-region className="flex items-center gap-2 relative z-10 w-full h-full">
        <div className="w-2 h-2 bg-cp-yellow animate-pulse rounded-full pointer-events-none"></div>
        <span className="text-xs font-orbitron text-gray-400 tracking-widest pointer-events-none">Z-IMAGE TERMINAL</span>
      </div>

      {/* Window Controls - Flush Right */}
      <div className="flex items-center h-full relative z-20 gap-0">
        {/* Minimize - Blue Hover */}
        <button
          onClick={minimize}
          className="h-full w-12 flex items-center justify-center text-gray-400 hover:bg-cyan-900/80 hover:text-cyan-300 transition-all duration-200 group"
          title="最小化"
        >
          <Minus size={16} className="group-hover:drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]" />
        </button>

        {/* Maximize/Restore - Yellow Hover */}
        <button
          onClick={toggleMaximize}
          className="h-full w-12 flex items-center justify-center text-gray-400 hover:bg-yellow-900/80 hover:text-yellow-300 transition-all duration-200 group"
          title={isMaximized ? "向下还原" : "最大化"}
        >
          {isMaximized ? (
            <Copy size={14} className="group-hover:drop-shadow-[0_0_5px_rgba(250,204,21,0.8)] rotate-180" />
          ) : (
            <Square size={14} className="group-hover:drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]" />
          )}
        </button>

        {/* Close - Red Hover - Touches Right Edge */}
        <button
          onClick={close}
          className="h-full w-12 flex items-center justify-center text-gray-400 hover:bg-red-600 hover:text-white transition-all duration-200 group"
          title="关闭"
        >
          <X size={16} className="group-hover:rotate-90 transition-transform duration-300" />
        </button>
      </div>
    </div>
  );
}
