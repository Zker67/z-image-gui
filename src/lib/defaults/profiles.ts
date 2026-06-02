
import { AiServiceProfile } from '../config';
import { DEFAULT_PROMPTS } from './prompts';

// 默认图像生成服务：Gitee AI 模力方舟
export const DEFAULT_IMAGE_PROFILE: AiServiceProfile = {
  id: 'gitee-ai-default',
  name: 'Gitee AI 模力方舟 (Default)',
  endpoint: 'https://ai.gitee.com/v1',
  model: 'z-image-turbo',
  apiKey: ''
};

// 默认 LLM 服务：Pollinations AI (无需 Key，适合作为默认)
export const DEFAULT_TEXT_PROFILE: AiServiceProfile = {
  id: 'pollinations-default',
  name: 'Pollinations AI (Default)',
  endpoint: 'https://text.pollinations.ai/openai',
  model: 'openai-fast',
  temperature: 0.7,
  apiKey: '',
  prompts: {
    optimize: DEFAULT_PROMPTS.OPTIMIZE,
    random: DEFAULT_PROMPTS.RANDOM,
    translate: DEFAULT_PROMPTS.TRANSLATE,
    jailbreak: DEFAULT_PROMPTS.JAILBREAK
  }
};
