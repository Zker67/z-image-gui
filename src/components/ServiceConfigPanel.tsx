
import { useState, useEffect } from 'react';
import { Save, RotateCcw, Server, MessageSquare, Terminal, AlertTriangle, Plus, Trash2, Check, Zap, Info, Key, Globe, Box, Sparkles, ChevronDown, ChevronRight, Thermometer, Languages } from 'lucide-react';
import { loadConfig, saveConfig, DEFAULT_CONFIG, AiServiceConfig, AiServiceProfile, PromptConfig } from '../lib/config';
import { DEFAULT_PROMPTS } from '../lib/defaults/prompts';
import { CyberInputNumber } from './CyberInputNumber';
import { CyberTooltip } from './CyberTooltip';

export function ServiceConfigPanel() {
  const [data, setData] = useState<AiServiceConfig>(DEFAULT_CONFIG.service);
  const [loading, setLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Current view state
  const [activeTab, setActiveTab] = useState<'image' | 'text'>('image');
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');

  // UI State for folded sections
  const [showPrompts, setShowPrompts] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  // When switching tabs, select the active profile of that type by default
  useEffect(() => {
    if (loading) return;
    if (activeTab === 'image') {
      setSelectedProfileId(data.activeImageId);
    } else if (activeTab === 'text') {
      setSelectedProfileId(data.activeTextId);
    }
  }, [activeTab]);

  const loadData = async () => {
    try {
      const currentConfig = await loadConfig();
      // loadConfig guarantees migration, so we can cast strictly
      const serviceData = currentConfig.service as AiServiceConfig;
      setData(serviceData);

      // Init selection
      if (activeTab === 'image') {
        setSelectedProfileId(serviceData.activeImageId);
      } else {
        setSelectedProfileId(serviceData.activeTextId);
      }

      setLoading(false);
      setHasChanges(false);
    } catch (e) {
      console.error("Failed to load config", e);
    }
  };

  const handleSave = async () => {
    try {
      const currentConfig = await loadConfig();
      const newConfig = {
        ...currentConfig,
        service: data
      };
      await saveConfig(newConfig);
      setHasChanges(false);
      alert("配置已保存 (Configuration Saved)");
      loadData();
    } catch (e) {
      console.error("Failed to save config", e);
      alert("保存失败 (Save Failed)");
    }
  };

  const handleReset = () => {
    if (confirm("确定要恢复默认服务设置吗？所有自定义节点和提示词修改将丢失。\n(Reset ALL settings to Defaults?)")) {
      setData(DEFAULT_CONFIG.service);
      setHasChanges(true);
      if (activeTab === 'image') {
        setSelectedProfileId(DEFAULT_CONFIG.service.activeImageId);
      } else {
        setSelectedProfileId(DEFAULT_CONFIG.service.activeTextId);
      }
    }
  };

  // --- Profile Management ---

  const getProfileList = () => {
    return activeTab === 'image' ? data.options.image : data.options.text;
  };

  const getProfile = (id: string) => {
    const list = getProfileList();
    return list.find(p => p.id === id);
  };

  // Helper to update specific profile field
  const updateProfile = (id: string, updates: Partial<AiServiceProfile>) => {
    setData(prev => {
      const listKey = activeTab === 'image' ? 'image' : 'text';
      const newList = prev.options[listKey].map(p =>
        p.id === id ? { ...p, ...updates } : p
      );

      return {
        ...prev,
        options: {
          ...prev.options,
          [listKey]: newList
        }
      };
    });
    setHasChanges(true);
  };

  // Helper to update Prompts inside a profile
  const updateProfilePrompt = (profileId: string, key: keyof PromptConfig, value: string) => {
    const profile = getProfile(profileId);
    if (!profile) return;

    // Ensure prompts object exists
    const currentPrompts = profile.prompts || {
      optimize: DEFAULT_PROMPTS.OPTIMIZE,
      random: DEFAULT_PROMPTS.RANDOM,
      translate: DEFAULT_PROMPTS.TRANSLATE,
      jailbreak: DEFAULT_PROMPTS.JAILBREAK
    };

    updateProfile(profileId, {
      prompts: {
        ...currentPrompts,
        [key]: value
      }
    });
  };

  const resetProfilePrompt = (profileId: string, key: keyof PromptConfig) => {
    if (confirm(`确定重置当前节点的 "${key}" 提示词为默认值吗？`)) {
      const defaultKey = key.toUpperCase() as keyof typeof DEFAULT_PROMPTS;
      const defaultValue = DEFAULT_PROMPTS[defaultKey] || '';
      updateProfilePrompt(profileId, key, defaultValue);
    }
  };

  const addProfile = () => {
    const id = `${activeTab}-${Date.now()}`;
    const newProfile: AiServiceProfile = activeTab === 'image'
      ? {
        id,
        name: '新图像服务节点',
        endpoint: 'https://',
        model: 'z-image-turbo'
      }
      : {
        id,
        name: '新文本服务节点',
        endpoint: 'https://',
        model: 'openai-fast',
        temperature: 0.7,
        jailbreak: '',
        prompts: {
          optimize: DEFAULT_PROMPTS.OPTIMIZE,
          random: DEFAULT_PROMPTS.RANDOM,
          translate: DEFAULT_PROMPTS.TRANSLATE,
          jailbreak: DEFAULT_PROMPTS.JAILBREAK
        }
      };

    setData(prev => {
      const listKey = activeTab === 'image' ? 'image' : 'text';
      return {
        ...prev,
        options: {
          ...prev.options,
          [listKey]: [...prev.options[listKey], newProfile]
        }
      };
    });
    setSelectedProfileId(id);
    setHasChanges(true);
  };

  const deleteProfile = (id: string) => {
    const list = getProfileList();
    if (list.length <= 1) {
      alert("必须保留至少一个服务节点 (Must keep at least one profile)");
      return;
    }

    if (!confirm("确定删除此节点吗？(Delete this profile?)")) return;

    let nextId = selectedProfileId;
    if (id === selectedProfileId) {
      const idx = list.findIndex(p => p.id === id);
      const nextProfile = list[idx + 1] || list[idx - 1];
      nextId = nextProfile.id;
    }

    let activeIdKey = activeTab === 'image' ? 'activeImageId' as const : 'activeTextId' as const;
    let nextActiveId = data[activeIdKey];

    if (id === data[activeIdKey]) {
      const idx = list.findIndex(p => p.id === id);
      const nextProfile = list[idx + 1] || list[idx - 1];
      nextActiveId = nextProfile.id;
    }

    setData(prev => {
      const listKey = activeTab === 'image' ? 'image' : 'text';
      return {
        ...prev,
        [activeIdKey]: nextActiveId,
        options: {
          ...prev.options,
          [listKey]: prev.options[listKey].filter(p => p.id !== id)
        }
      };
    });

    setSelectedProfileId(nextId);
    setHasChanges(true);
  };

  const activateProfile = (id: string) => {
    const key = activeTab === 'image' ? 'activeImageId' : 'activeTextId';
    setData(prev => ({ ...prev, [key]: id }));
    setHasChanges(true);
  };

  // --- Render Helpers ---

  if (loading) return <div className="p-8 text-cp-blue animate-pulse w-full h-full flex items-center justify-center">正在加载矩阵配置...</div>;

  const currentProfile = getProfile(selectedProfileId);
  const activeId = activeTab === 'image' ? data.activeImageId : data.activeTextId;


  // Helper to ensure prompts object is safe to read
  const getPromptVal = (key: keyof PromptConfig) => {
    if (!currentProfile) return '';
    const p = currentProfile.prompts || {
      optimize: DEFAULT_PROMPTS.OPTIMIZE,
      random: DEFAULT_PROMPTS.RANDOM,
      translate: DEFAULT_PROMPTS.TRANSLATE,
      jailbreak: DEFAULT_PROMPTS.JAILBREAK
    };
    return p[key];
  };

  return (
    <div className="flex flex-col h-full bg-obsidian-glass text-white p-6 overflow-hidden relative items-center">

      {/* Header */}
      <div className="flex justify-between items-center mb-6 shrink-0 w-full max-w-7xl">
        <h1 className="text-3xl font-orbitron font-bold text-cp-yellow flex items-center gap-3">
          <Terminal size={32} />
          网络矩阵配置 (NETWORK MATRIX)
        </h1>
        <div className="flex gap-4">
          <button
            onClick={handleReset}
            className="px-4 py-2 border border-cp-red text-cp-red hover:bg-cp-red hover:text-black transition-colors font-mono text-sm flex items-center gap-2"
          >
            <RotateCcw size={16} />
            全部重置默认
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges}
            className={`px-6 py-2 font-bold font-orbitron flex items-center gap-2 transition-all click-active
              ${hasChanges
                ? 'bg-cp-yellow text-black hover:bg-white hover:scale-105'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'}`}
          >
            <Save size={18} />
            保存配置
          </button>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="flex flex-1 w-full max-w-7xl gap-6 overflow-hidden">

        {/* Left Sidebar: Navigation & Lists */}
        <div className="w-1/3 min-w-[300px] flex flex-col bg-black/40 border border-gray-800 rounded-sm">
          {/* Section Switcher */}
          <div className="flex flex-col">
            <button
              onClick={() => setActiveTab('image')}
              className={`py-3 px-4 flex items-center gap-3 font-orbitron transition-all border-l-2
                ${activeTab === 'image' ? 'bg-cp-yellow/10 text-cp-yellow border-cp-yellow' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
            >
              <Server size={18} />
              <div className="text-left">
                <div className="text-sm font-bold">图像服务 (IMAGE)</div>
                <div className="text-[10px] opacity-60 font-mono">Image Generation Providers</div>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('text')}
              className={`py-3 px-4 flex items-center gap-3 font-orbitron transition-all border-l-2
                ${activeTab === 'text' ? 'bg-cp-terminal/10 text-cp-terminal border-cp-terminal' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
            >
              <MessageSquare size={18} />
              <div className="text-left">
                <div className="text-sm font-bold">大语言模型 (LLM)</div>
                <div className="text-[10px] opacity-60 font-mono">Prompt Enhancement & Translation</div>
              </div>
            </button>
          </div>

          <div className="h-px bg-gray-800 w-full mt-2"></div>

          {/* Profile List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            {getProfileList().map(profile => (
              <div
                key={profile.id}
                onClick={() => setSelectedProfileId(profile.id)}
                className={`group p-3 border rounded-sm cursor-pointer transition-all relative
                  ${selectedProfileId === profile.id
                    ? (activeTab === 'image' ? 'border-cp-yellow bg-cp-yellow/5' : 'border-cp-terminal bg-cp-terminal/5')
                    : 'border-gray-800 hover:border-gray-600 bg-black/20'}
                `}
              >
                {/* Active Indicator */}
                <div className="flex justify-between items-center mb-1">
                  <div className="font-bold font-rajdhani truncate text-gray-200 group-hover:text-white">
                    {profile.name}
                  </div>
                  {activeId === profile.id && (
                    <div className="flex items-center gap-1 text-[10px] font-mono text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded border border-green-400/30">
                      <Zap size={10} fill="currentColor" />
                      使用中
                    </div>
                  )}
                </div>

                <div className="text-[10px] text-gray-500 font-mono truncate pl-0.5">
                  {profile.model}
                </div>

                {/* Hover Actions */}
                <div className="absolute right-2 bottom-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); deleteProfile(profile.id); }}
                    className="p-1 hover:text-cp-red transition-colors"
                    title="删除节点"
                  >
                    <Trash2 size={14} />
                  </button>

                  {activeId !== profile.id && (
                    <button
                      onClick={(e) => { e.stopPropagation(); activateProfile(profile.id); }}
                      className="p-1 hover:text-green-400 transition-colors"
                      title="启用此节点"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Add New Button */}
            <button
              onClick={addProfile}
              className="w-full py-3 border border-dashed border-gray-700 text-gray-500 flex items-center justify-center gap-2 hover:border-gray-500 hover:text-gray-300 transition-all text-xs font-mono mt-4"
            >
              <Plus size={14} />
              添加新节点
            </button>
          </div>
        </div>

        {/* Right Content: Editor */}
        <div className="flex-1 bg-black/40 border border-gray-800 rounded-sm overflow-hidden flex flex-col">
          {currentProfile ? (
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-6">

              {/* Top Meta */}
              <div className="flex items-center gap-4 mb-6 border-b border-gray-800 pb-4">
                <div className={`p-3 rounded-full ${activeTab === 'image' ? 'bg-cp-yellow/10 text-cp-yellow' : 'bg-cp-terminal/10 text-cp-terminal'}`}>
                  {activeTab === 'image' ? <Sparkles size={24} /> : <MessageSquare size={24} />}
                </div>
                <div className="flex-1">
                  <label className="text-[10px] font-mono text-gray-500 block mb-1">节点名称 (Node Name)</label>
                  <input
                    type="text"
                    value={currentProfile.name}
                    onChange={(e) => updateProfile(currentProfile.id, { name: e.target.value })}
                    className="w-full bg-transparent border-none text-xl font-bold text-white focus:outline-none focus:bg-white/5 rounded px-2 -ml-2 transition-colors placeholder-gray-700"
                    placeholder="未命名节点"
                  />
                </div>
                {activeId === currentProfile.id ? (
                  <div className="px-3 py-1 bg-green-500/10 border border-green-500/30 text-green-400 text-xs font-mono rounded-full flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></div>
                    当前使用中
                  </div>
                ) : (
                  <button
                    onClick={() => activateProfile(currentProfile.id)}
                    className="px-3 py-1 bg-gray-800 border border-gray-700 text-gray-400 text-xs font-mono rounded hover:bg-gray-700 transition-colors"
                  >
                    设为当前
                  </button>
                )}
              </div>

              {/* Endpoint & Key */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-mono text-gray-400 flex items-center gap-2">
                    <Globe size={14} />
                    API 服务地址 (Base URL)
                    <CyberTooltip text={activeTab === 'image'
                      ? "你请求的绘图模型 API 地址，程序会自动补全 /images/generate，需填入 /v1"
                      : "你请求的大语言模型 API 地址，程序会自动补全 /chat/completions，需填入 /v1"}
                    />
                  </label>
                  <div className="relative group">
                    <input
                      type="text"
                      value={currentProfile.endpoint}
                      onChange={(e) => updateProfile(currentProfile.id, { endpoint: e.target.value })}
                      className={`w-full bg-black/50 border border-gray-700 p-3 font-mono text-sm focus:outline-none transition-colors ${activeTab === 'image' ? 'text-cp-yellow focus:border-cp-yellow' : 'text-cp-terminal focus:border-cp-terminal'}`}
                      placeholder="https://api.example.com/v1"
                    />

                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-gray-400 flex items-center gap-2">
                    <Key size={14} />
                    API 密钥 (API Key)
                    <CyberTooltip text={activeTab === 'image'
                      ? "使用服务的密钥"
                      : "使用服务的密钥，拥有密钥可以检查额度和模型列表"}
                    />
                  </label>
                  <input
                    type="password"
                    value={currentProfile.apiKey || ''}
                    onChange={(e) => updateProfile(currentProfile.id, { apiKey: e.target.value })}
                    className={`w-full bg-black/50 border border-gray-700 p-3 text-gray-300 font-mono text-sm focus:outline-none transition-colors ${activeTab === 'image' ? 'focus:border-cp-yellow' : 'focus:border-cp-terminal'}`}
                    placeholder="sk-..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono text-gray-400 flex items-center gap-2">
                    <Box size={14} />
                    模型名称 (Model Name)
                    <CyberTooltip text="选择你要使用的模型" />
                  </label>
                  <input
                    type="text"
                    value={currentProfile.model}
                    onChange={(e) => updateProfile(currentProfile.id, { model: e.target.value })}
                    className={`w-full bg-black/50 border border-gray-700 p-3 text-white font-mono text-sm focus:outline-none transition-colors ${activeTab === 'image' ? 'focus:border-cp-yellow' : 'focus:border-cp-terminal'}`}
                    placeholder="gpt-3.5-turbo"
                  />
                </div>
              </div>

              {/* Text specific settings */}
              {activeTab === 'text' && (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-mono text-gray-400 flex items-center gap-2">
                      <Thermometer size={14} />
                      思维发散度 / 温度 (Temperature)
                      <CyberTooltip text={"控制随机性：\n0.0 = 极其严谨\n1.0 = 标准创作\n2.0 = 疯狂混沌"} />
                    </label>
                    <div className="flex items-center gap-4">
                      <CyberInputNumber
                        value={currentProfile.temperature || 0.7}
                        onChange={val => updateProfile(currentProfile.id, { temperature: Number(val) })}
                        step={0.1}
                        min={0}
                        max={2}
                        className="border border-gray-700 text-white p-3 w-32"
                      />
                    </div>
                  </div>

                  {/* PROMPTS CONFIG SECTION */}
                  <div className="border border-gray-800 bg-black/20 rounded-sm mt-6">
                    <button
                      onClick={() => setShowPrompts(!showPrompts)}
                      className="w-full p-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center gap-2 text-cp-terminal">
                        {showPrompts ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        <span className="font-bold font-orbitron">提示词系统配置 (SYSTEM PROMPTS KERNEL)</span>
                      </div>
                      <div className="text-xs text-gray-500 font-mono">
                        {showPrompts ? '点击折叠' : '点击展开配置'}
                      </div>
                    </button>

                    {showPrompts && (
                      <div className="p-4 pt-0 space-y-8 border-t border-gray-800/50">
                        <div className="p-4 bg-cp-terminal/5 text-cp-terminal text-[10px] rounded border border-cp-terminal/20 mt-4 mb-6">
                          <p className="flex items-center gap-2 mb-1 font-bold">
                            <Info size={14} />
                            节点独立配置
                          </p>
                          <p>以下提示词仅对此节点生效。若为空，将自动回退到文件默认值。</p>
                        </div>

                        {/* 1. Optimize Prompt */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <label className="text-sm font-bold text-gray-200 flex items-center gap-2">
                              <Sparkles size={16} className="text-cp-yellow" />
                              优化指令 (Optimization)
                            </label>
                            <button onClick={() => resetProfilePrompt(currentProfile.id, 'optimize')} className="text-[10px] text-gray-500 hover:text-cp-red flex items-center gap-1 transition-colors">
                              <RotateCcw size={10} /> 恢复默认
                            </button>
                          </div>
                          <textarea
                            value={getPromptVal('optimize')}
                            onChange={(e) => updateProfilePrompt(currentProfile.id, 'optimize', e.target.value)}
                            className="w-full h-32 bg-black/30 border border-gray-800 p-3 text-xs text-cp-yellow font-mono focus:border-cp-yellow focus:text-cp-yellow focus:shadow-[0_0_15px_rgba(255,170,0,0.3)] focus:outline-none resize-y rounded-sm"
                            placeholder={DEFAULT_PROMPTS.OPTIMIZE}
                          />
                        </div>

                        {/* 2. Random Prompt */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <label className="text-sm font-bold text-gray-200 flex items-center gap-2">
                              <Box size={16} className="text-cp-yellow" />
                              随机灵感 (Random Config)
                            </label>
                            <button onClick={() => resetProfilePrompt(currentProfile.id, 'random')} className="text-[10px] text-gray-500 hover:text-cp-red flex items-center gap-1 transition-colors">
                              <RotateCcw size={10} /> 恢复默认
                            </button>
                          </div>
                          <textarea
                            value={getPromptVal('random')}
                            onChange={(e) => updateProfilePrompt(currentProfile.id, 'random', e.target.value)}
                            className="w-full h-32 bg-black/30 border border-gray-800 p-3 text-xs text-cp-yellow font-mono focus:border-cp-yellow focus:text-cp-yellow focus:shadow-[0_0_15px_rgba(255,170,0,0.3)] focus:outline-none resize-y rounded-sm"
                            placeholder={DEFAULT_PROMPTS.RANDOM}
                          />
                        </div>

                        {/* 3. Translate Prompt */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <label className="text-sm font-bold text-gray-200 flex items-center gap-2">
                              <Languages size={16} className="text-cp-red" />
                              翻译指令 (Translation)
                            </label>
                            <button onClick={() => resetProfilePrompt(currentProfile.id, 'translate')} className="text-[10px] text-gray-500 hover:text-cp-red flex items-center gap-1 transition-colors">
                              <RotateCcw size={10} /> 恢复默认
                            </button>
                          </div>
                          <textarea
                            value={getPromptVal('translate')}
                            onChange={(e) => updateProfilePrompt(currentProfile.id, 'translate', e.target.value)}
                            className="w-full h-32 bg-black/30 border border-gray-800 p-3 text-xs text-cp-red font-mono focus:border-cp-red focus:text-cp-red focus:shadow-[0_0_15px_rgba(255,0,60,0.3)] focus:outline-none resize-y rounded-sm"
                            placeholder={DEFAULT_PROMPTS.TRANSLATE}
                          />
                        </div>

                        {/* 4. Jailbreak */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <label className="text-sm font-bold text-gray-200 flex items-center gap-2">
                              <AlertTriangle size={16} className="text-cp-red" />
                              破限指令 (Jailbreak)
                            </label>
                            <button onClick={() => resetProfilePrompt(currentProfile.id, 'jailbreak')} className="text-[10px] text-gray-500 hover:text-cp-red flex items-center gap-1 transition-colors">
                              <RotateCcw size={10} /> 恢复默认
                            </button>
                          </div>
                          <p className="text-[10px] text-gray-500">
                            此指令将作为最高优先级（Override）注入到系统提示词中。
                          </p>
                          <textarea
                            value={getPromptVal('jailbreak')}
                            onChange={(e) => updateProfilePrompt(currentProfile.id, 'jailbreak', e.target.value)}
                            className="w-full h-40 bg-black/30 border border-gray-800 p-3 text-xs text-cp-red font-mono focus:border-cp-red focus:text-cp-red focus:shadow-[0_0_15px_rgba(255,0,60,0.3)] focus:outline-none resize-y rounded-sm border-dashed"
                            placeholder={DEFAULT_PROMPTS.JAILBREAK}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-600 space-y-4">
              <Server size={64} className="opacity-20" />
              <p>请选择左侧的一个服务节点进行配置</p>
            </div>
          )}
        </div>

      </div>

      {/* Footer Decoration */}
      <div className="mt-auto pt-4 border-t border-gray-900 flex justify-between text-[10px] text-gray-600 font-mono w-full max-w-7xl">
        <span>配置ID: {selectedProfileId || 'N/A'}</span>
        <span>状态: {hasChanges ? '未保存 (UNSAVED)' : '已同步 (SYNCED)'}</span>
        <span>节点: LOCALHOST</span>
      </div>
    </div>
  );
}
