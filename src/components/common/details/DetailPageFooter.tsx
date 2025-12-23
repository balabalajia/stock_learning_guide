import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { hasDetailPage, generateDayRoute } from '@/routes/detailRoutes';

/**
 * 详细页面底部组件的属性接口
 */
interface DetailPageFooterProps {
  /** 当前学习日 */
  currentDay: number;
  /** 完成提示文本 */
  completionText?: string;
}

/**
 * 详细页面底部导航组件
 * 提供返回主页和学习进度提示的统一底部导航
 * 
 * @param props - 组件属性
 * @returns {JSX.Element} 详细页面底部组件
 */
export const DetailPageFooter = ({ 
  currentDay, 
  completionText 
}: DetailPageFooterProps) => {
  const navigate = useNavigate();

  /**
   * 返回主页面的处理函数
   */
  const handleGoBack = () => {
    navigate('/');
  };

  /**
   * 跳转到下一天内容的处理函数
   */
  const handleNextDay = () => {
    const nextDay = currentDay + 1;
    if (hasDetailPage(nextDay)) {
      navigate(generateDayRoute(nextDay));
    }
  };

  /**
   * 检查是否有下一天的内容可以跳转
   */
  const hasNextDay = () => {
    const nextDay = currentDay + 1;
    return hasDetailPage(nextDay);
  };

  /**
   * 生成默认的完成提示文本
   */
  const getDefaultCompletionText = () => {
    const nextDay = currentDay + 1;
    if (nextDay <= 84) { // 假设总共84天的学习计划
      return `完成第${currentDay}天学习后，可以继续学习第${nextDay}天内容`;
    }
    return `恭喜完成第${currentDay}天的学习！`;
  };

  return (
    <div className="flex justify-between items-center">
      {/* 返回按钮 */}
      <Button 
        variant="outline" 
        onClick={handleGoBack}
        className="flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        返回学习大纲
      </Button>
      
      {/* 中间的学习进度提示 */}
      <div className="text-sm text-muted-foreground text-center flex-1 mx-4">
        {completionText || getDefaultCompletionText()}
      </div>

      {/* 下一天按钮 */}
      {hasNextDay() && (
        <Button 
          onClick={handleNextDay}
          className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white shadow-lg hover:shadow-xl transition-all duration-300"
        >
          继续学习第{currentDay + 1}天
          <ArrowRight className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
};