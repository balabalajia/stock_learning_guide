/**
 * 笔记本悬浮入口按钮组件
 * 
 * 提供固定在页面右下角的悬浮按钮，用户点击后可以打开笔记编辑器。
 * 按钮具有以下特性：
 * - 固定定位在右下角
 * - 响应式设计，适配移动端和桌面端
 * - 悬停和点击动画效果
 * - 高层级显示，不被其他元素遮挡
 */

import React from 'react';
import { BookOpen } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * 悬浮按钮组件的属性接口
 */
interface NotebookFloatingButtonProps {
  /** 点击按钮的回调函数 */
  onClick: () => void;
  /** 是否显示按钮 */
  visible?: boolean;
  /** 自定义样式类名 */
  className?: string;
  /** 按钮是否禁用 */
  disabled?: boolean;
}

/**
 * 笔记本悬浮入口按钮组件
 * 
 * @param props - 组件属性
 * @returns React组件
 */
export const NotebookFloatingButton: React.FC<NotebookFloatingButtonProps> = ({
  onClick,
  visible = true,
  className,
  disabled = false
}) => {
  /**
   * 处理按钮点击事件
   */
  const handleClick = () => {
    if (!disabled) {
      onClick();
    }
  };

  /**
   * 处理键盘事件（支持回车和空格键）
   */
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if ((event.key === 'Enter' || event.key === ' ') && !disabled) {
      event.preventDefault();
      onClick();
    }
  };

  // 如果不可见，不渲染组件
  if (!visible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      className={cn(
        // 基础样式
        'fixed z-50 flex items-center justify-center',
        'rounded-full shadow-lg transition-all duration-300 ease-in-out',
        'focus:outline-none focus:ring-2 focus:ring-offset-2',
        
        // 位置和尺寸 - 桌面端
        'bottom-6 right-6 h-14 w-14',
        
        // 位置和尺寸 - 移动端
        'md:bottom-6 md:right-6 md:h-14 md:w-14',
        'sm:bottom-4 sm:right-4 sm:h-16 sm:w-16',
        
        // 颜色和背景
        'bg-primary text-primary-foreground',
        'hover:bg-primary/90 focus:ring-primary',
        
        // 悬停效果
        'hover:scale-110 hover:shadow-xl',
        'active:scale-95',
        
        // 禁用状态
        disabled && 'opacity-50 cursor-not-allowed hover:scale-100 hover:shadow-lg',
        
        // 响应式调整
        'transform-gpu', // 启用GPU加速
        
        className
      )}
      title="打开笔记本"
      aria-label="打开笔记本编辑器"
      role="button"
      tabIndex={0}
    >
      <BookOpen 
        className={cn(
          'transition-transform duration-200',
          // 桌面端图标尺寸
          'h-6 w-6',
          // 移动端图标尺寸
          'sm:h-7 sm:w-7',
          // 悬停时轻微旋转效果
          'group-hover:rotate-12'
        )}
        strokeWidth={2}
      />
      
      {/* 脉冲动画指示器（可选） */}
      <div 
        className={cn(
          'absolute inset-0 rounded-full',
          'animate-ping bg-primary opacity-20',
          // 只在首次访问时显示脉冲动画
          'hidden' // 默认隐藏，可以通过props控制
        )}
      />
    </button>
  );
};

/**
 * 默认导出
 */
export default NotebookFloatingButton;