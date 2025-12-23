import { CheckCircle, Circle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { LearningContentCard } from './LearningContentCard';

/**
 * 学习目标项接口
 */
interface LearningObjective {
  /** 目标文本 */
  text: string;
  /** 是否已完成 */
  completed: boolean;
}

/**
 * 学习目标组件属性接口
 */
interface LearningObjectivesProps {
  /** 学习目标列表 */
  objectives: LearningObjective[];
  /** 组件标题 */
  title?: string;
  /** 组件描述 */
  description?: string;
}

/**
 * 学习目标展示组件
 * 统一展示学习目标列表和完成进度
 * 
 * @param props - 组件属性
 * @returns {JSX.Element} 学习目标组件
 */
export const LearningObjectives = ({
  objectives,
  title = '学习目标',
  description = '本节课程的学习目标和完成情况'
}: LearningObjectivesProps) => {
  /**
   * 计算完成进度百分比
   * @returns 完成进度（0-100）
   */
  const getCompletionPercentage = (): number => {
    if (objectives.length === 0) return 0;
    const completedCount = objectives.filter(obj => obj.completed).length;
    return Math.round((completedCount / objectives.length) * 100);
  };

  /**
   * 获取完成状态的徽章文本
   * @returns 徽章显示文本
   */
  const getCompletionBadge = (): string => {
    const completedCount = objectives.filter(obj => obj.completed).length;
    return `${completedCount}/${objectives.length} 已完成`;
  };

  const completionPercentage = getCompletionPercentage();

  return (
    <LearningContentCard
      title={title}
      description={description}
      badge={getCompletionBadge()}
      badgeVariant={completionPercentage === 100 ? 'default' : 'secondary'}
    >
      <div className="space-y-4">
        {/* 进度条 */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">完成进度</span>
            <span className="font-medium">{completionPercentage}%</span>
          </div>
          <Progress value={completionPercentage} className="h-2" />
        </div>

        {/* 学习目标列表 */}
        <div className="space-y-3">
          {objectives.map((objective, index) => (
            <div
              key={index}
              className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                objective.completed
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-gray-50 border border-gray-200'
              }`}
            >
              {/* 完成状态图标 */}
              {objective.completed ? (
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
              )}
              
              {/* 目标文本 */}
              <span
                className={`text-sm leading-relaxed ${
                  objective.completed
                    ? 'text-green-800 line-through'
                    : 'text-gray-700'
                }`}
              >
                {objective.text}
              </span>
            </div>
          ))}
        </div>

        {/* 完成状态提示 */}
        {completionPercentage === 100 && (
          <div className="mt-4 p-3 bg-green-100 border border-green-200 rounded-lg">
            <p className="text-sm text-green-800 font-medium">
              🎉 恭喜！您已完成所有学习目标
            </p>
          </div>
        )}
      </div>
    </LearningContentCard>
  );
};