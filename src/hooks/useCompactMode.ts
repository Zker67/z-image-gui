import { useState, useEffect } from 'react';

/**
 * 根据窗口高度判断是否进入紧凑模式 (隐藏顶部大标题)。
 * 阈值与原 App.tsx 内联逻辑保持一致 (< 850px)。
 */
export function useCompactMode(threshold: number = 850) {
  const [isCompactMode, setIsCompactMode] = useState(false);

  useEffect(() => {
    const checkHeight = () => {
      setIsCompactMode(window.innerHeight < threshold);
    };

    // Initial check
    checkHeight();

    window.addEventListener('resize', checkHeight);
    return () => window.removeEventListener('resize', checkHeight);
  }, [threshold]);

  return isCompactMode;
}
