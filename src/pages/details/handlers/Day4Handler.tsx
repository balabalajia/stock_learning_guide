/**
 * Day4Handler - 第4天特殊组件处理器
 * 负责动态加载和渲染第4天（银证转账与资金管理）的特殊组件
 */

import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { AlertCircle } from 'lucide-react';

const TransferTimeRules = React.lazy(() => 
  import('@/components/daily/day4/transfer/TransferTimeRules').then(module => ({ 
    default: module.TransferTimeRules 
  }))
);

const FundManagementCalculator = React.lazy(() => 
  import('@/components/daily/day4/calculator/FundManagementCalculator').then(module => ({ 
    default: module.FundManagementCalculator 
  }))
);

/**
 * 组件加载骨架屏
 * 在组件加载时显示的占位内容
 */
const ComponentSkeleton: React.FC = () => (
  <div className="space-y-4">
    <Skeleton className="h-8 w-3/4" />
    <Skeleton className="h-32 w-full" />
    <div className="space-y-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-4/6" />
    </div>
  </div>
);

/**
 * 组件加载错误处理
 * 当组件加载失败时显示的错误信息
 */
const ComponentError: React.FC<{ componentName: string }> = ({ componentName }) => (
  <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
    <CardContent className="pt-6">
      <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
        <AlertCircle className="h-5 w-5" />
        <div>
          <p className="font-medium">组件加载失败</p>
          <p className="text-sm">无法加载 {componentName} 组件，请刷新页面重试</p>
        </div>
      </div>
    </CardContent>
  </Card>
);

/**
 * 渲染Day4特殊组件的主函数
 * 根据组件名称动态渲染对应的组件
 * 
 * @param componentName - 要渲染的组件名称
 * @returns {JSX.Element} 渲染的组件
 */
const renderDay4Component = (componentName: string): JSX.Element => {
  const renderComponent = () => {
    switch (componentName) {
      case 'time-rules':
        return (
          <Suspense fallback={<ComponentSkeleton />}>
            <TransferTimeRules />
          </Suspense>
        );
      
      case 'fund-calculator':
        return (
          <Suspense fallback={<ComponentSkeleton />}>
            <FundManagementCalculator />
          </Suspense>
        );
      
      default:
        return <ComponentError componentName={componentName} />;
    }
  };

  return (
    <div className="w-full">
      {renderComponent()}
    </div>
  );
};

// Day4特殊组件的动态导入配置
const Day4Components = {
  TransferTimeRules,
  FundManagementCalculator,
};

// 导出Day4Handler对象
export const Day4Handler = {
  components: Day4Components,
  renderComponent: renderDay4Component
};