/**
 * @file BootSequence.tsx
 * @description 开机引导动画 (BIOS Style)
 * 
 * 模拟复古计算机的启动自检过程。
 * 包含：详细的自检日志滚动、进度条加载、以及完成时的音效。
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useSound } from '../hooks/useSound';

export function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [logs, setLogs] = useState<{ text: string; id: number; color?: string }[]>([]);
  const [progress, setProgress] = useState(0);
  const [systemStatus, setSystemStatus] = useState("初始化中");
  const logContainerRef = useRef<HTMLDivElement>(null);
  const isFinishedRef = useRef(false);
  const { playBootNote, playBootBeep } = useSound();

  // 启动日志数据 (高科技感 + 本地化)
  const allLogs = [
    { text: "BIOS 自检... 完成", color: "text-green-500" },
    { text: "加载系统内核... 完成", color: "text-green-500" },
    { text: "挂载虚拟文件系统... 完成", color: "text-green-500" },
    { text: "初始化神经网络引擎...", color: "text-cp-blue" },
    { text: "分配张量计算核心...", color: "text-cp-yellow" },
    { text: "加载模型权重: z-image-turbo... [已缓存]", color: "text-gray-400" },
    { text: "连接 Z-NET 安全协议...", color: "text-cp-blue" },
    { text: "握手连接建立成功。", color: "text-green-500" },
    { text: "解密用户授权密钥...", color: "text-cp-yellow" },
    { text: "访问权限已确认。", color: "text-green-400 font-bold" },
    { text: "系统就绪。", color: "text-white" }
  ];

  // Peripheral Chips Data (V3 - Wide Tech & Circuit Coords)
  interface ChipData {
    id: string;
    label: string;
    sub: string;
    icon: string;
    top: string;
    left?: string;
    right?: string;
    transform?: string;
    activeAt: number;
    hex: string; // Tech Hex Code
    circuitStart: { x: string; y: string }; // SVG Path Start
  }

  const chips: ChipData[] = [
    { id: 'CPU', label: '神经核心', sub: 'NEURAL', icon: '◈', top: '15%', left: '5%', activeAt: 10, hex: '0xA1', circuitStart: { x: '20%', y: '25%' } },
    { id: 'MEM', label: '显存矩阵', sub: 'VRAM', icon: '▚', top: '15%', right: '5%', activeAt: 25, hex: '0xB2', circuitStart: { x: '80%', y: '25%' } },
    { id: 'GPU', label: '渲染单元', sub: 'RENDER', icon: '❖', top: '45%', left: '5%', activeAt: 45, hex: '0xC3', circuitStart: { x: '22%', y: '50%' } },
    { id: 'NET', label: 'Z-NET 链路', sub: 'NETWORK', icon: '≋', top: '45%', right: '5%', activeAt: 55, hex: '0xD4', circuitStart: { x: '78%', y: '50%' } },
    { id: 'SEC', label: '安全协议', sub: 'SECURITY', icon: '⚿', top: '10%', left: '50%', transform: 'translateX(-50%)', activeAt: 75, hex: '0xE5', circuitStart: { x: '50%', y: '15.5%' } }
  ];

  const handleSkip = useCallback(() => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;
    try { playBootBeep(); } catch { }
    onComplete();
  }, [playBootBeep, onComplete]);

  useEffect(() => {
    let logIndex = 0;
    const logInterval = setInterval(() => {
      if (logIndex < allLogs.length) {
        try { playBootNote(1200 + (Math.random() * 400), 'sine', 0.03); } catch { }
        setLogs(prev => [...prev, { ...allLogs[logIndex], id: Date.now() + logIndex }]);
        logIndex++;
        if (logContainerRef.current) {
          logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
        }
      } else {
        clearInterval(logInterval);
      }
    }, 150);

    const progressInterval = setInterval(() => {
      setProgress(old => {
        if (old >= 100) {
          clearInterval(progressInterval);
          setSystemStatus("在线");
          setTimeout(() => {
            if (isFinishedRef.current) return;
            isFinishedRef.current = true;
            try { playBootBeep(); } catch { }
            onComplete();
          }, 500);
          return 100;
        }
        const increment = Math.random() > 0.7 ? 5 : 1;
        return Math.min(old + increment, 100);
      });
    }, 40);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['Escape', 'Enter', ' '].includes(e.key)) handleSkip();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearInterval(logInterval);
      clearInterval(progressInterval);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleSkip]);

  return (
    <div className="fixed inset-0 bg-black z-[9999] font-mono text-cyan-400 cursor-none overflow-hidden select-none">

      {/* 1. Background Layers */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#05101a_0%,#000_100%)]"></div>
      <div className="absolute inset-0 hud-grid opacity-30 pointer-events-none"></div>
      <div className="absolute inset-0 bg-noise opacity-[0.03] pointer-events-none"></div>

      {/* 1.5 SVG Circuit Layer */}
      <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        {chips.map((chip) => {
          const isActive = progress >= chip.activeAt;
          // Calculate path from chip to center (50% 50%)
          // Simple direct line for now, can be complex path later
          return (
            <line
              key={`line-${chip.id}`}
              x1={chip.circuitStart.x}
              y1={chip.circuitStart.y}
              x2="50%"
              y2="50%"
              className={`transition-all duration-1000 ${isActive ? 'circuit-path-active' : 'circuit-path'}`}
            />
          );
        })}
        {/* Central Hub Circle */}
        <circle cx="50%" cy="50%" r="150" className="fill-none stroke-cyan-500/20 stroke-1" />
      </svg>

      {/* 2. Peripheral Chips (V3 - Wide High-End Bracket Design) */}
      {chips.map((chip) => {
        const isActive = progress >= chip.activeAt;
        return (
          <div
            key={chip.id}
            className={`chip-wrapper transition-all duration-700 ${isActive ? 'opacity-100' : 'opacity-30 grayscale'}`}
            style={{
              top: chip.top,
              left: chip.left,
              right: chip.right,
              transform: chip.transform
            }}
          >
            <div className={`chip-bracket p-4 flex items-center gap-5 ${isActive ? 'chip-active' : ''}`}>
              <div className={`relative w-12 h-12 flex items-center justify-center border border-cyan-500/30 bg-black/20 rounded ${isActive ? 'text-cyan-300' : 'text-cyan-900'}`}>
                <span className="text-2xl font-bold chip-icon">{chip.icon}</span>
                {isActive && <div className="absolute inset-0 bg-cyan-400/10 animate-pulse"></div>}
              </div>

              <div className="flex flex-col flex-1 min-w-[120px]">
                <div className="flex justify-between items-baseline">
                  <span className={`text-lg font-black tracking-widest chip-text transition-colors duration-500 ${isActive ? 'text-white' : 'text-cyan-900'}`}>
                    {chip.label}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-700">{chip.hex}</span>
                </div>

                <span className="text-[9px] tracking-[0.3em] text-cyan-600 font-bold opacity-70 mb-1">
                  {chip.sub} // SYSTEM_AGENCY
                </span>

                {/* Tech Status Bar */}
                <div className="h-1 w-full bg-cyan-900/40 rounded-sm overflow-hidden flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-full flex-1 transition-all duration-300 ${isActive && progress > (chip.activeAt + i * 5) ? 'bg-cyan-400' : 'bg-transparent'}`}
                    ></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* 3. Central Reactor Core (Fixed Absolute Center) */}
      <div
        className="absolute top-1/2 left-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-10"
        style={{ transform: 'translate(-50%, -50%) scale(0.9)' }} // Scaled down to create margin within inner ring
      >
        <div className="absolute w-[450px] h-[450px] border border-cyan-500/10 rounded-full animate-spin-slow pointer-events-none"></div>
        <div className="absolute w-[428px] h-[428px] border border-dashed border-cyan-500/20 rounded-full animate-spin-reverse-slow pointer-events-none hud-ring-dash"></div>
        <div className="absolute w-[225px] h-[225px] bg-cyan-500/5 rounded-full blur-3xl animate-pulse"></div>

        <div className="relative z-20 flex flex-col items-center">
          <h1 className="text-6xl font-black font-orbitron text-white tracking-widest glitch drop-shadow-[0_0_20px_rgba(0,240,255,0.6)]" data-text="Z-OS">
            Z-OS
          </h1>
          <div className="mt-4 flex items-center gap-2">
            {/* Modified: Breathing Dot */}
            <div className={`h-2.5 w-2.5 rounded-full ${systemStatus === '在线' ? 'bg-green-400 shadow-[0_0_10px_#4ade80]' : 'bg-cyan-400 animate-breathe'}`}></div>
            <div className="text-xs font-bold tracking-[0.3em] text-cyan-200 uppercase">{systemStatus}</div>
          </div>

          <div className="mt-8 font-rajdhani text-5xl font-light text-white/90 tabular-nums tracking-tighter">
            {Math.round(progress)}<span className="text-lg opacity-50 ml-1">%</span>
          </div>

          <div className="mt-4 w-48 h-1 bg-cyan-900/30 rounded-full overflow-hidden backdrop-blur-sm border border-cyan-500/20">
            <div
              className="h-full bg-gradient-to-r from-transparent via-cyan-400 to-white shadow-[0_0_10px_#22d3ee]"
              style={{ width: `${progress}%`, transition: 'width 0.1s linear' }}
            ></div>
          </div>
        </div>
      </div>

      {/* 4. Logs */}
      <div className="absolute bottom-12 left-12 z-20 w-80 font-rajdhani">
        <div className="flex items-center gap-2 mb-2 opacity-50">
          <div className="w-1 h-1 bg-cyan-400"></div>
          <div className="text-[10px] tracking-widest uppercase">SYSTEM_LOG // V.2.0.77</div>
          <div className="h-[1px] flex-1 bg-gradient-to-r from-cyan-900 to-transparent"></div>
        </div>
        <div
          ref={logContainerRef}
          className="h-48 overflow-hidden flex flex-col justify-end"
          style={{ maskImage: 'linear-gradient(to bottom, transparent, black 20%)' }}
        >
          {logs.filter(l => l.text).slice(-6).map((log) => (
            <div key={log.id} className="text-sm py-1 animate-in slide-in-from-left-4 fade-in duration-300">
              <span className="text-cyan-600 mr-2 text-[10px] opacity-60">
                {new Date(log.id).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
              <span className={`${log.color || 'text-cyan-300'} drop-shadow-[0_0_5px_rgba(0,240,255,0.4)]`}>
                {log.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 5. Decorative Corners / Skip */}
      <div className="fixed top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-cyan-500/50 rounded-tl-lg pointer-events-none"></div>
      <div className="fixed top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-cyan-500/50 rounded-tr-lg pointer-events-none"></div>
      <div className="fixed bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-cyan-500/50 rounded-bl-lg pointer-events-none"></div>
      <div className="fixed bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-cyan-500/50 rounded-br-lg pointer-events-none"></div>

      <div className="absolute bottom-10 right-10 z-30">
        <button
          onClick={handleSkip}
          className="group flex items-center gap-3 px-6 py-2 bg-black/40 border border-cyan-900/50 text-cyan-500/60 hover:text-white hover:border-cyan-400 hover:bg-cyan-900/20 transition-all duration-300 backdrop-blur-sm"
        >
          <span className="text-[10px] tracking-[0.2em] font-bold group-hover:drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]">按空格或ESC可以跳过动画</span>
          <div className="w-1.5 h-1.5 bg-cyan-800 group-hover:bg-cyan-400 rotate-45 transition-colors"></div>
        </button>
      </div>
    </div>
  );
}
