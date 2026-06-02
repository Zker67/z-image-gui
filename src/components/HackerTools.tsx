/**
 * @file HackerTools.tsx
 * @description 黑客工具箱与提示词助手
 * 
 * 包含：
 * 1. 提示词助手 (PROMPT_TOOLS): 推荐的提示词网站链接。
 * 2. 在线生图节点 (ONLINE_GENERATORS): 其他 AI 生图服务的快捷入口。
 */

import { ExternalLink, Cpu, Globe, Zap, Database, Hash, Command, Network } from 'lucide-react';
// @ts-ignore
import { openUrl } from '@tauri-apps/plugin-opener';
import { HoloCard } from './HoloCard';

// 推荐提示词工具列表
const PROMPT_TOOLS = [
  { name: 'Banana Pro Gallery', url: 'https://glidea.github.io/banana-prompt-quicker/#gallery', desc: '高效提示词库' },
  { name: 'AI Art Pics', url: 'https://aiart.pics/', desc: '艺术灵感源' },
  { name: 'Awesome Prompt', url: 'https://opennana.com/awesome-prompt-gallery/', desc: '精选提示词集' },
  { name: 'Nano Banana', url: 'https://nanobananamaker.com/zh', desc: '提示词生成器' },
  { name: 'MuseT Pro', url: 'https://muset-ai.github.io/awesome-nano-banana-pro/', desc: '专业级工具集' },
  { name: 'YouMind Prompts', url: 'https://youmind.com/zh-CN/nano-banana-pro-prompts', desc: '创意提示词网站' }
];

const ONLINE_GENERATORS = [
  { name: 'Z Image Turbo', url: 'https://huggingface.co/spaces/Tongyi-MAI/Z-Image-Turbo', desc: 'Huggingface space（需要账号，不限 nsfw）', icon: Zap },
  { name: 'Peinture', url: 'https://peinture.9th.xyz', desc: 'Linux Do 社区子言开发的生图前端，调用 Huggingface', icon: Globe },
  { name: 'ModelSpace', url: 'https://www.modelscope.cn/aigc/imageGeneration?tab=default', desc: '魔搭社区（需要登录，每日限额 100张，禁止 nsfw）', icon: Database },
  { name: 'Z-Image Run', url: 'https://zimage.run/zh', desc: '无限免费，速度较慢，不限 nsfw', icon: Hash },
  { name: 'RyanAI', url: 'https://ryanai.org/', desc: 'Linux Do 社区 RyanVan建立的公益站，每日限20张', icon: Cpu },
  { name: 'zenith-image-generator', url: 'https://zenith-image-generator.pages.dev', desc: 'Linux Do 社区 Dao WuMing 开发的生图前端，调用 gitee 和 huggingface', icon: Network },
];

import { useSound } from '../hooks/useSound';

export interface HackerToolsProps {
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function HackerTools({ onShowToast }: HackerToolsProps) {
  const { playGlitchHover } = useSound();

  const handleOpen = async (url: string) => {
    try {
      await openUrl(url);
      onShowToast("已使用默认浏览器打开网页");
    } catch (e) {
      console.error("Failed to open URL:", e);
      window.open(url, '_blank');
      onShowToast("已使用默认浏览器打开网页");
    }
  };

  return (
    <div className="h-full w-full bg-obsidian-glass p-6 overflow-y-auto custom-scrollbar relative flex flex-col items-center">
      {/* Background Matrix/Grid - CLEANED for transparency
          Removed carbon fiber and heavy gradients to let MatrixRain show through.
       */}


      {/* Main Container */}
      <div className="w-full max-w-7xl pt-8 space-y-12 pb-20 z-10">

        {/* Header Section Removed */}

        {/* Section 1: Prompt Injection (Grid Layout) */}
        <div>
          <div className="flex items-center gap-3 mb-6 relative group w-fit">
            <div className="absolute -left-4 w-1 h-full bg-cp-blue opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <Command className="text-cp-blue w-5 h-5" />
            <h3 className="text-xl font-bold font-orbitron tracking-wider text-gray-200 group-hover:text-cp-blue transition-colors">
              提示词注入 (PROMPT_INJECTION)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROMPT_TOOLS.map((tool, idx) => (
              <div
                key={idx}
                onClick={() => handleOpen(tool.url)}
                className="relative group cursor-pointer"
              >
                <HoloCard className="h-full hover:border-cp-blue/60 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,240,255,0.2)] bg-black/40 backdrop-blur-md">
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-cp-blue/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagonal-stripes.png')] opacity-0 group-hover:opacity-10 transition-opacity"></div>

                  {/* Animated Corner */}
                  <div className="absolute top-0 right-0 w-0 h-0 border-t-[2px] border-r-[2px] border-cp-blue transition-all duration-300 group-hover:w-4 group-hover:h-4 opacity-0 group-hover:opacity-100"></div>

                  <div className="relative z-10 flex flex-col gap-2 p-1">
                    <div className="flex justify-between items-start">
                      <span className="font-rajdhani font-bold text-lg text-gray-100 group-hover:text-cp-blue transition-colors group-hover:drop-shadow-[0_0_5px_rgba(0,240,255,0.8)]">
                        {tool.name}
                      </span>
                      <ExternalLink size={14} className="text-gray-600 group-hover:text-cp-blue transition-colors mt-1" />
                    </div>
                    <span className="text-xs font-mono text-gray-500 group-hover:text-gray-300 transition-colors border-l-2 border-gray-800 group-hover:border-cp-blue pl-2">
                      {tool.desc}
                    </span>
                  </div>
                </HoloCard>
              </div>
            ))}
          </div>
        </div>


        {/* Section 2: Remote Resources (List/Card Layout) */}
        <div>
          <div className="flex items-center gap-3 mb-6 relative group w-fit">
            <div className="absolute -left-4 w-1 h-full bg-cp-red opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <Globe className="text-cp-red w-5 h-5" />
            <h3 className="text-xl font-bold font-orbitron tracking-wider text-gray-200 group-hover:text-cp-red transition-colors">
              远程节点 (REMOTE_NODES)
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {ONLINE_GENERATORS.map((site, idx) => (
              <div
                key={idx}
                onClick={() => handleOpen(site.url)}
                onMouseEnter={playGlitchHover}
                className="group relative cursor-pointer"
              >
                {/* Custom Tech Card Structure for Remote Nodes */}
                <div className="absolute inset-0 bg-cp-red/5 skew-x-[-2deg] scale-[0.98] translate-x-1 translate-y-1 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none"></div>

                <div className="relative h-full bg-black/60 border border-gray-800 hover:border-cp-red/60 p-5 transition-all duration-300 clip-path-tech flex items-start gap-4 hover:bg-black/80 overflow-hidden">

                  {/* Icon Box */}
                  <div className="w-12 h-12 flex items-center justify-center bg-gray-900 border border-gray-800 group-hover:border-cp-red group-hover:bg-cp-red/10 transition-colors rounded-sm shrink-0">
                    <site.icon className="text-gray-500 group-hover:text-cp-red transition-all duration-300 w-6 h-6 group-hover:scale-110 group-hover:drop-shadow-[0_0_8px_rgba(255,50,50,0.8)]" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-orbitron font-bold text-gray-200 group-hover:text-white truncate pr-2 group-hover:glitch" data-text={site.name}>
                        {site.name}
                      </h4>
                      <div className="text-[9px] font-mono text-gray-600 border border-gray-800 px-1.5 py-0.5 rounded uppercase group-hover:text-cp-red group-hover:border-cp-red/30 transition-colors">
                        EXT_NODE
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 font-mono group-hover:text-gray-400 line-clamp-1 border-t border-gray-800/50 pt-2 mt-1 group-hover:border-cp-red/30 transition-colors">
                      {site.desc}
                    </p>
                  </div>

                  {/* Hover Scanline */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cp-red/10 to-transparent w-full h-[200%] -translate-y-[50%] group-hover:translate-y-[50%] transition-transform duration-1000 ease-in-out opacity-0 group-hover:opacity-100 pointer-events-none"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Footer Status Line - Fixed at bottom or flow at end */}
      <div className="w-full text-center py-8 opacity-40 hover:opacity-100 transition-opacity duration-500">
        <div className="flex items-center justify-center gap-4 text-[10px] font-mono text-cp-blue tracking-[0.3em]">
          <span className="hidden md:inline">ENCRYPTED_CHANNEL: TLS_1.3</span>
          <div className="w-1 h-1 bg-current rounded-full"></div>
          <span>NO_LOGS_DETECTED</span>
          <div className="w-1 h-1 bg-current rounded-full"></div>
          <span>ANONYMITY: 100%</span>
        </div>
        <div className="mt-2 text-[9px] text-gray-600 font-rajdhani">
          SYSTEM_INTEGRITY_VERIFIED // Z-IMAGE PROTOCOL V2
        </div>
      </div>

      <style>{`
        .clip-path-tech {
            clip-path: polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%);
        }
        .shadow-cyan {
            text-shadow: 0 0 10px rgba(0,240,255,0.5);
        }
      `}</style>
    </div>
  );
}
