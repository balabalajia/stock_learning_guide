import { LearningOutline } from '@/types/learning';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface ExpectationsCardProps {
  outline: LearningOutline;
}

export function ExpectationsCard({ outline }: ExpectationsCardProps) {
  const milestones = [
    { week: 4, title: '基础阶段', items: outline.expectations.week4, color: 'primary' },
    { week: 8, title: '进阶阶段', items: outline.expectations.week8, color: 'success' },
    { week: 10, title: '实战阶段', items: outline.expectations.week12, color: 'accent' }
  ];

  return (
    <div className="space-y-6">
      {/* Learning Outcomes */}
      <Card className="p-6 shadow-card">
        <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
          <CheckCircle className="h-6 w-6 text-success" />
          学习成果预期
        </h3>
        
        <div className="grid gap-6 md:grid-cols-3">
          {milestones.map((milestone) => (
            <div key={milestone.week} className="space-y-4">
              <div className="flex items-center gap-2 mb-3">
                <Badge 
                  variant={milestone.color === 'primary' ? 'default' : 'secondary'} 
                  className="px-3 py-1 font-medium"
                >
                  第{milestone.week}周后
                </Badge>
                <span className="text-sm font-semibold text-muted-foreground">
                  {milestone.title}
                </span>
              </div>
              
              <div className="space-y-2">
                {milestone.items.map((item, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-foreground">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Important Reminders */}
      <Card className="p-6 shadow-card border-accent/20 bg-accent-light/5">
        <h3 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
          <AlertTriangle className="h-6 w-6 text-accent" />
          重要提醒
        </h3>
        
        <div className="grid gap-3 md:grid-cols-2">
          {outline.reminders.map((reminder, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-background rounded-lg border border-border/50">
              <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
              <span className="text-sm text-foreground font-medium">{reminder}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}