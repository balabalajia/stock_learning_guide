import { LearningOutline } from '@/types/learning';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar, Clock, Target, TrendingUp } from 'lucide-react';

interface ProgressHeaderProps {
  outline: LearningOutline;
  currentWeek?: number;
}

export function ProgressHeader({ outline, currentWeek = 1 }: ProgressHeaderProps) {
  const progressPercentage = (currentWeek / outline.schedule.totalWeeks) * 100;

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground leading-tight">
          {outline.title}
        </h1>
        <h2 className="text-xl md:text-2xl text-primary font-semibold">
          {outline.subtitle}
        </h2>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          {outline.description}
        </p>
      </div>

      {/* Schedule Overview */}
      <Card className="p-6 bg-gradient-subtle shadow-card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary-light/20">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">总周期</p>
              <p className="font-semibold text-foreground">{outline.schedule.totalWeeks}周</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-success-light/20">
              <Clock className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">每日学习</p>
              <p className="font-semibold text-foreground">{outline.schedule.dailyTime}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent-light/20">
              <TrendingUp className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">学习频率</p>
              <p className="font-semibold text-foreground">{outline.schedule.frequency}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary-light/20">
              <Target className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">学习目标</p>
              <p className="font-semibold text-foreground">实盘操作</p>
            </div>
          </div>
        </div>
      </Card>


    </div>
  );
}