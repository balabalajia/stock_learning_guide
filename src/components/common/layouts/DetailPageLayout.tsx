import { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { LeftSidebar } from '@/components/common/LeftSidebar';
import { useIsMobile } from '@/hooks/use-mobile';


/**
 * 详细页面布局组件的属性接口
 */
interface DetailPageLayoutProps {
  /** 页面标题 */
  title: string;
  /** 页面描述 */
  description: string;
  /** 页面图标组件 */
  icon: ReactNode;
  /** 预计学习时间 */
  estimatedTime: string;
  /** 页面主要内容 */
  children: ReactNode;
  /** 可选的页面底部内容 */
  footer?: ReactNode;
}

/**
 * 详细页面通用布局组件
 * 为所有学习日的详细页面提供统一的页面结构和样式
 * 
 * @param props - 布局组件属性
 * @returns {JSX.Element} 详细页面布局
 */
export const DetailPageLayout = ({
  title,
  description,
  icon,
  estimatedTime,
  children,
  footer
}: DetailPageLayoutProps) => {
  const navigate = useNavigate();
  const { dayNumber: dayParam } = useParams<{ dayNumber: string }>();
  const currentDay = parseInt(dayParam || '1', 10);
  const isMobile = useIsMobile();

  /**
   * 返回主页面的处理函数
   */
  const handleGoBack = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      {/* 页面头部导航栏 */}
      <div className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {/* 返回按钮 */}
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleGoBack}
                className="flex items-center gap-2 hover:bg-primary/10"
              >
                <ArrowLeft className="w-4 h-4" />
                返回主页
              </Button>
              
              <div className="h-6 w-px bg-border" />
              
              {/* 页面标题区域 */}
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  {icon}
                </div>
                <div>
                  <h1 className="text-xl font-bold">{title}</h1>
                  <p className="text-sm text-muted-foreground">{description}</p>
                </div>
              </div>
            </div>
            
            {/* 学习时间徽章 */}
            <Badge variant="secondary" className="flex items-center gap-2">
              <Clock className="w-3 h-3" />
              预计学习时间：{estimatedTime}
            </Badge>
          </div>
        </div>
      </div>

      {/* 主体内容区域 - 使用 flex 布局 */}
      <div className="flex">
        {/* 左侧侧边栏 */}
        <LeftSidebar 
          currentDay={currentDay}
          defaultExpanded={true}
        />

        {/* 主要内容区域 */}
        <div className="flex-1 min-w-0">
          <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto space-y-8">
              {children}
            </div>
          </div>
        </div>
      </div>

      {/* 页面底部 */}
      {footer && (
        <div className="container mx-auto px-4 pb-8">
          <div className="pt-8 border-t">
            {footer}
          </div>
        </div>
      )}
    </div>
  );
};