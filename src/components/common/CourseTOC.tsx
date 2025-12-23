/**
 * 课程总目录组件
 * 在学习页面右侧显示整个课程的目录，支持跳转到不同天数的学习内容
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { dayConfigs } from '@/config/dayConfigs';


/**
 * 课程总目录组件属性接口
 */
interface CourseTOCProps {
  /** 当前学习日 */
  currentDay: number;
  /** 自定义样式类名 */
  className?: string;
  /** 是否显示为侧边栏模式 */
  sidebarMode?: boolean;
}

const getPhaseByDay = (day: number): string => {
  if (day >= 1 && day <= 24) return '实战基础准备';
  if (day >= 25 && day <= 48) return '技术分析基础';
  return '风险管理与实战';
};


/**
 * 课程总目录组件
 * 显示整个课程的学习大纲，支持跳转到不同天数的学习内容
 * 
 * @param props - 组件属性
 * @returns {JSX.Element} 课程总目录组件
 */
export const CourseTOC: React.FC<CourseTOCProps> = ({
  currentDay,
  className = '',
  sidebarMode = false
}) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [expandedPhases, setExpandedPhases] = useState<Set<string>>(new Set(['实战基础准备', '技术分析基础', '风险管理与实战']));

  /**
   * 处理章节点击事件
   * @param day - 目标天数
   */
  const handleChapterClick = (day: number) => {
    navigate(`/day/${day}`);
  };

  /**
   * 切换阶段展开状态
   * @param phase - 阶段名称
   */
  const togglePhase = (phase: string) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phase)) {
      newExpanded.delete(phase);
    } else {
      newExpanded.add(phase);
    }
    setExpandedPhases(newExpanded);
  };

  const chapters = Array.from({ length: 60 }, (_, idx) => {
    const day = idx + 1;
    const cfg = dayConfigs[day];
    const meta = cfg?.metadataOverride;
    return {
      day,
      title: meta?.title ?? `第${day}天`,
      description: meta?.description ?? '',
      iconName: meta?.iconName ?? 'Calendar',
      estimatedTime: meta?.estimatedTime ?? '',
      phase: getPhaseByDay(day),
    };
  });

  const chaptersByPhase: Record<string, typeof chapters> = {};
  for (const chapter of chapters) {
    (chaptersByPhase[chapter.phase] ??= []).push(chapter);
  }

  /**
   * 获取阶段颜色
   * @param phase - 阶段名称
   * @returns 颜色类名
   */
  const getPhaseColor = (phase: string): string => {
    const colorMap: Record<string, string> = {
      '实战基础准备': 'bg-blue-50 text-blue-700 border-blue-200',
      '技术分析基础': 'bg-orange-50 text-orange-700 border-orange-200',
      '风险管理与实战': 'bg-red-50 text-red-700 border-red-200'
    };
    return colorMap[phase] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  return (
    <Card className={`w-full ${sidebarMode ? 'sticky top-4' : ''} ${className}`}>
      <CardHeader className={`${isMobile ? 'p-3' : 'p-4'}`}>
        <CardTitle className={`flex items-center gap-2 ${isMobile ? 'text-sm' : 'text-base'} font-semibold`}>
          <Calendar className={`${isMobile ? 'w-4 h-4' : 'w-5 h-5'} text-primary`} />
          课程大纲
        </CardTitle>
        <p className={`${isMobile ? 'text-xs' : 'text-sm'} text-muted-foreground`}>
          60天系统化股票学习路径
        </p>
      </CardHeader>
      
      <CardContent className={`${isMobile ? 'p-3 pt-0' : 'p-4 pt-0'}`}>
        <ScrollArea className={`${isMobile ? 'h-[calc(100vh-400px)]' : 'h-[calc(100vh-300px)]'} w-full`}>
          <div className={`${isMobile ? 'pr-2' : 'pr-3'} space-y-4`}>
            {Object.entries(chaptersByPhase).map(([phase, chapters]) => (
              <div key={phase} className="space-y-1">
                {/* 阶段标题 */}
                <Button
                  variant="ghost"
                  onClick={() => togglePhase(phase)}
                  className="w-full justify-between p-1 h-auto"
                >
                  <Badge 
                    variant="outline" 
                    className={`${getPhaseColor(phase)} font-medium text-xs`}
                  >
                    {phase} ({chapters.length}天)
                  </Badge>
                  <ChevronRight 
                    className={`w-3 h-3 transition-transform ${
                      expandedPhases.has(phase) ? 'rotate-90' : ''
                    }`} 
                  />
                </Button>

                {/* 阶段章节列表 */}
                {expandedPhases.has(phase) && (
                  <div className="space-y-0.5 ml-2">
                    {chapters.map((chapter) => (
                      <Button
                        key={chapter.day}
                        variant={currentDay === chapter.day ? "default" : "ghost"}
                        onClick={() => handleChapterClick(chapter.day)}
                        className={`
                          w-full justify-start ${isMobile ? 'p-1' : 'p-1.5'} h-auto text-left
                          ${currentDay === chapter.day 
                            ? 'bg-primary text-primary-foreground shadow-sm' 
                            : 'hover:bg-muted/50'
                          }
                        `}
                      >
                        <div className={`flex items-start ${isMobile ? 'gap-1' : 'gap-1.5'} w-full`}>

                          <div className="flex-1 min-w-0">
                            <div className={`flex items-center gap-1 ${isMobile ? 'mb-0' : 'mb-0.5'}`}>
                              <span className={`font-medium ${isMobile ? 'text-[10px]' : 'text-xs'}`}>
                                {chapter.title}
                              </span>

                            </div>
                            <p className={`${isMobile ? 'text-[8px]' : 'text-[10px]'} ${
                              currentDay === chapter.day 
                                ? 'text-primary-foreground/80' 
                                : 'text-muted-foreground'
                            } line-clamp-2`}>
                              {chapter.description}
                            </p>
                          </div>
                        </div>
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default CourseTOC;
