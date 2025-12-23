/**
 * 学习目标组件
 * 显示当前学习日的目标列表，支持进度跟踪和交互式完成标记
 */

import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// 注意：learningGoals 现在通过 props 传入，不再从 brokerData 导入
import { LearningGoal } from "@/types/broker";

/**
 * 学习目标组件属性接口
 */
interface LearningGoalsProps {
  /** 自定义学习目标列表（可选） */
  customGoals?: LearningGoal[];
  /** 是否显示进度条 */
  showProgress?: boolean;
}

/**
 * 学习目标组件
 * 提供交互式的学习目标跟踪功能
 * 
 * @param props - 组件属性
 * @returns 学习目标组件
 */
export function LearningGoals({ 
  customGoals, 
  showProgress = true 
}: LearningGoalsProps) {
  // 使用自定义目标或空数组作为默认值
  const [goals, setGoals] = useState<LearningGoal[]>(customGoals || []);

  /**
   * 切换目标完成状态
   * @param id - 目标ID
   */
  const toggleGoal = (id: string) => {
    setGoals(goals.map(goal => 
      goal.id === id ? { ...goal, completed: !goal.completed } : goal
    ));
  };

  // 计算完成进度
  const completedCount = goals.filter(goal => goal.completed).length;
  const progress = (completedCount / goals.length) * 100;

  return (
    <Card className="shadow-card hover:shadow-elegant transition-all duration-300">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="text-xl">学习目标</span>
          <div className="text-sm text-muted-foreground">
            {completedCount}/{goals.length} 完成
          </div>
        </CardTitle>
        {showProgress && (
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-gradient-success h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {goals.map((goal) => (
          <div
            key={goal.id}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
            onClick={() => toggleGoal(goal.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleGoal(goal.id);
              }
            }}
          >
            {goal.completed ? (
              <CheckCircle2 className="h-5 w-5 text-success flex-shrink-0" />
            ) : (
              <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0" />
            )}
            <span 
              className={`text-sm ${
                goal.completed 
                  ? "line-through text-muted-foreground" 
                  : "text-card-foreground"
              }`}
            >
              {goal.title}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}