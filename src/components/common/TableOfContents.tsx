/**
 * 目录组件
 * 基于页面中实际渲染的HTML标题元素生成目录结构
 */

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

/**
 * 目录项接口
 */
interface TOCItem {
  /** 标题ID，用于锚点跳转 */
  id: string;
  /** 标题文本内容 */
  text: string;
  /** 标题层级（1-6） */
  level: number;
  /** 对应的DOM元素 */
  element: HTMLElement;
}

/**
 * 目录组件属性接口
 */
interface TableOfContentsProps {
  /** 要扫描的容器选择器，默认扫描整个文档 */
  containerSelector?: string;
  /** 自定义样式类名 */
  className?: string;
  /** 点击目录项的回调函数 */
  onItemClick?: (item: TOCItem) => void;
}

/**
 * 目录组件
 * 自动扫描页面中的标题元素（h1-h6），生成可点击的目录导航
 * 
 * @param props - 组件属性
 * @returns {JSX.Element} 目录组件
 */
export const TableOfContents: React.FC<TableOfContentsProps> = ({
  containerSelector,
  className = '',
  onItemClick
}) => {
  const [tocItems, setTocItems] = useState<TOCItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  /**
   * 生成唯一的标题ID
   * @param text - 标题文本
   * @param index - 标题索引
   * @returns 生成的ID
   */
  const generateHeadingId = (text: string, index: number): string => {
    // 移除特殊字符，保留中文、英文、数字
    const cleanText = text.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '');
    return `heading-${cleanText}-${index}`;
  };

  /**
   * 扫描页面中的标题元素
   */
  const scanHeadings = () => {
    const container = containerSelector 
      ? document.querySelector(containerSelector) 
      : document;
    
    if (!container) return;

    // 查找所有标题元素
    const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const items: TOCItem[] = [];

    headings.forEach((heading, index) => {
      const element = heading as HTMLElement;
      const text = element.textContent?.trim() || '';
      const originalLevel = parseInt(element.tagName.charAt(1));
      
      // 调整标题层级映射：将h3显示为h2级别
      let level = originalLevel;
      if (originalLevel === 3) {
        level = 2; // h3 标题显示为 h2 级别
      }
      
      // 跳过空标题
      if (!text) return;

      // 为标题元素添加ID（如果没有的话）
      let id = element.id;
      if (!id) {
        id = generateHeadingId(text, index);
        element.id = id;
      }

      items.push({
        id,
        text,
        level,
        element
      });
    });

    setTocItems(items);
  };

  /**
   * 处理目录项点击事件
   * @param item - 被点击的目录项
   */
  const handleItemClick = (item: TOCItem) => {
    // 滚动到对应的标题位置
    item.element.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });

    // 设置当前激活的标题
    setActiveId(item.id);

    // 调用外部回调函数
    onItemClick?.(item);
  };

  /**
   * 监听滚动事件，更新当前激活的标题
   */
  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const windowHeight = window.innerHeight;
    
    // 找到当前视口中最靠近顶部的标题
    let currentActiveId = '';
    let minDistance = Infinity;

    tocItems.forEach(item => {
      const rect = item.element.getBoundingClientRect();
      const elementTop = rect.top + scrollTop;
      const distance = Math.abs(elementTop - scrollTop - 100); // 100px offset

      if (distance < minDistance && rect.top <= windowHeight * 0.3) {
        minDistance = distance;
        currentActiveId = item.id;
      }
    });

    if (currentActiveId !== activeId) {
      setActiveId(currentActiveId);
    }
  };

  /**
   * 组件挂载时扫描标题，并设置滚动监听
   */
  useEffect(() => {
    // 延迟扫描，确保内容已渲染
    const timer = setTimeout(() => {
      scanHeadings();
    }, 100);

    return () => clearTimeout(timer);
  }, [containerSelector]);

  /**
   * 设置滚动监听
   */
  useEffect(() => {
    if (tocItems.length === 0) return;

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // 初始化激活状态
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [tocItems]);

  /**
   * 根据标题层级计算缩进
   * @param level - 标题层级
   * @returns 缩进的像素值
   */
  const getIndentLevel = (level: number): number => {
    return (level - 1) * 16; // 每级缩进16px
  };

  // 如果没有找到标题，不渲染目录
  if (tocItems.length === 0) {
    return null;
  }

  return (
    <div className={`table-of-contents ${className}`}>
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-foreground">目录</h3>
      </div>
      
      <ScrollArea className="h-full">
        <div className="space-y-1">
          {tocItems.map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              size="sm"
              onClick={() => handleItemClick(item)}
              className={`
                w-full justify-start text-left h-auto py-2 px-2
                text-xs leading-relaxed
                ${activeId === item.id 
                  ? 'bg-primary/10 text-primary font-medium' 
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }
              `}
              style={{ paddingLeft: `${8 + getIndentLevel(item.level)}px` }}
            >
              <span className="truncate">{item.text}</span>
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default TableOfContents;