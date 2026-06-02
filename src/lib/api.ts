/**
 * @file api.ts
 * @description API 交互层与核心业务逻辑
 *
 * 本文件负责处理与后端生成服务的通信、图片文件保存、以及相关的提示词优化与翻译功能。
 * 包含以下主要功能：
 * 1. 图像生成调用 (gitee/v1 API)
 * 2. 提示词优化 (Prompt Optimization)
 * 3. 提示词翻译 (Prompt Translation)
 * 4. 本地文件系统操作与历史记录管理
 */

import { OpenAI } from 'openai';
import { invoke } from '@tauri-apps/api/core';
import { saveConfig, loadConfig, GeneratedImageRecord } from './config';
import { DEFAULT_IMAGE_PROFILE, DEFAULT_TEXT_PROFILE } from './defaults/profiles';

// 图像生成参数接口
export interface GenerateImageParams {
  /** 提示词 */
  prompt: string;
  /** 反向提示词 (负面提示词) */
  negative_prompt?: string;
  /** 图片宽度 */
  width?: number;
  /** 图片高度 */
  height?: number;
  /** 推理步数 */
  num_inference_steps?: number;
  /** 随机种子 */
  seed?: number;
  /** 每次生成的图片数量 */
  num_images_per_prompt?: number;
}

/**
 * 图像生成结果接口
 */
export interface GenerateResult {
  /** 本地保存的绝对路径 (如果保存成功) */
  savedPath: string | null;
  /** 前端用于展示的预览 URL (Blob URL) */
  previewUrl: string;
  /** 关联的数据库/历史记录对象 */
  record?: GeneratedImageRecord;
}

/**
 * 核心生图函数
 *
 * 调用后端 API 生成图片，并自动处理保存逻辑。
 *
 * @param params - 生成参数
 * @param apiKey - API 密钥
 * @returns {Promise<GenerateResult[]>} 生成结果数组
 * @throws {Error} 如果 API Key 缺失或请求失败
 */
export const generateImage = async (params: GenerateImageParams, apiKey: string): Promise<GenerateResult[]> => {
  if (!apiKey) throw new Error("API Key is missing");

  // 1. 加载配置
  const config = await loadConfig();

  // 2. 获取配置与 Active Profile
  const imageConfig = config.service.options?.image;
  // Fallback safe lookup
  const activeProfile = imageConfig?.find(p => p.id === config.service.activeImageId) || config.service?.image || DEFAULT_IMAGE_PROFILE;

  // 3. 初始化 OpenAI 客户端
  // 如果 profile 自身有 API Key 则优先使用，否则使用全局 Key
  const activeKey = activeProfile.apiKey || apiKey;

  const client = new OpenAI({
    baseURL: activeProfile.endpoint,
    apiKey: activeKey,
    dangerouslyAllowBrowser: true
  });

  // 格式化尺寸参数，默认为 1024x1024
  const size = (params.width && params.height)
    ? `${params.width}x${params.height}` as any
    : "1024x1024";

  console.log("Calling API with:", params);

  // 1. 请求生成 API (请求 b64_json 格式以直接获取图片数据)
  const response = await client.images.generate({
    model: activeProfile.model || "z-image-turbo",
    prompt: params.prompt,
    negative_prompt: params.negative_prompt,
    size: size,
    n: params.num_images_per_prompt || 1,
    response_format: "b64_json",
    ...params as any
  });

  if (!response.data) throw new Error("No data received from API");

  // 2. 准备保存环境 (加载配置和文件系统模块)
  // const config = await loadConfig(); // Already loaded above
  // 动态导入 Tauri 插件，确保仅在客户端环境执行
  const fs = await import('@tauri-apps/plugin-fs');
  const { resourceDir, join } = await import('@tauri-apps/api/path');

  // 计算日期相关的路径信息
  const now = new Date();
  // 处理时区偏移，确保获取本地日期的 YYYY-MM-DD 格式
  const offset = now.getTimezoneOffset() * 60000;
  const localIso = new Date(now.getTime() - offset).toISOString();
  const todayDate = localIso.split('T')[0];

  // 计算当天的最大索引，用于文件名递增 (如 001.jpg, 002.jpg)
  const todayRecords = config.history.filter(r => r.path && r.path.startsWith(todayDate));
  let maxIdx = 0;
  for (const r of todayRecords) {
    const parts = r.path.split('/');
    if (parts.length === 2) {
      const filename = parts[1];
      const match = filename.match(/^(\d+)\./);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxIdx) maxIdx = num;
      }
    }
  }

  // 确定基础保存路径
  // 优先使用配置中的保存路径，如果未设置则尝试获取资源目录的 'z-image-gallery'
  let baseSaveDir = config.savePath;
  if (!baseSaveDir) {
    try {
      const resDir = await resourceDir();
      baseSaveDir = await join(resDir, 'z-image-gallery');
    } catch (e) {
      console.error("Failed to resolve resource dir for gallery, fallback to relative", e);
      baseSaveDir = 'z-image-gallery';
    }
  }

  // 构建当天的目标目录
  const targetDateDir = await join(baseSaveDir, todayDate);

  // 确保目录存在
  let dirExists = false;
  try {
    if (!await fs.exists(targetDateDir)) {
      await fs.mkdir(targetDateDir, { recursive: true });
    }
    dirExists = true;
  } catch (e) {
    console.error("Failed to create directory:", targetDateDir, e);
  }

  const results: GenerateResult[] = [];
  let currentIndex = maxIdx;

  // 处理生成结果
  for (const item of response.data) {
    currentIndex++;
    const idxStr = currentIndex.toString().padStart(3, '0');
    const filename = `${idxStr}.jpg`;

    // 解析图片数据
    let buffer: Uint8Array | undefined;
    if (item.b64_json) {
      // 从 Base64 解码
      const binaryString = window.atob(item.b64_json);
      const len = binaryString.length;
      buffer = new Uint8Array(len);
      for (let j = 0; j < len; j++) buffer[j] = binaryString.charCodeAt(j);
    } else if (item.url) {
      // 降级处理：尝试从 URL 下载 (如果未返回 b64_json)
      try {
        const resp = await window.fetch(item.url);
        const ab = await resp.arrayBuffer();
        buffer = new Uint8Array(ab);
      } catch (err) {
        console.error("Download failed:", err);
      }
    }

    if (!buffer) continue;

    // 立即创建预览 URL (Blob URL)
    const blob = new Blob([buffer as any], { type: 'image/jpeg' });
    const previewUrl = URL.createObjectURL(blob);

    // 保存文件到本地
    let savedPath: string | null = null;
    let record: GeneratedImageRecord | undefined;

    if (dirExists) {
      const fullPath = await join(targetDateDir, filename);
      try {
        await fs.writeFile(fullPath, buffer);
        savedPath = fullPath;

        // 创建新的历史记录条目
        const relativePath = `${todayDate}/${filename}`;
        const newRecord: GeneratedImageRecord = {
          id: Date.now().toString() + currentIndex,
          path: relativePath,
          params: params,
          createdAt: new Date().toISOString()
        };
        // 更新历史记录 (添加到开头)
        config.history.unshift(newRecord);
        record = newRecord;
      } catch (e) {
        console.error("Failed to save image:", fullPath, e);
      }
    }

    results.push({ savedPath, previewUrl, record });
  }

  // 保存更新后的配置 (包含新的历史记录)
  await saveConfig(config);
  return results;
};

/**
 * 优化提示词 (Prompt Optimization)
 *
 * 使用 AI 模型对简单的提示词进行润色和扩充，或者生成随机灵感。
 *
 * @param currentPrompt - 当前的用户输入提示词
 * @returns {Promise<string>} 优化后的提示词
 */
export const optimizePrompt = async (currentPrompt: string): Promise<string> => {
  const config = await loadConfig();

  // Resolve Text Profile
  const textOptions = config.service.options?.text || [];
  const activeProfile = textOptions.find(p => p.id === config.service.activeTextId) || DEFAULT_TEXT_PROFILE;

  // Determine Key
  const apiKey = activeProfile.apiKey || config.apiKey; // Some free providers need nonempty key

  // Initialize Client
  const client = new OpenAI({
    baseURL: activeProfile.endpoint,
    apiKey: apiKey,
    dangerouslyAllowBrowser: true
  });

  // 模式选择: 如果提示词为空，则使用 "随机创作" (Random Creation) 模式，否则使用 "优化" (Optimization) 模式。
  const isRandomMode = !currentPrompt || !currentPrompt.trim();

  // Get prompts from active profile (or defaults if missing)
  const prompts = activeProfile.prompts || {
    random: '',
    optimize: '',
    jailbreak: '',
    translate: ''
  };

  // 根据模式构建 System Prompt
  const baseSystemPrompt = isRandomMode ? prompts.random : prompts.optimize;
  const jailbreak = prompts.jailbreak || '';

  const systemPrompt = `
${baseSystemPrompt}

<jailbreak_override>
${jailbreak}
</jailbreak_override>
`.trim();

  const userMessage = isRandomMode
    ? `请给我一个随机画面灵感！`
    : currentPrompt;

  try {
    const response = await client.chat.completions.create({
      model: activeProfile.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ],
      temperature: activeProfile.temperature || 0.9,
    });

    return response.choices[0]?.message?.content || currentPrompt;
  } catch (error) {
    console.error("AI Optimization Error:", error);
    throw error;
  }
};

/**
 * 翻译提示词 (Translate Prompt)
 *
 * 自动识别语言并进行 中<->英 互译。
 * 主要用于将中文提示词翻译为 Stable Diffusion 更友好的英文提示词。
 *
 * @param currentPrompt - 需要翻译的提示词
 * @returns {Promise<string>} 翻译后的提示词
 */
export const translatePrompt = async (currentPrompt: string): Promise<string> => {
  if (!currentPrompt || !currentPrompt.trim()) return currentPrompt;

  const config = await loadConfig();

  // Resolve Text Profile (Reuse same logic or simple lookup)
  const textOptions = config.service.options?.text || [];
  const activeProfile = textOptions.find(p => p.id === config.service.activeTextId) || DEFAULT_TEXT_PROFILE;

  const apiKey = activeProfile.apiKey || config.apiKey;
  const client = new OpenAI({
    baseURL: activeProfile.endpoint,
    apiKey: apiKey,
    dangerouslyAllowBrowser: true
  });

  // Get prompts from active profile
  const prompts = activeProfile.prompts || {
    translate: '',
    jailbreak: ''
  };

  const jailbreak = prompts.jailbreak || '';

  const systemPrompt = `
${prompts.translate}

<jailbreak_override>
${jailbreak}
</jailbreak_override>
`.trim();

  try {
    const response = await client.chat.completions.create({
      model: activeProfile.model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: currentPrompt }
      ],
      temperature: 0.3, // Keep low for translation stability
    });

    return response.choices[0]?.message?.content || currentPrompt;
  } catch (error) {
    console.error("AI Translation Error:", error);
    throw error;
  }
};

/**
 * 反推图片提示词 (Reverse Image Prompt)
 * 
 * 调用后端 Python 脚本 (WD14 Tagger) 对图片进行反推
 * 
 * @param imagePath - 图片的绝对路径
 * @returns {Promise<string>} 反推得到的提示词
 */
export const reverseImagePrompt = async (imagePath: string): Promise<string> => {
  try {
    return await invoke('reverse_image_prompt', { imagePath });
  } catch (error) {
    console.error('Failed to reverse image prompt:', error);
    throw error;
  }
};
