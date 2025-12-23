/**
 * 左侧侧边栏组件
 * 整合课程总目录和当天内容目录，支持收起/展开功能
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ChevronLeft, 
  ChevronRight, 
  Menu,
  Calendar,
  BookOpen
} from 'lucide-react';
import { CourseTOC } from './CourseTOC';
import { FloatingTOC } from './FloatingTOC';
import { useIsMobile } from '@/hooks/use-mobile';

/**
 * 左侧侧边栏组件属性接口
 */
interface LeftSidebarProps {
  /** 当前学习日 */
  currentDay: number;
  /** 是否默认展开 */
  defaultExpanded?: boolean;
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 左侧侧边栏组件
 * 将课程总目录和当天内容目录整合到左侧，支持收起/展开
 * 
 * @param props - 组件属性
 * @returns {JSX.Element} 左侧侧边栏组件
 */
export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  currentDay,
  defaultExpanded = true,
  className = ''
}) => {
  const isMobile = useIsMobile();
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [activeTab, setActiveTab] = useState<'course' | 'content'>('content');

  /**
   * 响应式处理：移动端自动收起侧边栏
   */
  useEffect(() => {
    if (isMobile) {
      setIsExpanded(false);
    } else {
      setIsExpanded(defaultExpanded);
    }
  }, [isMobile, defaultExpanded]);

  /**
   * 切换侧边栏展开/收起状态
   */
  const toggleSidebar = () => {
    setIsExpanded(!isExpanded);
  };

  /**
   * 切换活动标签页
   * @param tab - 目标标签页
   */
  const switchTab = (tab: 'course' | 'content') => {
    setActiveTab(tab);
  };

  return (
    <div className={`relative ${className}`}>
      {/* 侧边栏主体 - 从页眉下方开始，避免被遮挡 */}
      <div 
        className={`
          fixed left-0 top-[73px] h-[calc(100vh-73px)] bg-background border-r border-border z-40
          transition-all duration-300 ease-in-out
          ${isExpanded 
            ? (isMobile ? 'w-80' : 'w-72') 
            : 'w-12'
          }
          ${isMobile && isExpanded ? 'shadow-lg' : ''}
        `}
      >
        {/* 顶部控制栏 */}
        <div className="flex items-center justify-between p-3 border-b border-border">
          {isExpanded && (
            <div className="flex items-center gap-2">
              <Menu className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">学习导航</span>
            </div>
          )}
          
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSidebar}
            className="h-8 w-8 p-0 hover:bg-muted"
            title={isExpanded ? '收起侧边栏' : '展开侧边栏'}
          >
            {isExpanded ? (
              <ChevronLeft className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </Button>
        </div>

        {/* 侧边栏内容 - 高度 = 视口高度 - 页眉高度(73px) - 顶部控制栏高度(60px) */}
        {isExpanded && (
          <div className="flex flex-col h-[calc(100vh-133px)]">
            {/* 标签页切换 */}
            <div className="flex border-b border-border">
              <Button
                variant={activeTab === 'content' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => switchTab('content')}
                className="flex-1 rounded-none border-r border-border"
              >
                <BookOpen className="w-4 h-4 mr-1" />
                <span className="text-xs">当天内容</span>
              </Button>
              <Button
                variant={activeTab === 'course' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => switchTab('course')}
                className="flex-1 rounded-none"
              >
                <Calendar className="w-4 h-4 mr-1" />
                <span className="text-xs">课程大纲</span>
              </Button>
            </div>

            {/* 内容区域 */}
            <div className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-3">
                  {activeTab === 'content' ? (
                    <FloatingTOC 
                      dayNumber={currentDay}
                      defaultExpanded={true}
                      sidebarMode={true}
                      className="border-0 shadow-none bg-transparent"
                    />
                  ) : (
                    <CourseTOC 
                      currentDay={currentDay}
                      sidebarMode={true}
                      className="border-0 shadow-none bg-transparent"
                    />
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>
        )}

        {/* 收起状态下的快捷按钮 */}
        {!isExpanded && (
          <div className="flex flex-col items-center gap-2 p-2 mt-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setActiveTab('content');
                setIsExpanded(true);
              }}
              className="h-8 w-8 p-0"
              title="当天内容目录"
            >
              <BookOpen className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setActiveTab('course');
                setIsExpanded(true);
              }}
              className="h-8 w-8 p-0"
              title="课程大纲"
            >
              <Calendar className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>

      {/* 移动端遮罩层 */}
      {isMobile && isExpanded && (
        <div 
          className="fixed inset-0 bg-black/20 z-30"
          onClick={toggleSidebar}
        />
      )}

      {/* 占位符，防止内容被侧边栏遮挡 */}
      <div 
        className={`
          transition-all duration-300 ease-in-out
          ${isExpanded && !isMobile ? 'w-72' : 'w-12'}
        `} 
      />
    </div>
  );
};

export default LeftSidebar;