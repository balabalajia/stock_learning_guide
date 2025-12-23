import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Target } from 'lucide-react';
import { ReactNode } from 'react';

/**
 * 学习概览组件的属性接口
 */
interface LearningOverviewProps {
  /** 学习进度组件 */
  progressComponent: ReactNode;
}

/**
 * 学习概览组件
 * 用于展示学习进度和目标的通用组件
 * 
 * @param props - 组件属性
 * @returns {JSX.Element} 学习概览组件
 */
export const LearningOverview = ({ progressComponent }: LearningOverviewProps) => {
  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <h2 className="text-2xl font-semibold leading-none tracking-tight flex items-center gap-3 pb-2 border-b">
          <Target className="w-6 h-6 text-primary" />
          学习进度与目标
        </h2>
      </CardHeader>
      <CardContent>
        {progressComponent}
      </CardContent>
    </Card>
  );
};