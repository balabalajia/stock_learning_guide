import { PhaseContent } from '@/types/learning';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { WeekCard } from './WeekCard';
import { CalendarDays, Target, BookOpen } from 'lucide-react';

/**
 * PhaseCard - 学习阶段卡片
 * 展示一个学习阶段的标题、覆盖周范围与各周卡片。
 *
 * 参数：
 * - phase: 阶段内容数据，包含阶段编号、标题、周范围与周明细
 * - isActive: 是否为当前高亮阶段（用于样式表现）
 * - onWeekExpand: 当子周卡片被展开时回调，传递周序号给上层
 *
 * 返回：JSX.Element 阶段卡片
 */
interface PhaseCardProps {
  phase: PhaseContent;
  isActive?: boolean;
  onWeekExpand?: (weekNumber: number) => void;
}

export function PhaseCard({ phase, isActive = false, onWeekExpand }: PhaseCardProps) {
  const phaseColors = {
    1: 'bg-gradient-primary',
    2: 'bg-gradient-success', 
    3: 'bg-gradient-accent'
  };

  const phaseIcons = {
    1: BookOpen,
    2: Target,
    3: CalendarDays
  };

  const Icon = phaseIcons[phase.phase as keyof typeof phaseIcons] || BookOpen;

  return (
    <Card className={`p-8 shadow-card transition-all duration-300 hover:shadow-floating ${isActive ? 'ring-2 ring-primary' : ''}`}>
      <div className="space-y-6">
        {/* Phase Header */}
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl ${phaseColors[phase.phase as keyof typeof phaseColors]} shadow-elegant`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="secondary" className="text-sm font-medium">
                第{phase.phase}阶段
              </Badge>
              <Badge variant="outline" className="text-xs">
                第{phase.weeks[0]}-{phase.weeks[phase.weeks.length - 1]}周
              </Badge>
            </div>
            <h3 className="text-2xl font-bold text-foreground">{phase.title}</h3>
          </div>
        </div>

        {/* Weeks Grid */}
        <div className="grid gap-4">
          {phase.content.map((week, index) => (
            <WeekCard 
              key={week.week}
              week={week}
              isActive={isActive}
              delay={index * 0.1}
              onExpand={onWeekExpand}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}
