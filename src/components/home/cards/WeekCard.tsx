import { WeekContent } from '@/types/learning';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { DayCard } from './DayCard';
import { ChevronDown, Calendar, Target } from 'lucide-react';
import { useState } from 'react';

/**
 * WeekCard - 周卡片组件
 * 展示某一学习周的标题、目标及包含的每日课程，并支持展开/收起。
 *
 * 参数：
 * - week: 周内容数据，包含周序号、标题、目标与该周的天列表
 * - isActive: 是否为当前高亮周（用于样式表现）
 * - delay: 入场动画延迟秒数
 * - onExpand: 当用户展开该周时触发，回传周序号以便上层更新当前周
 *
 * 返回：JSX.Element 周卡片
 */
interface WeekCardProps {
  week: WeekContent;
  isActive?: boolean;
  delay?: number;
  onExpand?: (weekNumber: number) => void;
}

export function WeekCard({ week, isActive = false, delay = 0, onExpand }: WeekCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card 
      className={`overflow-hidden transition-all duration-300 hover:shadow-card animate-fade-in ${isActive ? 'ring-2 ring-primary/50' : ''}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <Collapsible
        open={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open);
          if (open && onExpand) {
            onExpand(week.week);
          }
        }}
      >
        <CollapsibleTrigger asChild>
          <div className="p-6 cursor-pointer hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-lg bg-primary-light/20">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="default" className="text-xs">
                      第{week.week}周
                    </Badge>
                    <span className="text-sm font-medium text-muted-foreground">
                      {week.days.length}天课程
                    </span>
                  </div>
                  <h4 className="text-lg font-semibold text-foreground">{week.title}</h4>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Target className="h-4 w-4" />
                  <span className="hidden sm:inline">学习目标</span>
                </div>
                <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>
            
            {week.goal && (
              <div className="mt-4 p-3 bg-success-light/10 rounded-lg border-l-4 border-success">
                <p className="text-sm text-foreground font-medium">{week.goal}</p>
              </div>
            )}
          </div>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <div className="px-6 pb-6 space-y-3">
            <div className="h-px bg-border mb-4" />
            {week.days.map((day, index) => (
              <DayCard 
                key={day.day} 
                day={day} 
                delay={index * 0.05}
              />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
