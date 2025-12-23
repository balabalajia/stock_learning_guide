/**
 * 当天内容目录卡片组件
 * 以卡片形式显示当天学习内容的目录导航
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronUp, BookOpen, List } from 'lucide-react';
import { DayContentTOC } from './DayContentTOC';
import { useIsMobile } from '@/hooks/use-mobile';

/**
 * 当天内容目录卡片组件属性接口
 */
interface FloatingTOCProps {
  /** 当前学习日 */
  dayNumber: number;
  /** 是否默认展开 */
  defaultExpanded?: boolean;
  /** 自定义样式类名 */
  className?: string;
  /** 是否显示为侧边栏模式 */
  sidebarMode?: boolean;
}

/**
 * 当天内容目录卡片组件
 * @param dayNumber 当前学习日
 * @param defaultExpanded 是否默认展开
 * @param className 自定义样式类名
 * @param sidebarMode 是否显示为侧边栏模式
 */
export const FloatingTOC: React.FC<FloatingTOCProps> = ({
  dayNumber,
  defaultExpanded = true,
  className = "",
  sidebarMode = false,
}) => {
  const isMobile = useIsMobile();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  // 响应式监听，当屏幕尺寸变化时重新评估展开状态
  useEffect(() => {
    if (!isMobile) {
      setIsExpanded(true);
    } else {
      setIsExpanded(defaultExpanded);
    }
  }, [isMobile, defaultExpanded]);

  return (
    <Card className={`w-full ${sidebarMode ? 'sticky top-4' : ''} ${className}`}>
      <CardHeader className={`${isMobile ? 'p-3' : 'p-4'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className={`${isMobile ? 'h-4 w-4' : 'h-5 w-5'} text-primary`} />
            <CardTitle className={`${isMobile ? 'text-sm' : 'text-base'} font-semibold`}>
              第{dayNumber}天学习内容
            </CardTitle>
          </div>

        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className={`${isMobile ? 'p-3 pt-0' : 'p-4 pt-0'}`}>
          <ScrollArea className={`${isMobile ? 'h-[calc(100vh-400px)]' : 'h-[calc(100vh-300px)]'} w-full`}>
            <div className={`${isMobile ? 'pr-2' : 'pr-3'}`}>
              <DayContentTOC dayNumber={dayNumber} />
            </div>
          </ScrollArea>
        </CardContent>
      )}
    </Card>
  );
};

export default FloatingTOC;