import { useState, useEffect } from 'react';
import { ContextMenuType } from '../components/CyberpunkContextMenu';

export interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  type: ContextMenuType;
  contextData?: any; // Stores image object or other context
}

/**
 * 全局右键菜单的状态与触发逻辑。
 * 负责：监听 document 的 contextmenu 事件 (区分 input/textarea 与通用区域)、
 * 提供组件主动调起菜单的 showContextMenu。
 *
 * 注意：菜单项的执行 (handleMenuAction) 仍留在 App，因为它需要编排大量业务回调。
 */
export function useContextMenu() {
  const [menu, setMenu] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    type: 'general'
  });

  // Global Context Menu Listener for "General" and "Input"
  useEffect(() => {
    const handleGlobalContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Check if target wants to prevent global menu (using data attribute)
      if (target.closest('[data-no-context="true"]')) {
        return;
      }

      e.preventDefault();

      // Input Check
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        setMenu({
          visible: true,
          x: e.clientX,
          y: e.clientY,
          type: 'input',
          contextData: target
        });
        return;
      }

      // General Menu
      setMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        type: 'general'
      });
    };

    document.addEventListener('contextmenu', handleGlobalContextMenu);
    return () => document.removeEventListener('contextmenu', handleGlobalContextMenu);
  }, []);

  const showContextMenu = (e: React.MouseEvent | MouseEvent, type: ContextMenuType, data?: any) => {
    e.preventDefault();
    e.stopPropagation(); // Stop bubbling to React parents

    setMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      type,
      contextData: data
    });
  };

  const closeMenu = () => setMenu(prev => ({ ...prev, visible: false }));

  return { menu, setMenu, showContextMenu, closeMenu };
}
