
import { readFile } from '@tauri-apps/plugin-fs';
import { resourceDir, join } from '@tauri-apps/api/path';

export async function convertFileSrc(filePath: string): Promise<string> {
  try {
    const data = await readFile(filePath);
    const blob = new Blob([data]);
    return URL.createObjectURL(blob);
  } catch (e) {
    console.error("Failed to load image src:", filePath, e);
    return "";
  }
}

export async function getEffectiveBaseDir(configSavePath: string): Promise<string> {
  if (configSavePath && configSavePath.trim() !== '') {
    return configSavePath;
  }
  try {
    const resDir = await resourceDir();
    return await join(resDir, 'z-image-gallery');
  } catch (e) {
    console.warn("Failed to resolve resource dir, fallback to relative", e);
    return 'z-image-gallery';
  }
}

// Helper to normalize path separators for Windows
function normalizePath(path: string): string {
  return path.replace(/\//g, '\\');
}

export async function resolveFullPath(relativePath: string, configSavePath: string): Promise<string> {
  // 1. Handle special protocols
  if (relativePath.startsWith('http') || relativePath.startsWith('data:')) return relativePath;

  // 2. Check if already absolute (Basic check)
  // Windows: C:\..., Unix: /...
  if (relativePath.includes(':') || relativePath.startsWith('/') || relativePath.startsWith('\\')) {
    // Ensure Windows style separators if on Windows (simple heuristic: if contains backslash, assume windows intent)
    // Or just always normalize to system preference if we could detect it. 
    // Here we just make sure it's consistent.
    return normalizePath(relativePath);
  }

  // 3. Join with base dir
  const baseDir = await getEffectiveBaseDir(configSavePath);
  if (!baseDir) return relativePath;

  // Manual Join to ensure separator control (Tauri join might use / on some envs improperly mocked or pure JS context)
  // But Tauri join is usually correct. Let's trust join first but normalize result.
  const joined = await join(baseDir, relativePath);
  return normalizePath(joined);
}

// User-provided robust Canvas Copy strategy
// This solves issues where direct Blob copy fails for certain formats (e.g. JPG) on Windows
// by normalizing everything to a clean PNG via Canvas.
async function copyViaCanvas(imageUrl: string): Promise<boolean> {
  return new Promise((resolve) => {
    console.log("[Copy] Starting Canvas Strategy for:", imageUrl);
    const img = new Image();

    // Important: Handle cross-origin if serving from localhost/asset server
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;

        const context = canvas.getContext('2d');
        if (!context) {
          console.warn("[Copy] Canvas Strategy Failed: No 2D Context");
          resolve(false);
          return;
        }

        // Draw image to canvas
        context.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);

        // Convert to PNG Blob
        canvas.toBlob((blob) => {
          if (!blob) {
            console.warn("[Copy] Canvas Strategy Failed: toBlob returned null");
            resolve(false);
            return;
          }

          // Write PNG blob to clipboard
          const data = [new ClipboardItem({ 'image/png': blob })];
          navigator.clipboard.write(data)
            .then(() => {
              console.log("[Copy] Canvas Strategy Success: Image normalized to PNG");
              resolve(true);
            })
            .catch((err) => {
              console.warn("[Copy] Canvas Strategy Write Failed:", err);
              resolve(false);
            });
        }, 'image/png'); // Force PNG format
      } catch (err) {
        console.warn("[Copy] Canvas Strategy Execution Error:", err);
        resolve(false);
      }
    };

    img.onerror = (e) => {
      console.warn("[Copy] Canvas Strategy Failed to load source image:", e);
      resolve(false);
    };

    img.src = imageUrl;
  });
}

export async function copyImageToClipboard(relativePath: string, configSavePath: string, fallbackUrl?: string): Promise<boolean> {
  // Strategy 1: Canvas PNG Conversion (User Requested Fix)
  // This helps normalize any image format to a clean PNG blob that Windows Clipboard likes.
  if (fallbackUrl) {
    const success = await copyViaCanvas(fallbackUrl);
    if (success) return true;

    console.warn("[Copy] Strategy 1 (Canvas) Failed. Trying Strategy 2 (Native)...");
  }

  // Strategy 2: Native Tauri Clipboard
  // Fallback if Canvas fails (e.g. Tainted canvas, load error)
  try {
    const { writeImage } = await import('@tauri-apps/plugin-clipboard-manager');
    const { Image } = await import('@tauri-apps/api/image');

    const fullPath = await resolveFullPath(relativePath, configSavePath);

    if (fullPath) {
      try {
        console.log("[Copy] Strategy 2: Native Local File ->", fullPath);
        const bytes = await readFile(fullPath);
        const img = await Image.fromBytes(bytes);
        await writeImage(img);
        return true;
      } catch (e) {
        console.warn("[Copy] Strategy 2 (Native) Failed.", e);
      }
    }
  } catch (e) {
    console.warn("[Copy] Native Plugin missing or failed.", e);
  }

  // Strategy 3: Alert User
  if (fallbackUrl) {
    const msg = `复制图片失败。\n- Canvas 模式失败\n- 本地文件模式失败\n\n已为您复制图片地址:\n${fallbackUrl}`;
    try {
      await navigator.clipboard.writeText(fallbackUrl);
      alert(msg);
      return true;
    } catch (e3) {
      alert("复制完全失败，且无法访问剪贴板。");
    }
  }

  return false;
}
