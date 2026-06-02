import { useRef, useState, useEffect } from 'react';

/**
 * 会话历史缩略图轮播的滚动逻辑。
 * 负责：左右箭头可用性计算、平滑滚动、当前图自动居中。
 *
 * @param sessionLength 会话图片数量 (用于重新计算箭头状态)
 * @param currentImage  当前选中图片的 url (用于自动居中)
 */
export function useHistoryCarousel(sessionLength: number, currentImage: string | null) {
  const historyScrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    if (historyScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = historyScrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      // Tolerance of 1px for high-DPI scaling issues
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  const scrollHistory = (direction: 'left' | 'right') => {
    if (historyScrollRef.current) {
      const scrollAmount = 300; // Scroll roughly 3-4 items
      const targetScroll = historyScrollRef.current.scrollLeft + (direction === 'left' ? -scrollAmount : scrollAmount);
      historyScrollRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  // Check scroll buttons on resize and dependency update
  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [sessionLength]);

  // Auto-scroll to current image with smart centering
  useEffect(() => {
    if (currentImage && historyScrollRef.current) {
      // Find the thumbnail element by data-url attribute
      const thumbnailInfo = historyScrollRef.current.querySelector(`[data-url="${CSS.escape(currentImage)}"]`);

      if (thumbnailInfo) {
        // Use standard scrollIntoView with centering logic
        // The browser handles edge cases (start/end) automatically by clamping
        thumbnailInfo.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center'
        });

        // Update arrows after scroll animation (approximate delay)
        setTimeout(checkScroll, 300);
      }
    }
  }, [currentImage, sessionLength]); // Trigger on selection or list change

  return { historyScrollRef, canScrollLeft, canScrollRight, checkScroll, scrollHistory };
}
