import { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LucideIcon } from 'lucide-react';

/**
 * 学习内容卡片组件的属性接口
 */
interface LearningContentCardProps {
  /** 卡片标题 */
  title: string;
  /** 卡片描述（可选） */
  description?: string;
  /** 卡片图标 */
  icon?: LucideIcon;
  /** 卡片徽章文本（可选） */
  badge?: string;
  /** 徽章变体样式 */
  badgeVariant?: 'default' | 'secondary' | 'destructive' | 'outline';
  /** 卡片内容 */
  children: ReactNode;
  /** 自定义CSS类名 */
  className?: string;
}

/**
 * 学习内容卡片组件
 * 为学习页面提供统一的卡片样式和结构
 * 
 * @param props - 卡片组件属性
 * @returns {JSX.Element} 学习内容卡片
 */
export const LearningContentCard = ({
  title,
  description,
  icon: Icon,
  badge,
  badgeVariant = 'secondary',
  children,
  className = ''
}: LearningContentCardProps) => {
  return (
    <Card className={`transition-all duration-200 hover:shadow-lg ${className}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="p-2 rounded-lg bg-primary/10">
                <Icon className="w-5 h-5 text-primary" />
              </div>
            )}
            <div>
              <CardTitle className="text-lg">{title}</CardTitle>
              {description && (
                <p className="text-sm text-muted-foreground mt-1">
                  {description}
                </p>
              )}
            </div>
          </div>
          {badge && (
            <Badge variant={badgeVariant}>
              {badge}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
};