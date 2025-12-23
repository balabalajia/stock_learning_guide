/**
 * 学习日内容目录组件
 * 基于当前学习日的内容结构生成目录导航
 */

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, Target, Award, Lightbulb, FileText, PenTool, CheckCircle, BookOpen, Calculator, TrendingUp, BarChart3, Smartphone, Shield } from 'lucide-react';
import { DayLearningData } from '@/types/learning';
import { loadAndParseMarkdown, getMarkdownFilePath } from '@/utils/markdownParser';
import { getDayConfig, hasSpecialComponents } from '@/config/dayConfigs';

/**
 * 目录项接口
 */
interface TOCItem {
  /** 目录项ID */
  id: string;
  /** 目录项标题 */
  title: string;
  /** 目录项层级 */
  level: number;
  /** 目录项类型 */
  type: 'section' | 'subsection' | 'special-component';
  /** 图标组件 */
  icon?: React.ReactNode;
  /** 子项数量 */
  count?: number;
  /** 特殊组件的tab值（仅当type为special-component时使用） */
  tabValue?: string;
}

/**
 * 学习日内容目录组件属性接口
 */
interface DayContentTOCProps {
  /** 当前学习日 */
  dayNumber: number;
  /** 自定义样式类名 */
  className?: string;
  /** 点击目录项的回调函数 */
  onItemClick?: (item: TOCItem) => void;
}

/**
 * 学习日内容目录组件
 * 根据当前学习日生成结构化的内容目录
 * 
 * @param props - 组件属性
 * @returns {JSX.Element} 学习日内容目录组件
 */
export const DayContentTOC: React.FC<DayContentTOCProps> = ({
  dayNumber,
  className = '',
  onItemClick
}) => {
  const [tocItems, setTocItems] = useState<TOCItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * 生成目录项ID
   * @param type - 目录项类型
   * @param index - 索引
   * @returns 生成的ID
   */
  const generateTOCId = (type: string, index: number): string => {
    return `toc-${type}-${index}`;
  };

  /**
   * 获取特殊组件的图标
   * @param iconName - 图标名称
   * @returns 图标组件
   */
  const getSpecialComponentIcon = (iconName: string): React.ReactNode => {
    const iconMap: Record<string, React.ReactNode> = {
      'Calculator': <Calculator className="w-4 h-4" />,
      'TrendingUp': <TrendingUp className="w-4 h-4" />,
      'BarChart3': <BarChart3 className="w-4 h-4" />,
      'Smartphone': <Smartphone className="w-4 h-4" />,
      'Shield': <Shield className="w-4 h-4" />
    };
    return iconMap[iconName] || <FileText className="w-4 h-4" />;
  };

  /**
   * 根据学习数据生成目录结构
   * @param learningData - 学习数据
   * @returns 目录项数组
   */
  const generateTOCItems = (learningData: DayLearningData): TOCItem[] => {
    const items: TOCItem[] = [];

    // 学习目标部分
    if (learningData.objectives.length > 0) {
      items.push({
        id: generateTOCId('objectives', 0),
        title: '今日学习目标',
        level: 1,
        type: 'section',
        icon: <Target className="w-4 h-4" />,
        count: learningData.objectives.length
      });
    }

    // 核心知识点部分
    if (learningData.keyTopics.length > 0) {
      items.push({
        id: generateTOCId('keyTopics', 0),
        title: '核心知识点',
        level: 1,
        type: 'section',
        icon: <Award className="w-4 h-4" />,
        count: learningData.keyTopics.length
      });
      
      // 添加知识点子项
      learningData.keyTopics.forEach((topic, index) => {
        items.push({
          id: generateTOCId('keyTopic', index),
          title: topic.title,
          level: 2,
          type: 'subsection'
        });
      });
    }

    // 重点难点提示部分
    if (learningData.importantTips.length > 0) {
      items.push({
        id: generateTOCId('importantTips', 0),
        title: '重点难点提示',
        level: 1,
        type: 'section',
        icon: <Lightbulb className="w-4 h-4" />,
        count: learningData.importantTips.length
      });
    }

    // 实战案例分析部分
    if (learningData.caseStudies.length > 0) {
      items.push({
        id: generateTOCId('caseStudies', 0),
        title: '实战案例分析',
        level: 1,
        type: 'section',
        icon: <FileText className="w-4 h-4" />,
        count: learningData.caseStudies.length
      });
    }

    // 课后练习部分
    if (learningData.exercises.length > 0) {
      items.push({
        id: generateTOCId('exercises', 0),
        title: '课后练习',
        level: 1,
        type: 'section',
        icon: <PenTool className="w-4 h-4" />,
        count: learningData.exercises.length
      });
    }

    // 检查是否有特殊组件，如果有则添加到目录最下方（放在最后）
    const dayConfig = getDayConfig(dayNumber);
    if (dayConfig.hasSpecialComponents && dayConfig.tabs) {
      items.push({
        id: generateTOCId('specialComponents', 0),
        title: '互动工具',
        level: 1,
        type: 'section',
        icon: <Calculator className="w-4 h-4 text-yellow-600" />,
        count: dayConfig.tabs.length
      });

      // 添加特殊组件子项
      dayConfig.tabs.forEach((tab, index) => {
        items.push({
          id: generateTOCId('specialComponent', index),
          title: tab.title,
          level: 2,
          type: 'special-component',
          icon: getSpecialComponentIcon(tab.iconName),
          tabValue: tab.value
        });
      });
    }

    return items;
  };

  /**
   * 处理目录项点击事件
   * @param item - 被点击的目录项
   */
  const handleItemClick = (item: TOCItem) => {
    // 如果是特殊组件，需要特殊处理
    if (item.type === 'special-component' && item.tabValue) {
      // 首先查找Tabs容器
      const tabsContainer = document.querySelector('[role="tablist"]');
      
      if (tabsContainer) {
        // 滚动到Tabs容器
        const tabsSection = tabsContainer.closest('.w-full') || tabsContainer.parentElement;
        if (tabsSection) {
          tabsSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
        
        // 延迟后激活对应的tab
        setTimeout(() => {
          // 多种方式查找tab触发器
          let tabTrigger = null;
          
          // 方式1: 通过Radix UI的data-value属性查找
          tabTrigger = tabsContainer.querySelector(`[data-value="${item.tabValue}"]`);
          
          // 方式2: 通过value属性查找
          if (!tabTrigger) {
            tabTrigger = tabsContainer.querySelector(`[value="${item.tabValue}"]`);
          }
          
          // 方式3: 遍历所有tab按钮，检查各种可能的属性
          if (!tabTrigger) {
            const allTabTriggers = tabsContainer.querySelectorAll('button[role="tab"]');
            
            for (const trigger of allTabTriggers) {
              const triggerElement = trigger as HTMLElement;
              // 检查多种可能的属性
              const dataValue = triggerElement.getAttribute('data-value');
              const value = triggerElement.getAttribute('value');
              const ariaControls = triggerElement.getAttribute('aria-controls');
              
              // 检查aria-controls属性是否包含目标值
              const ariaControlsMatch = ariaControls && ariaControls.includes(item.tabValue);
              
              if (dataValue === item.tabValue || value === item.tabValue || ariaControlsMatch) {
                tabTrigger = triggerElement;
                break;
              }
            }
          }
          
          if (tabTrigger && typeof (tabTrigger as HTMLElement).click === 'function') {
            // 确保tab触发器可见并可点击
            (tabTrigger as HTMLElement).focus();
            (tabTrigger as HTMLElement).click();
            
            // 再次确保内容区域可见
            setTimeout(() => {
              const tabContent = document.querySelector(`[data-state="active"][data-orientation="horizontal"]`);
              if (tabContent) {
                tabContent.scrollIntoView({
                  behavior: 'smooth',
                  block: 'nearest'
                });
              }
            }, 200);
          }
        }, 300);
      }
    } else {
      // 普通目录项的处理逻辑
      const targetElement = document.getElementById(item.id) || 
                           document.querySelector(`[data-section="${item.id}"]`);
      
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    }

    // 设置当前激活的目录项
    setActiveId(item.id);

    // 调用外部回调函数
    onItemClick?.(item);
  };

  /**
   * 加载学习内容并生成目录
   */
  const loadLearningContent = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const filePath = getMarkdownFilePath(dayNumber);
      const learningData = await loadAndParseMarkdown(filePath, dayNumber);
      const items = generateTOCItems(learningData);
      
      setTocItems(items);
    } catch (err) {
      console.error('Failed to load learning content:', err);
      setError('加载学习内容失败');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 根据目录项层级计算缩进
   * @param level - 目录项层级
   * @returns 缩进的像素值
   */
  const getIndentLevel = (level: number): number => {
    return (level - 1) * 20; // 每级缩进20px
  };

  /**
   * 组件挂载时加载学习内容
   */
  useEffect(() => {
    loadLearningContent();
  }, [dayNumber]);

  // 显示加载状态
  if (loading) {
    return (
      <div className={`day-content-toc ${className}`}>
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-foreground">学习内容目录</h3>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="text-xs text-muted-foreground">正在加载目录...</div>
        </div>
      </div>
    );
  }

  // 显示错误状态
  if (error) {
    return (
      <div className={`day-content-toc ${className}`}>
        <div className="mb-3">
          <h3 className="text-sm font-semibold text-foreground">学习内容目录</h3>
        </div>
        <div className="flex items-center justify-center py-8">
          <div className="text-xs text-red-500">{error}</div>
        </div>
      </div>
    );
  }

  // 如果没有目录项，不渲染组件
  if (tocItems.length === 0) {
    return null;
  }

  return (
    <div className={`day-content-toc ${className}`}>

      
      <ScrollArea className="h-full">
        <div className="space-y-1">
          {tocItems.map((item) => {
            // 判断是否为互动工具相关项
            const isSpecialToolSection = item.title.includes('互动工具');
            const isSpecialToolItem = item.type === 'special-component';
            
            return (
              <Button
                key={item.id}
                variant="ghost"
                size="sm"
                onClick={() => handleItemClick(item)}
                className={`
                  w-full justify-start text-left h-auto py-2 px-2
                  text-xs leading-relaxed transition-all duration-200
                  ${activeId === item.id 
                    ? 'bg-primary/10 text-primary font-medium' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }
                  ${item.level === 1 ? 'font-medium' : ''}
                  ${isSpecialToolSection ? 
                    'bg-gradient-to-r from-yellow-50 to-amber-50 border border-yellow-200 hover:border-yellow-300 hover:shadow-md hover:shadow-yellow-100 dark:from-yellow-950/20 dark:to-amber-950/20 dark:border-yellow-800 dark:hover:border-yellow-700' 
                    : ''
                  }
                  ${isSpecialToolItem ? 
                    'ml-2 bg-gradient-to-r from-yellow-25 to-amber-25 border-l-2 border-yellow-400 hover:bg-gradient-to-r hover:from-yellow-50 hover:to-amber-50 hover:border-yellow-500 hover:shadow-sm hover:shadow-yellow-200 dark:from-yellow-950/10 dark:to-amber-950/10 dark:border-yellow-600 dark:hover:border-yellow-500' 
                    : ''
                  }
                `}
                style={{ paddingLeft: `${8 + getIndentLevel(item.level)}px` }}
              >
                <div className="flex items-center gap-2 w-full">
                  {item.icon && (
                    <span className={`flex-shrink-0 ${isSpecialToolSection || isSpecialToolItem ? 'text-yellow-600 dark:text-yellow-400' : ''}`}>
                      {item.icon}
                    </span>
                  )}
                  <span className={`truncate flex-1 ${isSpecialToolSection ? 'font-semibold text-yellow-800 dark:text-yellow-200' : ''} ${isSpecialToolItem ? 'text-yellow-700 dark:text-yellow-300' : ''}`}>
                    {item.title}
                  </span>
                  {item.count !== undefined && (
                    <Badge 
                      variant="secondary" 
                      className={`text-xs px-1.5 py-0.5 h-auto ${isSpecialToolSection ? 'bg-yellow-200 text-yellow-800 border-yellow-300 dark:bg-yellow-800 dark:text-yellow-200 dark:border-yellow-600' : ''}`}
                    >
                      {item.count}
                    </Badge>
                  )}
                  {item.type === 'special-component' && (
                    <Badge 
                      variant="outline" 
                      className="text-xs px-1.5 py-0.5 h-auto bg-yellow-100 text-yellow-700 border-yellow-400 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-600 animate-pulse"
                    >
                      ✨ 工具
                    </Badge>
                  )}
                  {item.level === 2 && !isSpecialToolItem && (
                    <ChevronRight className="w-3 h-3 flex-shrink-0" />
                  )}
                  {isSpecialToolItem && (
                    <ChevronRight className="w-3 h-3 flex-shrink-0 text-yellow-600 dark:text-yellow-400" />
                  )}
                </div>
              </Button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};

export default DayContentTOC;