import { GeneratedImageRecord } from './config';

/**
 * 会话内图片记录：在持久化记录基础上附加运行期字段 (预览 url 与生成状态)。
 * 供 App 编排层与 PreviewPanel 共享。
 */
export type SessionImage = GeneratedImageRecord & {
  url: string;
  status?: 'generating' | 'completed' | 'failed';
};
