import { useRef, useEffect, useState } from 'react';
import {
  Terminal, Power, Layers, Zap, Server,
  HelpCircle, Settings, Copy, Scissors, Clipboard,
  Trash2, Star, RefreshCw, Save, FolderOpen, MousePointer2
} from 'lucide-react';

export type ContextMenuType = 'general' | 'input' | 'image';

export interface ContextMenuProps {
  x: number;
  y: number;
  type: ContextMenuType;
  onClose: () => void;
  onAction: (action: string) => void;
  // Specific states for logic checks
  currentTab?: 'create' | 'gallery' | 'hacker' | 'service';
  isImgStarred?: boolean;
}

export function CyberpunkContextMenu({ x, y, type, onClose, onAction, currentTab, isImgStarred }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Initial animation frame
    requestAnimationFrame(() => setIsVisible(true));

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    // Close on any click or scroll
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', onClose, true);
    window.addEventListener('resize', onClose);

    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', onClose, true);
      window.removeEventListener('resize', onClose);
    };
  }, [onClose]);

  // Handle ESC key with priority
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onClose();
      }
    };

    // Always attach capture listener to intercept ESC before others
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [onClose]);

  // Adjust position to stay in viewport
  const style = {
    top: Math.min(y, window.innerHeight - 300),
    left: Math.min(x, window.innerWidth - 200),
  };



  const MenuItem = ({ icon: Icon, label, action, danger = false, disabled = false, active = false }: any) => {
    const dangerClass = danger
      ? 'text-red-400 hover:bg-red-500/10 hover:border-red-500 hover:text-red-300'
      : 'text-gray-300 hover:bg-cp-blue/10 hover:border-cp-blue hover:text-cp-blue hover:shadow-[0_0_15px_rgba(0,240,255,0.2)_inset]';

    const iconColorClass = danger
      ? ''
      : active
        ? 'text-cp-yellow fill-current group-hover:text-cp-yellow'
        : 'text-gray-400 group-hover:text-cp-blue';

    return (
      <button
        onClick={() => {
          if (!disabled) {
            onAction(action);
            onClose();
          }
        }}
        disabled={disabled}
        className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium font-orbitron tracking-wider transition-all duration-200 border-l-2 border-transparent
          ${disabled ? 'opacity-30 cursor-not-allowed' : dangerClass}
          text-left group relative overflow-hidden
        `}
      >
        {!disabled && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-shine pointer-events-none" />
        )}
        <Icon size={16} className={`relative z-10 group-hover:scale-110 transition-transform ${iconColorClass}`} />
        <span className="relative z-10">{label}</span>
      </button>
    );
  };

  const Separator = () => <div className="h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent my-1" />;

  return (
    <div
      ref={menuRef}
      style={style}
      className={`fixed z-[100000] min-w-[140px] w-auto bg-[#050508]/75 backdrop-blur-md border border-cp-blue/20 shadow-[0_10px_40px_rgba(0,0,0,0.9),0_0_20px_rgba(0,240,255,0.1)] rounded-sm flex flex-col py-2 transition-all duration-200 origin-top-left
        ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
      `}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Decorative Corner */}
      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cp-blue/50 rounded-tr-sm pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cp-yellow/50 rounded-bl-sm pointer-events-none"></div>

      {type === 'input' && (
        <>
          <div className="px-4 py-1 text-[10px] text-gray-500 font-mono mb-1">文本操作</div>
          {/* Note: In browser context, programmatic Copy/Paste is limited. We often rely on focused element. */}
          <MenuItem icon={MousePointer2} label="全选" action="select_all" />
          <MenuItem icon={Copy} label="复制" action="copy" />
          <MenuItem icon={Scissors} label="剪切" action="cut" />
          <MenuItem icon={Clipboard} label="粘贴" action="paste" />
        </>
      )}

      {type === 'image' && (
        <>
          <div className="px-4 py-1 text-[10px] text-gray-500 font-mono mb-1">图片操作</div>
          <MenuItem icon={Copy} label="复制图片" action="img_copy" />
          <MenuItem icon={Save} label="另存为" action="img_save" />
          <MenuItem icon={RefreshCw} label="复用参数" action="img_reuse" />
          <MenuItem
            icon={Star}
            label={isImgStarred ? "取消收藏" : "收藏"}
            action="img_star"
            active={isImgStarred}
          />
          <Separator />
          <MenuItem icon={FolderOpen} label="打开位置" action="img_locate" />
          <MenuItem icon={Trash2} label="删除" action="img_delete" danger />
        </>
      )}

      {type === 'general' && (
        <>
          <div className="px-4 py-1 text-[10px] text-gray-500 font-mono mb-1">系统导航</div>
          <MenuItem
            icon={Zap}
            label="神经中枢"
            action="nav_create"
            disabled={currentTab === 'create'}
          />
          <MenuItem
            icon={Layers}
            label="数据仓库"
            action="nav_gallery"
            disabled={currentTab === 'gallery'}
          />
          <MenuItem
            icon={Server}
            label="网络矩阵"
            action="nav_service"
            disabled={currentTab === 'service'}
          />
          <MenuItem
            icon={Terminal}
            label="黑客指令"
            action="nav_hacker"
            disabled={currentTab === 'hacker'}
          />
          <Separator />
          <div className="px-4 py-1 text-[10px] text-gray-500 font-mono mb-1">系统选项</div>
          <MenuItem icon={HelpCircle} label="操作指南" action="sys_help" />
          <MenuItem icon={Settings} label="系统设置" action="sys_settings" />
          <Separator />
          <MenuItem icon={Power} label="退出系统" action="app_quit" danger />
        </>
      )}
    </div>
  );
}
