import { DayContent } from '@/types/learning';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Star, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { hasDetailPage, generateDayRoute } from '@/routes/detailRoutes';

interface DayCardProps {
  day: DayContent;
  delay?: number;
}

export function DayCard({ day, delay = 0 }: DayCardProps) {
  const navigate = useNavigate();
  
  /**
   * 处理卡片点击事件
   * 根据路由配置判断是否有对应的详细页面
   */
  const handleCardClick = () => {
    if (hasDetailPage(day.day)) {
      navigate(generateDayRoute(day.day));
    }
  };
  
  // 判断是否有详细页面可跳转
  const hasDetail = hasDetailPage(day.day);
  
  return (
    <Card 
      className={`p-4 bg-gradient-subtle border-border/50 animate-slide-in transition-all duration-300 ${
        hasDetail ? 'cursor-pointer hover:shadow-lg hover:scale-[1.02] hover:border-primary/30' : ''
      }`}
      style={{ animationDelay: `${delay}s` }}
      onClick={handleCardClick}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-accent-light/20 flex-shrink-0">
          <BookOpen className="h-4 w-4 text-accent" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-xs px-2 py-1">
              第{day.day}天
            </Badge>
            <h5 className="text-sm font-semibold text-foreground truncate flex items-center gap-2">
              {day.title}
              {hasDetail && (
                <ExternalLink className="h-3 w-3 text-primary opacity-70" />
              )}
            </h5>
          </div>
          
          <div className="space-y-1.5">
            {day.content.map((item, index) => (
              <div key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                <div className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-2 flex-shrink-0" />
                <span className="flex-1">{item}</span>
              </div>
            ))}
          </div>
          
          {day.highlight && (
            <div className="mt-3 p-2 bg-accent-light/10 rounded-md border-l-2 border-accent">
              <div className="flex items-center gap-2">
                <Star className="h-3 w-3 text-accent" />
                <span className="text-xs font-medium text-accent">重点</span>
              </div>
              <p className="text-xs text-foreground mt-1">{day.highlight}</p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}