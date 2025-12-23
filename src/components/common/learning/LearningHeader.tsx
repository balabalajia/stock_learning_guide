/**
 * 学习页面头部组件
 * 显示当前学习日的基本信息，包括标题、时长和目标
 */

import { Clock, Target, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

/**
 * 学习头部组件属性接口
 */
interface LearningHeaderProps {
  /** 学习日编号 */
  day?: number;
  /** 学习主题标题 */
  title?: string;
  /** 预计学习时长 */
  duration?: string;
  /** 学习目标描述 */
  objective?: string;
}

/**
 * 学习页面头部组件
 * 提供统一的学习页面头部样式和信息展示
 * 
 * @param props - 组件属性
 * @returns 学习头部组件
 */
export function LearningHeader({
  day = 1,
  title = "券商选择攻略",
  duration = "60-90分钟",
  objective = "掌握券商选择要点"
}: LearningHeaderProps) {
  return (
    <Card className="bg-gradient-subtle border-0 shadow-elegant">
      <CardHeader className="text-center pb-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Calendar className="h-5 w-5 text-primary" />
          <Badge variant="outline" className="border-primary text-primary">
            第{day}天
          </Badge>
        </div>
        <CardTitle className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          {title}
        </CardTitle>
        <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground mt-3">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            <span>{duration}</span>
          </div>
          <div className="flex items-center gap-1">
            <Target className="h-4 w-4" />
            <span>{objective}</span>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}