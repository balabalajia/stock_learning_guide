import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import * as LucideIcons from 'lucide-react';

/**
 * 学习标题卡片组件属性接口
 */
interface LearningTitleCardProps {
  /** 学习标题 */
  title: string;
  /** 天数 */
  dayNumber: number;
  /** 图标名称 */
  iconName?: string;
  /** 预估学习时间 */
  estimatedTime?: string;
  /** 学习描述 */
  description?: string;
}

/**
 * 学习标题卡片组件
 * 用于在学习详情页顶部展示醒目的标题信息，方便截图分享
 * 
 * 设计特点：
 * - 大字体标题，突出显示
 * - 蓝色纯色背景，简洁清晰
 * - 包含天数、图标、时间等关键信息
 * - 响应式设计，适配不同屏幕尺寸
 * 
 * @param props - 组件属性
 * @returns {JSX.Element} 学习标题卡片组件
 */
export const LearningTitleCard: React.FC<LearningTitleCardProps> = ({
  title,
  dayNumber,
  iconName,
  estimatedTime,
  description
}) => {
  // 动态获取图标组件
  const IconComponent = React.useMemo(() => {
    if (!iconName) return LucideIcons.BookOpen;
    return (LucideIcons as any)[iconName] || LucideIcons.BookOpen;
  }, [iconName]);

  return (
    <Card className="mb-8 overflow-hidden border-0 shadow-2xl">
      <div className="relative">
        {/* 蓝色纯色背景 */}
        <div className="absolute inset-0 bg-blue-600" />
        
        {/* 装饰性图案 */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-4 w-32 h-32 rounded-full bg-white/20" />
          <div className="absolute bottom-4 left-4 w-24 h-24 rounded-full bg-white/10" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-white/5" />
        </div>

        <CardContent className="relative p-8 md:p-12">
          <div className="flex flex-col items-center text-center text-white space-y-6">
            
            {/* 主标题区域 */}
            <div className="flex items-center space-x-4">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight max-w-4xl">
                {title}
              </h1>
            </div>

            {/* 描述信息 */}
            {description && (
              <p className="text-lg md:text-xl text-white/90 max-w-3xl leading-relaxed">
                {description}
              </p>
            )}

          </div>
        </CardContent>
      </div>
    </Card>
  );
};

export default LearningTitleCard;