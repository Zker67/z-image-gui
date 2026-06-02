import { useState, useEffect } from 'react';
import { Copy, Check, Clock, Maximize, Layers, Dices } from 'lucide-react';
import { GenerationAnimate } from './GenerationAnimate';

// --- Types (组件属性定义) ---
interface GenerationHUDProps {
  isVisible: boolean; // 控制HUD是否显示的开关
  params: {
    prompt?: string;        // 正面提示词
    negative_prompt?: string; // 负面提示词
    width?: number;         // 图片宽度
    height?: number;        // 图片高度
    steps?: number;         // 迭代步数
    num_inference_steps?: number; // (兼容性字段) 迭代步数
    seed?: number | string; // 随机种子
  };
  startTime?: number;       // 开始生成的时间戳 (用于计算耗时)
  onCopyPrompt: () => void; // 复制正面提示词的回调
  onCopyNegative: () => void;// 复制负面提示词的回调
}

/**
 * GenerationHUD - 全息生成状态显示面板
 * 
 * 这是一个覆盖在生成区域上方的 HUD (Head-Up Display)。
 * 它展示了当前的生成参数、实时耗时以及一个炫酷的 3D 全息水晶核心动画。
 */
export function GenerationHUD({ isVisible, params, startTime, onCopyPrompt, onCopyNegative }: GenerationHUDProps) {

  // --- Local State (本地状态) ---
  const [promptCopied, setPromptCopied] = useState(false); // 控制正面提示词复制成功的图标反馈
  const [negCopied, setNegCopied] = useState(false);       // 控制负面提示词复制成功的图标反馈
  const [elapsed, setElapsed] = useState(0);              // 记录生成已过去的毫秒数


  // --- Timer Logic (计时器逻辑) ---
  // 当 HUD 可见且有开始时间时，每 50ms 更新一次耗时
  useEffect(() => {
    if (isVisible && startTime) {
      const interval = setInterval(() => {
        setElapsed(Date.now() - startTime);
      }, 50);
      return () => clearInterval(interval);
    } else {
      setElapsed(0); // 重置计时
    }
  }, [isVisible, startTime]);

  // --- Auto-Reset Copy Feedback (自动重置复制反馈) ---
  // 2秒后将"对钩"图标变回"复制"图标
  useEffect(() => {
    if (promptCopied) {
      const timer = setTimeout(() => setPromptCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [promptCopied]);

  useEffect(() => {
    if (negCopied) {
      const timer = setTimeout(() => setNegCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [negCopied]);

  // 如果不可见，不渲染任何 DOM
  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 z-10 flex flex-col font-mono text-cp-yellow animate-in fade-in duration-300 overflow-hidden pb-0 select-none bg-transparent">

      {/* --- Global Scanlines (全局扫描线背景) --- */}
      {/* 使用 mix-blend-overlay 创建 CRT 风格的纹理，增强赛博朋克感 */}
      <div className="absolute inset-0 pointer-events-none z-50 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] bg-[length:100%_4px,3px_100%] opacity-10 mix-blend-overlay"></div>

      {/* --- Top Bar Area (顶部状态栏) --- */}
      <div className="w-full relative z-20 shrink-0 pt-4 px-6 pb-1">
        <div className="flex justify-between items-start">
          {/* 左侧：系统标题 */}
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <div className="w-2 h-4 bg-[#FAFF00] animate-pulse"></div>
              <h2 className="text-xl font-bold font-orbitron tracking-[0.2em] text-white drop-shadow-md">
                SYSTEM PROCESSING
              </h2>
            </div>
            <div className="text-[10px] text-[#FAFF00]/50 tracking-[0.5em] ml-4 mt-1">
              NEURAL COMPOSITION ENGINE
            </div>
          </div>

          {/* 右侧：实时计时器 */}
          <div className="flex items-end flex-col">
            <div className="flex items-center gap-2 text-[#FAFF00]/80 border-b-2 border-[#FAFF00]/20 pb-1 mb-1 relative overflow-hidden">
              {/* 计时器底部的无限加载进度条动画 */}
              <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#FAFF00]/50 animate-progress-indeterminate"></div>
              <Clock size={14} className="animate-spin-slow text-[#FAFF00]" />
              <span className="text-[10px] font-bold font-orbitron tracking-widest text-[#FAFF00] drop-shadow-[0_0_5px_rgba(250,255,0,0.5)]">生成耗时</span>
            </div>
            <div className="font-mono text-3xl font-bold text-white tabular-nums tracking-wider drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
              {(elapsed / 1000).toFixed(2)}<span className="text-sm ml-1 text-[#FAFF00]/60 font-orbitron">s</span>
            </div>
          </div>
        </div>
      </div>

      {/* --- MAIN CENTER + BOTTOM LAYOUT (中间核心区域 + 底部卡片) --- */}
      <div className="relative z-20 w-full flex-1 flex flex-col items-center justify-end px-8 pb-6 min-h-0">

        {/* === LIGHTNING CORE VISUALIZATION (Flex Layout - Old Positioning) === */}
        {/* Reverted to flex-1 to push center upwards. Added min-h-0 to allow shrinking. z-0 to underlay prompts. */}
        <div className="flex-1 flex items-center justify-center w-full relative min-h-0 z-0">
          <GenerationAnimate />
        </div>

        {/* === 3. PARALLEL BOTTOM PROMPTS (两侧提示词卡片) === */}
        {/* 提示词卡片保持在 z-20，覆盖在动画之上 */}
        <div className="relative w-full max-w-6xl h-[120px] shrink-0 flex gap-6 z-20 mt-4">

          {/* Energy Tethers (能量连接线 SVG) */}
          <div className="absolute bottom-full left-0 w-full h-32 pointer-events-none opacity-40">
            <svg className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="tether-grad" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="100%" stopColor="rgba(0, 240, 255, 0.4)" />
                </linearGradient>
                <linearGradient id="tether-grad-red" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="100%" stopColor="rgba(255, 0, 50, 0.4)" />
                </linearGradient>
              </defs>
              {/* 连接核心到各卡片的虚线 */}
              <path d="M 500 -50 C 500 0, 100 0, 100 120" stroke="url(#tether-grad)" fill="none" strokeWidth="1" strokeDasharray="4 4" className="animate-pulse" vectorEffect="non-scaling-stroke" />
              <path d="M 500 -50 C 500 0, 900 0, 900 120" stroke="url(#tether-grad-red)" fill="none" strokeWidth="1" strokeDasharray="4 4" className="animate-pulse" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>

          {/* Positive Card (正面提示词卡片) */}
          <div className="flex-1 relative group/prompt flex flex-col min-w-0 transition-colors">
            {/* 卡片背景与悬停特效 */}
            <div className="absolute inset-0 bg-transparent border-transparent shadow-none group-hover/prompt:bg-black/60 group-hover/prompt:backdrop-blur-md transition-all duration-300 pointer-events-none"></div>
            {/* 角标装饰 - 默认 opacity-0, hover 时显示 */}
            <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cp-blue opacity-0 group-hover/prompt:opacity-100 transition-opacity"></div>

            <div className="absolute inset-0 border border-cp-blue/0 group-hover/prompt:border-cp-blue/40 group-hover/prompt:shadow-[0_0_15px_rgba(0,240,255,0.2)] transition-all duration-300 pointer-events-none rounded-sm"></div>
            {/* 底部进度条式装饰 */}
            <div className="absolute bottom-0 left-0 h-[2px] bg-cp-blue shadow-[0_0_15px_#00F0FF] w-0 group-hover/prompt:w-full transition-all duration-500 ease-out z-10"></div>

            <div className="relative p-3 flex flex-col h-full overflow-hidden">
              <div className="flex justify-between items-center mb-1 border-b border-transparent group-hover/prompt:border-cp-blue/20 pb-1 shrink-0 opacity-50 group-hover/prompt:opacity-100 transition-opacity">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-cp-blue shadow-[0_0_5px_rgba(0,240,255,0.8)]"></div>
                  <span className="text-[10px] font-bold font-orbitron text-cp-blue tracking-widest">正面提示词 (PROMPT)</span>
                </div>
                {/* 复制按钮 */}
                <button onClick={(e) => { e.stopPropagation(); onCopyPrompt(); setPromptCopied(true); }} className="p-1 hover:bg-cp-blue/20 text-cp-blue hover:text-white transition-all rounded">
                  {promptCopied ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </div>
              {/* 滚动内容区 */}
              <div className="font-mono text-sm text-cp-blue/90 leading-relaxed tracking-wide select-text overflow-hidden group-hover/prompt:overflow-y-auto pr-1 opacity-60 group-hover/prompt:opacity-100 transition-opacity duration-300 scrollbar-thin scrollbar-thumb-cp-blue/20">
                {params.prompt || '等待输入...'}
              </div>
            </div>
          </div>

          {/* Negative Card (负面提示词卡片) */}
          <div className="flex-1 relative group/neg flex flex-col min-w-0 transition-colors">
            <div className="absolute inset-0 bg-transparent border-transparent shadow-none group-hover/neg:bg-black/60 group-hover/neg:backdrop-blur-md transition-all duration-300 pointer-events-none"></div>
            {/* 角标装饰 - 默认 opacity-0, hover 时显示 */}
            <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cp-red opacity-0 group-hover/neg:opacity-100 transition-opacity"></div>

            <div className="absolute inset-0 border border-cp-red/0 group-hover/neg:border-cp-red/40 group-hover/neg:shadow-[0_0_15px_rgba(255,0,50,0.2)] transition-all duration-300 pointer-events-none rounded-sm"></div>
            <div className="absolute bottom-0 right-0 h-[2px] bg-cp-red shadow-[0_0_15px_#FF0033] w-0 group-hover/neg:w-full transition-all duration-500 ease-out z-10"></div>
            <div className="relative p-3 flex flex-col h-full overflow-hidden">
              <div className="flex justify-between items-center mb-1 border-b border-transparent group-hover/neg:border-cp-red/20 pb-1 shrink-0 opacity-50 group-hover/neg:opacity-100 transition-opacity">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-cp-red shadow-[0_0_5px_rgba(255,0,0,0.8)]"></div>
                  <span className="text-[10px] font-bold font-orbitron text-cp-red tracking-widest">负面提示词 (NEGATIVE)</span>
                </div>
                <button onClick={(e) => { e.stopPropagation(); onCopyNegative(); setNegCopied(true); }} className="p-1 hover:bg-cp-red/20 text-cp-red hover:text-white transition-all rounded">
                  {negCopied ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </div>
              <div className="font-mono text-sm text-cp-red/90 leading-relaxed tracking-wide select-text overflow-hidden group-hover/neg:overflow-y-auto pr-1 opacity-60 group-hover/neg:opacity-100 transition-opacity duration-300 scrollbar-thin scrollbar-thumb-cp-red/20">
                {params.negative_prompt}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* --- Bottom Status Bar (底部状态栏) --- */}
      <div className="relative z-20 w-full shrink-0 border-t border-b border-[#FAFF00]/30 bg-black/40 backdrop-blur-lg shadow-[0_0_30px_rgba(0,0,0,0.5)] py-3">
        {/* 动态扫描光游走效果 */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(250,255,0,0.05)_50%,transparent_100%)] w-full h-full animate-[scan_3s_linear_infinite] pointer-events-none"></div>
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#FAFF00]/50 to-transparent"></div>

        <div className="flex justify-evenly items-center max-w-4xl mx-auto relative z-10">

          {/* Status: Dimensions */}
          <div className="flex flex-col items-center gap-1 group/stat">
            <div className="flex items-center gap-1.5 opacity-60 group-hover/stat:opacity-100 transition-opacity">
              <Maximize size={10} className="text-[#FAFF00]" />
              <span className="text-[9px] text-[#FAFF00] font-bold font-orbitron uppercase tracking-widest">图片尺寸</span>
            </div>
            {/* 修改：字体颜色改为 text-[#FAFF00] 以匹配左侧栏风格 */}
            <span className="text-[#FAFF00] font-orbitron font-bold text-sm tracking-widest drop-shadow-[0_0_5px_rgba(250,255,0,0.3)]">
              {params.width || '?'} <span className="text-gray-600 mx-0.5">x</span> {params.height || '?'}
            </span>
          </div>
          <div className="h-6 w-[1px] bg-[#FAFF00]/20"></div>

          {/* Status: Steps */}
          <div className="flex flex-col items-center gap-1 group/stat">
            <div className="flex items-center gap-1.5 opacity-60 group-hover/stat:opacity-100 transition-opacity">
              <Layers size={10} className="text-green-500" />
              <span className="text-[9px] text-green-500 font-bold font-orbitron uppercase tracking-widest">采样步数</span>
            </div>
            <span className="text-green-400 font-orbitron font-bold text-sm tracking-widest">
              {params.steps || params.num_inference_steps || 9}
            </span>
          </div>

          <div className="h-6 w-[1px] bg-green-500/20"></div>

          {/* Status: Seed */}
          <div className="flex flex-col items-center gap-1 group/stat">
            <div className="flex items-center gap-1.5 opacity-60 group-hover/stat:opacity-100 transition-opacity">
              <Dices size={10} className="text-green-500" />
              <span className="text-[9px] text-green-500 font-bold font-orbitron uppercase tracking-widest">随机种子</span>
            </div>
            <span className="text-green-400 font-orbitron font-bold text-sm tracking-widest">
              {params.seed || '随机'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}