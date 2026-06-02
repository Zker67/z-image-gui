import { useEffect } from 'react';
import { Info, X, ExternalLink } from 'lucide-react';
import { openUrl } from '@tauri-apps/plugin-opener';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GuideModal({ isOpen, onClose }: GuideModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen && e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOpenLink = async (url: string) => {
    try {
      await openUrl(url);
    } catch (e) {
      console.error("Failed to open link:", e);
      alert("无法打开链接: " + url);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[20000] flex items-center justify-center bg-black/90 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="bg-gradient-to-b from-[#12121a]/95 to-[#050508]/95 backdrop-blur-xl border-2 border-cp-blue w-full max-w-4xl h-[85vh] flex flex-col cp-card relative shadow-[0_0_50px_rgba(0,240,255,0.2),inset_0_0_20px_rgba(0,240,255,0.05)]"
        onClick={(e) => e.stopPropagation()}
      >

        <div className="flex justify-between items-center p-6 border-b border-gray-800">
          <h2 className="text-2xl font-orbitron font-bold text-cp-blue flex items-center gap-2">
            <Info size={24} />
            操作协议 (OPERATIONAL PROTOCOL)
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8 font-mono text-sm text-gray-300 custom-scrollbar">

          {/* New Personal Info Section */}
          <section className="space-y-4">
            <h3 className="text-xl font-bold text-cp-yellow font-orbitron border-l-4 border-white pl-4">0. 开发者信息 (DEVELOPER)</h3>
            <div className="bg-black/40 p-4 rounded border border-gray-700 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-cp-blue font-bold">作者:</span>
                <span className="text-white">仓小杰 (Zker67)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-cp-blue font-bold">哔哩哔哩:</span>
                <button
                  onClick={() => handleOpenLink('https://space.bilibili.com/13540581')}
                  className="text-cp-yellow hover:underline flex items-center gap-1"
                >
                  space.bilibili.com/13540581 <ExternalLink size={12} />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-cp-blue font-bold">微信号:</span>
                <span className="text-white select-all">zker67</span>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-cp-yellow font-orbitron border-l-4 border-cp-yellow pl-4">I. 核心功能 (CORE FUNCTIONS)</h3>
            <p>Z-IMAGE GUI 是一个专为赛博朋克风格设计的 AI 绘图终端。通过 Gitee AI 模力方舟 API 连接神经网络，生成高质量图像。</p>
            <div className="bg-cp-blue/10 border border-cp-blue/30 p-2 text-xs text-cp-blue mt-2">
              <strong className="block mb-1">ℹ️ 启动提示 (BOOT SEQUENCE):</strong>
              App 启动时会播放自检动画。如需快速进入，可按 <span className="bg-black border border-cp-blue/50 px-1 text-white">Space</span> 或 <span className="bg-black border border-cp-blue/50 px-1 text-white">Esc</span> 键跳过。
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-cp-yellow font-orbitron border-l-4 border-cp-red pl-4">II. 参数指南 (PARAMETERS)</h3>
            <ul className="space-y-4 list-disc pl-5">
              <li>
                <strong className="text-cp-blue">PROMPT (正面提示词)</strong>:
                描述你想要生成的画面。中英文皆可。例: <span className="text-cp-terminal">"A futuristic city with neon lights, raining, dark atmosphere"</span>
              </li>
              <li>
                <strong className="text-cp-red">NEGATIVE (负面提示词)</strong>:
                描述你不希望出现的内容。例: <span className="text-gray-400">"blurry, low quality, bad anatomy, nsfw"</span>
              </li>
              <li>
                <strong className="text-white">FORMAT (尺寸与比例)</strong>:
                <ul className="pl-4 mt-2 list-square space-y-2 text-xs">
                  <li><span className="text-cp-terminal">SCALE</span>: 选择基础分辨率 (1K/2K)。云端计算，不消耗本地设备性能，请按需选择。</li>
                  <li><span className="text-cp-terminal">RATIO</span>: 选择画面比例 (1:1, 16:9, 9:16, 4:3, 3:4)，系统会自动计算 8 的倍数尺寸。</li>
                  <li><span className="text-cp-terminal">CUSTOM</span>: 也可以手动输入宽高，但必须确保是 8 的倍数。点击 <span className="border p-0.5 rounded border-gray-600">⇄</span> 按钮可快速交换宽高。</li>
                </ul>
              </li>
              <li>
                <strong className="text-white">ADVANCED (高级参数)</strong>:
                <ul className="pl-4 mt-2 list-square space-y-2 text-xs">
                  <li><span className="text-cp-terminal">STEPS</span>: 生成迭代步数。推荐 9。数值过高会增加耗时，且收益递减。</li>
                  <li><span className="text-cp-terminal">SEED</span>: 随机种子。留空则每次随机，填入特定数字可复现同一张图。点击🔒锁定可固定当前种子。</li>
                  <li><span className="text-cp-terminal">BATCH</span>: 单次生成的图片数量 (1-4)。</li>
                </ul>
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-cp-yellow font-orbitron border-l-4 border-cp-purple pl-4">III. 黑客指令 (HACKER TOOLS)</h3>
            <p>集成常用 AI 辅助工具与快捷指令（位于 "TOOL" 标签页）：</p>
            <ul className="space-y-2 list-disc pl-5">
              <li><strong className="text-white">提示词注入 (Prompt Helper)</strong>: 内置大量 AI 绘图提示词集，点击即可注入。</li>
              <li><strong className="text-white">远程节点 (Online Nodes)</strong>: 快速连接在线 Z-Image 网站及其他资源节点。</li>
            </ul>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-cp-yellow font-orbitron border-l-4 border-cp-blue pl-4">IV. 系统配置 (SYSTEM CONFIG)</h3>
            <p>点击左侧边栏底部的 <strong className="text-white">SYSTEM</strong> 按钮进入设置。</p>
            <ul className="space-y-2 list-disc pl-5">
              <li>
                <strong className="text-cp-blue">API KEY (Gitee AI)</strong>:
                <p className="mt-1 text-gray-400">必须设置有效 API Key。获取方式：</p>
                <ol className="list-decimal pl-5 mt-1 text-xs text-gray-400 space-y-1">
                  <li>访问 <button onClick={() => handleOpenLink('https://ai.gitee.com/serverless-api?model=z-image-turbo')} className="underline text-cp-blue hover:text-cp-yellow">Gitee AI 模力方舟</button></li>
                  <li>登录后，点击 <strong>API</strong> 选项卡</li>
                  <li>勾选 <strong>添加令牌为：内嵌代码</strong></li>
                  <li>复制 apikey 并填入设置中</li>
                </ol>
                <p className="mt-1 text-gray-500 text-xs text-cp-yellow">* 每个账号每日可免费生成约 100 张图片，具体请参考 Gitee AI 说明。</p>
              </li>
              <li><strong className="text-cp-blue">图片存储</strong>:
                默认保存在软件同级目录的 <code className="bg-black px-1">z-image-gallery</code> 文件夹中（便携模式）。
                您可以手动输入绝对路径来更改存储位置。若需恢复便携模式，请清空路径或点击重置按钮。
              </li>
            </ul>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-cp-yellow font-orbitron border-l-4 border-cp-terminal pl-4">V. 数据仓库与交互 (DATA & INTERACTION)</h3>
            <p>点击侧边栏的 <strong>DATA</strong> 浏览历史生成记录。</p>

            <ul className="space-y-2 list-disc pl-5">
              <li>
                <strong className="text-white">视图与搜索 (View & Search)</strong>:
                <ul className="pl-4 mt-1 list-square text-xs text-gray-400 space-y-1">
                  <li><span className="text-cp-terminal">搜索 (Search)</span>: 工具栏左侧输入框，实时过滤 <span className="text-cp-blue">Prompt</span> 或 <span className="text-cp-red">Negative</span> 关键词。</li>
                  <li><span className="text-cp-terminal">视图 (Layout)</span>: 使用滑块调整列数 (1-6列)，或点击图标切换 横向/竖向 布局。</li>
                  <li><span className="text-cp-terminal">收藏 (Star)</span>: 点击星星图标仅显示已收藏的高优图片。</li>
                </ul>
              </li>
              <li>
                <strong className="text-white">详情页操作 (Gallery Detail)</strong>:
                <ul className="pl-4 mt-1 list-square text-xs text-gray-400 space-y-1">
                  <li><span className="text-cp-terminal">缩放 (Zoom)</span>: 按住 Ctrl + 鼠标滚轮。</li>
                  <li><span className="text-cp-terminal">平移 (Pan)</span>: 按住鼠标左键拖拽图片。</li>
                  <li><span className="text-cp-terminal">切换 (Nav)</span>: 鼠标悬停左右边缘点击，或直接使用鼠标滚轮。</li>
                  <li><span className="text-cp-terminal">退出 (Exit)</span>: 点击空白处或按 Esc 键。</li>
                </ul>
              </li>
              <li>
                <strong className="text-white">文件管理</strong>:
                <ul className="pl-4 mt-1 list-square text-xs text-gray-400 space-y-1">
                  <li><span className="text-cp-terminal">复制 (Copy)</span>: 支持一键复制图片到系统剪贴板（如粘贴失败请尝试多次或检查系统权限）。</li>
                  <li><span className="text-cp-terminal">定位 (Locate)</span>: 点击文件夹图标可直接在文件管理器中选中该图片。</li>
                  <li><span className="text-cp-terminal">删除 (Delete)</span>: 永久删除物理文件及记录（需二次确认）。</li>
                </ul>
              </li>
              <li>所有的历史记录都保存在 <code className="bg-black px-1">z-image_config.json</code> 中。请勿手动修改此文件，以免数据丢失。</li>
            </ul>
          </section>

        </div>

        <div className="p-4 border-t border-gray-800 text-center text-xs text-gray-500 font-mono">
          Z-IMAGE NEURAL INTERFACE // V.2.0.77. Zker67 // END OF FILE
        </div>
      </div>
    </div>
  );
}
