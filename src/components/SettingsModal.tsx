/**
 * @file SettingsModal.tsx
 * @description 设置模态框组件
 * 
 * 提供应用程序的全局设置界面，包括：
 * - API 密钥配置
 * - 图片保存路径设置
 * - 默认生成参数 (尺寸、Steps 等)
 * - 开机动画与音效的开关
 */

import { useState, useEffect, useRef, ReactNode } from 'react';
import { X, Save, RotateCcw, Folder, Info, Zap, Volume2, Eye, EyeOff } from 'lucide-react';
import { open } from '@tauri-apps/plugin-dialog';
import { openUrl } from '@tauri-apps/plugin-opener';
import { DefaultGenerationParams } from '../lib/config';
import { ASPECT_RATIOS, SCALES } from '../lib/constants';
import { createPortal } from 'react-dom';
import { CyberInputNumber } from './CyberInputNumber';
import { CyberDropdown } from './CyberDropdown';

interface SettingsModalProps {
  isOpen: boolean;          // 是否显示
  onClose: () => void;      // 关闭回调
  apiKey: string;           // 当前 API Key
  // 保存设置回调
  onSave: (key: string, path: string, defaultParams: DefaultGenerationParams, skipBoot: boolean, soundEnabled: boolean) => void;
  savePath: string;         // 当前保存路径
  defaultParams?: DefaultGenerationParams; // 当前默认参数
  skipBoot?: boolean;       // 是否跳过开机动画
  soundEnabled?: boolean;   // 是否启用音效
}

// Reusing Tooltip component (or defining a local one if not exported)
const Tooltip = ({ text }: { text: ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setCoords({
        top: rect.top - 10,
        left: rect.left + rect.width / 2
      });
      setVisible(true);
    }
  };

  return (
    <>
      <div
        ref={triggerRef}
        className="inline-block ml-1 relative cursor-help"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setVisible(false)}
      >
        <Info size={14} className="text-gray-500 hover:text-cp-yellow transition-colors" />
      </div>
      {visible && createPortal(
        <div
          className="fixed pointer-events-none z-[9999] w-max max-w-[90vw] p-3 bg-black border border-cp-yellow text-xs text-cp-yellow shadow-[0_0_20px_rgba(0,0,0,0.8)] whitespace-pre-wrap"
          style={{
            top: coords.top,
            left: coords.left,
            transform: 'translate(-50%, -100%)'
          }}
        >
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-cp-yellow"></div>
        </div>,
        document.body
      )}
    </>
  );
};

export function SettingsModal({ isOpen, onClose, apiKey, onSave, savePath, defaultParams, skipBoot: propsSkipBoot, soundEnabled: propsSoundEnabled }: SettingsModalProps) {
  const [localKey, setLocalKey] = useState(apiKey);
  const [localPath, setLocalPath] = useState(savePath);
  const [localSkipBoot, setLocalSkipBoot] = useState(false);

  const [localSoundEnabled, setLocalSoundEnabled] = useState(true);
  const [showKey, setShowKey] = useState(false);

  // Default Params State
  const [defPrompt, setDefPrompt] = useState('');
  const [defNegativePrompt, setDefNegativePrompt] = useState('');
  const [defSeed, setDefSeed] = useState<number | ''>('');

  const [defSteps, setDefSteps] = useState(9);
  const [defW, setDefW] = useState(1024);
  const [defH, setDefH] = useState(1024);

  // UI State for selection
  const [selectedRatio, setSelectedRatio] = useState<string>('1:1');
  const [selectedScale, setSelectedScale] = useState<string>('1024');

  useEffect(() => {
    setLocalKey(apiKey);
    setLocalPath(savePath);
    if (defaultParams) {
      setDefPrompt(defaultParams.prompt);
      setDefNegativePrompt(defaultParams.negative_prompt || '');
      setDefSteps(defaultParams.steps);
      setDefW(defaultParams.width);
      setDefH(defaultParams.height);
      setDefSeed(defaultParams.seed ?? '');

      // Trigger preset check
      checkMatchingPreset(defaultParams.width, defaultParams.height);
    }
    if (typeof propsSkipBoot !== 'undefined') {
      setLocalSkipBoot(propsSkipBoot);
    }
    if (typeof propsSoundEnabled !== 'undefined') {
      setLocalSoundEnabled(propsSoundEnabled);
    }
  }, [apiKey, savePath, defaultParams, propsSkipBoot, propsSoundEnabled, isOpen]);

  const checkMatchingPreset = (w: number, h: number) => {
    // 1. Determine Scale
    let currentScaleVal = w >= h ? w : h;
    let foundScale = SCALES.find(s => s.value === currentScaleVal);

    // 2. Determine Ratio
    const currentRatio = w / h;

    // Find closest ratio
    let foundRatio = ASPECT_RATIOS.find(r => {
      const targetR = r.w / r.h;
      return Math.abs(currentRatio - targetR) < 0.01;
    });

    if (foundScale && foundRatio) {
      setSelectedRatio(foundRatio.label);
      setSelectedScale(foundScale.value.toString());
    } else {
      setSelectedRatio('custom');
      setSelectedScale('custom');
    }
  };

  // Handle Dropdown Logic
  useEffect(() => {
    if (!isOpen || !selectedRatio || !selectedScale || selectedRatio === 'custom' || selectedScale === 'custom') return;

    const scaleVal = parseInt(selectedScale);
    const ratioObj = ASPECT_RATIOS.find(r => r.label === selectedRatio);

    if (ratioObj && !isNaN(scaleVal)) {
      let newW, newH;
      const ratioVal = ratioObj.w / ratioObj.h;

      if (ratioObj.w >= ratioObj.h) {
        newW = scaleVal;
        newH = Math.round(scaleVal / ratioVal / 8) * 8;
      } else {
        newH = scaleVal;
        newW = Math.round(scaleVal * ratioVal / 8) * 8;
      }

      // Only update if different
      if (newW !== defW || newH !== defH) {
        setDefW(newW);
        setDefH(newH);
      }
    }
  }, [selectedRatio, selectedScale]); // Don't include isOpen to avoid resets

  const handleManualResize = (type: 'w' | 'h', val: number) => {
    let newW = defW;
    let newH = defH;

    if (type === 'w') newW = val;
    else newH = val;

    setDefW(newW);
    setDefH(newH);
    checkMatchingPreset(newW, newH);
  };

  const handleSelectPath = async () => {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        defaultPath: localPath || undefined,
      });
      if (selected) {
        setLocalPath(selected as string);
      }
    } catch (err) {
      console.error('Failed to open dialog:', err);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(localKey, localPath, {
      prompt: defPrompt,
      negative_prompt: defNegativePrompt,
      width: defW,
      height: defH,
      steps: defSteps,
      batch_size: 1,
      seed: defSeed
    }, localSkipBoot, localSoundEnabled);
    onClose();
  };

  const handleResetPath = () => {
    setLocalPath('');
  };

  return (
    <div
      className="fixed inset-0 z-[20000] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      {/* Changed to max-w-4xl for wider "banner" look and grid layout */}
      <div
        className="bg-gradient-to-b from-[#12121a]/95 to-[#050508]/95 backdrop-blur-xl border-2 border-cp-yellow w-full max-w-4xl p-6 cp-card relative shadow-[0_0_50px_rgba(252,238,10,0.2),inset_0_0_20px_rgba(252,238,10,0.05)] max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >

        <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-2">
          <h2 className="text-xl font-orbitron font-bold text-cp-yellow flex items-center gap-2">
            <span className="w-2 h-2 bg-cp-yellow animate-pulse"></span> 系统设置 (SYSTEM CONFIG)
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* LEFT COLUMN: System Essentials */}
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-white border-l-2 border-cp-blue pl-2 mb-4">
              基础连接 (CONNECTION & STORAGE)
            </h3>

            {/* API Key */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-cp-blue font-bold flex items-center">
                API KEY (Gitee AI)
                <Tooltip text={
                  <div className="space-y-1">
                    <p>服务提供商: Gitee AI Model Ark (模力方舟)</p>
                    <p>每个 Key 每日可免费生成 100 张图片。</p>
                    <hr className="border-gray-700 my-1" />
                    <p className="font-bold">获取步骤:</p>
                    <ol className="list-decimal pl-3 space-y-0.5">
                      <li>登录 Gitee AI 并进入 Serverless API 页面</li>
                      <li>点击 "API" 选项卡</li>
                      <li>勾选 "添加令牌为: 内嵌代码"</li>
                      <li>复制显示的 API Key</li>
                    </ol>
                  </div>
                } />
              </label>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={localKey}
                  onChange={(e) => setLocalKey(e.target.value)}
                  className="w-full bg-black border border-gray-700 p-3 text-white font-mono focus:border-cp-blue focus:outline-none pr-10"
                  placeholder="sk-..."
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-cp-blue transition-colors"
                >
                  {showKey ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
              <p className="text-[10px] text-gray-500 flex flex-wrap gap-1">
                获取 Key:
                <button
                  onClick={() => openUrl("https://ai.gitee.com/serverless-api?model=z-image-turbo")}
                  className="underline hover:text-cp-yellow text-cp-blue cursor-pointer"
                >
                  https://ai.gitee.com/serverless-api
                </button>
              </p>
            </div>

            {/* Save Path */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-cp-blue font-bold flex justify-between items-center">
                <div className="flex items-center">
                  <span>图片存储路径 (IMAGE STORE)</span>
                  <Tooltip text={"图片默认保存在软件同级目录的 z-image-gallery 文件夹中。\n您可以指定任意绝对路径。\n点击重置可恢复默认便携模式。"} />
                </div>
                {localPath && (
                  <button onClick={handleResetPath} className="text-[10px] text-cp-red hover:underline flex items-center gap-1">
                    <RotateCcw size={10} /> 重置为默认
                  </button>
                )}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={localPath}
                  onChange={(e) => setLocalPath(e.target.value)}
                  placeholder="默认: 软件运行目录/z-image-gallery"
                  className={`w-full bg-black border border-gray-700 p-3 text-sm focus:border-cp-blue focus:outline-none pr-10 font-sans
                          ${!localPath ? 'text-gray-500' : 'text-white font-mono'}
                      `}
                />
                <button
                  onClick={handleSelectPath}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  title="手动输入绝对路径"
                >
                  <Folder size={20} />
                </button>
              </div>
              <p className="text-[10px] text-gray-500">
                {localPath ? '自定义路径已启用' : '未设置路径，将使用便携模式存储在软件运行目录。'}
              </p>
            </div>

            <div className="bg-black/30 p-3 border border-gray-800 text-[10px] text-gray-400 font-mono">
              <div className="flex items-start gap-2">
                <Info size={14} className="text-cp-yellow shrink-0 mt-0.5" />
                <p>
                  API Key 仅本地存储，直接与 Gitee AI 通信。
                  <br />
                  请确保网络连接正常。如果遇到连接问题，请检查系统代理设置。
                </p>
              </div>
            </div>

            {/* Terminal Effects Header */}
            <h3 className="text-sm font-bold text-white border-l-2 border-cp-yellow pl-2 mt-6 mb-4">
              终端效果 (TERMINAL EFFECTS)
            </h3>

            {/* Skip Boot Toggle */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-cp-yellow font-bold flex items-center justify-between cursor-pointer group" onClick={() => setLocalSkipBoot(!localSkipBoot)}>
                <span className="flex items-center gap-2">
                  <Zap size={14} className={localSkipBoot ? "text-cp-yellow" : "text-gray-600"} />
                  跳过开屏动画 (SKIP BOOT SEQ)
                </span>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${localSkipBoot ? 'bg-cp-yellow' : 'bg-gray-800'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-black transition-all ${localSkipBoot ? 'left-[22px]' : 'left-0.5'}`}></div>
                </div>
              </label>
              <p className="text-[10px] text-gray-500">开启后将直接进入主界面，不再播放启动动画。</p>
            </div>

            {/* Sound Mute Toggle */}
            <div className="space-y-2">
              <label className="text-xs font-mono text-cp-blue font-bold flex items-center justify-between cursor-pointer group" onClick={() => setLocalSoundEnabled(!localSoundEnabled)}>
                <span className="flex items-center gap-2">
                  <Volume2 size={14} className={localSoundEnabled ? "text-cp-blue" : "text-gray-600"} />
                  启用音效 (SOUND FX)
                </span>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${localSoundEnabled ? 'bg-cp-blue' : 'bg-gray-800'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-black transition-all ${localSoundEnabled ? 'left-[22px]' : 'left-0.5'}`}></div>
                </div>
              </label>
              <p className="text-[10px] text-gray-500">启用或停用系统音效 (UI交互/通知)。</p>
            </div>
          </div>

          {/* RIGHT COLUMN: Default Parameters */}
          <div className="space-y-4 border-l border-gray-800 pl-8 -ml-4 md:ml-0 md:pl-0 md:border-l-0">
            <div className="flex items-center justify-between text-white border-l-2 border-cp-terminal pl-2 mb-4">
              <h3 className="text-sm font-bold">默认生图参数 (DEFAULTS)</h3>
              <Tooltip text={"这些设置将作为软件启动时的默认值。\n也可以随时在主界面进行临时调整。"} />
            </div>

            {/* Presets Row */}
            <div className="bg-black/20 p-3 border border-gray-800 mb-2">
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-mono">比例 (RATIO)</label>
                  <div className="relative">
                    <CyberDropdown
                      value={selectedRatio}
                      onChange={setSelectedRatio}
                      options={[
                        { label: '自定义 (CUSTOM)', value: 'custom' },
                        ...ASPECT_RATIOS.map(r => ({ label: r.label, value: r.label }))
                      ]}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-500 font-mono">寸型 (SCALE)</label>
                  <div className="relative">
                    <CyberDropdown
                      value={selectedScale}
                      onChange={setSelectedScale}
                      options={[
                        { label: '自定义 (CUSTOM)', value: 'custom' },
                        ...SCALES.map(s => ({ label: s.label, value: s.value.toString() }))
                      ]}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400">默认宽度 (W)</label>
                <CyberInputNumber
                  value={defW}
                  onChange={val => handleManualResize('w', Number(val))}
                  step={8}
                  className="border border-gray-700 text-white p-2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400">默认高度 (H)</label>
                <CyberInputNumber
                  value={defH}
                  onChange={val => handleManualResize('h', Number(val))}
                  step={8}
                  className="border border-gray-700 text-white p-2"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400">默认步数 (Steps)</label>
                <CyberInputNumber
                  value={defSteps}
                  onChange={val => setDefSteps(Number(val))}
                  step={1}
                  className="border border-gray-700 text-white p-2"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-gray-400">默认随机种子 (Seed)</label>
              <CyberInputNumber
                value={defSeed}
                placeholder="随机 (Random)"
                onChange={val => setDefSeed(val === '' ? '' : Number(val))}
                step={1}
                className="border border-gray-700 text-white p-2"
              />
            </div>

            <div className="grid grid-cols-1 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400">默认正面提示词 (Prompt)</label>
                <textarea value={defPrompt} onChange={e => setDefPrompt(e.target.value)} className="w-full bg-black border border-gray-700 p-2 text-white text-xs h-12 resize-none font-mono custom-scrollbar" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 text-cp-red">默认负面提示词 (Negative)</label>
                <textarea value={defNegativePrompt} onChange={e => setDefNegativePrompt(e.target.value)} className="w-full bg-black border border-gray-700 p-2 text-white text-xs h-12 resize-none font-mono custom-scrollbar" />
              </div>
            </div>

            <button
              onClick={handleSave}
              className="w-full bg-cp-yellow text-black font-bold font-orbitron py-3 hover:bg-white transition-colors flex items-center justify-center gap-2 cp-button mt-2"
            >
              <Save size={18} />
              保存设置 (SAVE CONFIG)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
