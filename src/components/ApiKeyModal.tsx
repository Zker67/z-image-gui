import { useState, useEffect } from 'react';
import { Key, ExternalLink, Save, AlertTriangle, X } from 'lucide-react';
import { openUrl } from '@tauri-apps/plugin-opener';

interface ApiKeyModalProps {
  isOpen: boolean;
  onSave: (key: string) => void;
  onClose: () => void;
}

export function ApiKeyModal({ isOpen, onSave, onClose }: ApiKeyModalProps) {
  const [inputKey, setInputKey] = useState('');

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOpenLink = async () => {
    try {
      await openUrl('https://ai.gitee.com/serverless-api?model=z-image-turbo');
    } catch (e) {
      console.error('Failed to open link:', e);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-300"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-cp-black border-2 border-cp-yellow w-full max-w-lg p-8 relative shadow-[0_0_50px_rgba(255,215,0,0.2)]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-cp-yellow transition-colors z-20"
        >
          <X size={24} />
        </button>

        {/* Decorative Corners */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cp-yellow"></div>
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cp-yellow"></div>
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cp-yellow"></div>
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cp-yellow"></div>

        {/* Header */}
        <div className="flex items-center gap-3 text-cp-yellow mb-6">
          <AlertTriangle size={32} className="animate-pulse" />
          <h2 className="text-2xl font-orbitron font-bold tracking-widest text-shadow-neon-yellow">
            生成图片需配置 API
          </h2>
        </div>

        {/* Content */}
        <div className="space-y-4 mb-8">
          <div className="bg-cp-yellow/5 border border-cp-yellow/20 p-4 rounded-sm">
            <h3 className="text-cp-yellow font-bold mb-2 flex items-center gap-2">
              <span className="w-1 h-4 bg-cp-yellow"></span>
              服务提供商：Gitee AI Model Ark (模力方舟)
            </h3>
            <p className="text-gray-400 text-sm pl-3 border-l border-gray-700">
              每个 Key 每日可免费生成 <span className="text-white font-bold">100</span> 张图片。
            </p>
          </div>

          <div className="text-gray-300 text-sm space-y-2 font-mono">
            <p className="opacity-80">获取步骤：</p>
            <ol className="list-decimal list-inside space-y-1 pl-2 text-gray-400">
              <li>进入页面登录 Gitee AI</li>
              <li>再次重进页面，点击"API"选项卡</li>
              <li>勾选 "添加令牌为: 内嵌代码"</li>
              <li>复制显示的 API Key</li>
            </ol>
          </div>

          <button
            onClick={handleOpenLink}
            className="text-cp-blue hover:text-white underline underline-offset-4 flex items-center gap-2 text-sm transition-colors group"
          >
            <ExternalLink size={14} />
            <span className="group-hover:translate-x-1 transition-transform">
              前往获取 (GET KEY): ai.gitee.com
            </span>
          </button>
        </div>

        {/* Input & Action */}
        <div className="space-y-4">
          <div className="relative group">
            <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cp-yellow transition-colors" size={18} />
            <input
              type="text"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="在此输入您的 API Key (Enter API Key Here)"
              className="w-full bg-black/50 border border-gray-700 text-white pl-10 pr-4 py-3 focus:outline-none focus:border-cp-yellow focus:shadow-[0_0_15px_rgba(255,215,0,0.3)] transition-all font-mono"
            />
          </div>

          <button
            onClick={() => inputKey.trim() && onSave(inputKey.trim())}
            disabled={!inputKey.trim()}
            className={`w-full py-3 border flex items-center justify-center gap-2 font-orbitron tracking-widest transition-all duration-300
              ${inputKey.trim()
                ? 'bg-cp-yellow/10 border-cp-yellow text-cp-yellow hover:bg-cp-yellow hover:text-black shadow-[0_0_20px_rgba(255,215,0,0.2)]'
                : 'bg-transparent border-gray-800 text-gray-600 cursor-not-allowed'
              }`}
          >
            <Save size={18} />
            确认配置 (CONFIRM)
          </button>
        </div>

        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] text-cp-yellow/50 font-mono tracking-[0.2em] whitespace-nowrap">
          SECURE CONNECTION PROTOCOL // V.2.0.77
        </div>
      </div>
    </div>
  );
}
