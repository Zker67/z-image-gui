
import { readTextFile, writeTextFile, exists } from '@tauri-apps/plugin-fs';
import { resourceDir, join } from '@tauri-apps/api/path';
import { DEFAULT_IMAGE_PROFILE, DEFAULT_TEXT_PROFILE } from './defaults/profiles';
import { DEFAULT_PROMPTS } from './defaults/prompts';

const CONFIG_FILE = 'z-image_config.json';

// We explicitly resolve the path to the executable's directory using `resourceDir`.
// This guarantees an absolute path that matches the `fs:scope` ["**"] permission.
const getConfigPath = async () => {
  try {
    const dir = await resourceDir();
    return await join(dir, CONFIG_FILE);
  } catch (e) {
    console.error('Failed to resolve resource path:', e);
    // Fallback if resourceDir fails (unlikely in v2)
    return CONFIG_FILE;
  }
};

export interface GeneratedImageRecord {
  id: string; // timestamp
  path: string; // relative path to savePath
  params: any;
  createdAt: string;
  star?: boolean;
  generationTime?: number; // ms
}

export interface DefaultGenerationParams {
  prompt: string;
  negative_prompt: string;
  width: number;
  height: number;
  steps: number;
  batch_size: number;
  seed: number | '';
}

export interface PromptConfig {
  optimize: string;
  translate: string;
  random: string;
  jailbreak: string;
}

export interface AiServiceProfile {
  id: string;
  name: string;
  endpoint: string;
  apiKey?: string;
  model: string;
  // Text specific
  temperature?: number;
  jailbreak?: string; // Legacy field (keeping for backward compat, but prompts.jailbreak is main)
  prompts?: PromptConfig; // Added: Per-profile customizable system prompts
}

export interface AiServiceConfig {
  activeTextId: string;
  activeImageId: string;
  // prompts: PromptConfig; // Removed: Global prompts
  options: {
    text: AiServiceProfile[];
    image: AiServiceProfile[];
  };
  // Legacy fields for backward compatibility during migration types
  text?: any;
  image?: any;
  prompts?: any; // For migration
}

export interface AppConfig {
  apiKey: string;
  savePath: string; // Absolute path or empty for default
  skipBoot?: boolean;
  soundEnabled?: boolean;
  history: GeneratedImageRecord[];
  defaultParams: DefaultGenerationParams;
  service: AiServiceConfig;
}

export const DEFAULT_CONFIG: AppConfig = {
  apiKey: '',
  savePath: '',
  skipBoot: false,
  soundEnabled: true,
  history: [],
  defaultParams: {
    prompt: '',
    negative_prompt: '',
    width: 1024,
    height: 1024,
    steps: 9,
    batch_size: 1,
    seed: ''
  },
  service: {
    activeTextId: DEFAULT_TEXT_PROFILE.id,
    activeImageId: DEFAULT_IMAGE_PROFILE.id,
    options: {
      text: [DEFAULT_TEXT_PROFILE],
      image: [DEFAULT_IMAGE_PROFILE]
    }
  }
};

let currentConfigCache: AppConfig | null = null;

export const saveConfig = async (config: AppConfig) => {
  try {
    const contents = JSON.stringify(config, null, 2);
    const path = await getConfigPath();

    // Write with NO options (implies default scope/base). 
    // With "**" scope, this should be allowed.
    await writeTextFile(path, contents);

    currentConfigCache = config;
    console.log('[Config] Config saved to CWD:', path);
  } catch (e) {
    console.error('[Config] Failed to save config:', e);
    // Alert for debugging if it fails in production
    alert(`无法保存配置文件 (Save Error): ${JSON.stringify(e)} \nFile: ${CONFIG_FILE}`);
    throw e;
  }
};

export const loadConfig = async (): Promise<AppConfig> => {
  try {
    const path = await getConfigPath();
    // Check existence
    const fileExists = await exists(path);
    if (fileExists) {
      const data = await readTextFile(path);
      const parsed = JSON.parse(data);

      // MIGRATION LOGIC: Convert old service config to new profile format
      let mergedService = { ...DEFAULT_CONFIG.service };

      if (parsed.service) {
        // 1. Handle old single-profile format (migration to options array)
        if (parsed.service.text && !Array.isArray(parsed.service.text) && !parsed.service.options) {
          const oldText = parsed.service.text;
          const oldImage = parsed.service.image;

          mergedService.options.text = mergedService.options.text.map(p =>
            p.id === 'default-text' || p.id === DEFAULT_TEXT_PROFILE.id ? { ...p, ...oldText, name: 'Imported Config' } : p
          );
          mergedService.options.image = mergedService.options.image.map(p =>
            p.id === 'default-image' || p.id === DEFAULT_IMAGE_PROFILE.id ? { ...p, ...oldImage, name: 'Imported Config' } : p
          );
        } else {
          // 2. Handle new format
          mergedService = {
            ...DEFAULT_CONFIG.service,
            ...parsed.service,
            options: {
              text: parsed.service.options?.text || DEFAULT_CONFIG.service.options.text,
              image: parsed.service.options?.image || DEFAULT_CONFIG.service.options.image,
            }
          };
        }
      }

      // ENSURE PROMPTS EXIST FOR EACH TEXT PROFILE
      // If a profile doesn't have `prompts`, inject the default set.
      // Prioritize preserving user's prompts if they exist, but populate missing keys from defaults.
      // Also, handle the previous "global" prompts migration if accessible (though we can just use defaults to be safe).
      if (mergedService.options && mergedService.options.text) {
        mergedService.options.text = mergedService.options.text.map(p => {
          // Create a default prompt set
          const defaultPrompts = {
            optimize: DEFAULT_PROMPTS.OPTIMIZE,
            random: DEFAULT_PROMPTS.RANDOM,
            translate: DEFAULT_PROMPTS.TRANSLATE,
            jailbreak: DEFAULT_PROMPTS.JAILBREAK
          };

          // If profile.prompts is missing, use defaults.
          // If it exists, merge it over defaults to ensure all keys exist.
          const currentPrompts = p.prompts || {};

          return {
            ...p,
            prompts: {
              ...defaultPrompts,
              ...currentPrompts
            }
          };
        });
      }

      currentConfigCache = {
        ...DEFAULT_CONFIG,
        ...parsed,
        defaultParams: { ...DEFAULT_CONFIG.defaultParams, ...parsed.defaultParams },
        service: mergedService
      };

      // Clean up legacy global prompts if they exist in the object but not in type (implicit via ...parsed.service)
      // (Optional cleanup)

      return currentConfigCache!;
    }
    return DEFAULT_CONFIG;
  } catch (e) {
    console.error('[Config] Failed to load config:', e);
    return DEFAULT_CONFIG;
  }
};

export const addImageToHistory = async (record: GeneratedImageRecord) => {
  const config = await loadConfig();
  const newHistory = [record, ...config.history];
  await saveConfig({ ...config, history: newHistory });
};

export const removeImageFromHistory = async (id: string) => {
  const config = await loadConfig();
  const newHistory = config.history.filter(item => item.id !== id);
  await saveConfig({ ...config, history: newHistory });
};

export const updateHistory = async (history: GeneratedImageRecord[]) => {
  const config = await loadConfig();
  await saveConfig({ ...config, history });
};

export const toggleImageStar = async (id: string) => {
  const config = await loadConfig();
  const newHistory = config.history.map(item =>
    item.id === id ? { ...item, star: !item.star } : item
  );
  await saveConfig({ ...config, history: newHistory });
  return newHistory.find(i => i.id === id)?.star;
};

export const updateImageHistoryItem = async (id: string, updates: Partial<GeneratedImageRecord>) => {
  const config = await loadConfig();
  const history = config.history || [];
  const index = history.findIndex(img => img.id === id);
  if (index !== -1) {
    history[index] = { ...history[index], ...updates };
    await saveConfig({ ...config, history });
  }
};
