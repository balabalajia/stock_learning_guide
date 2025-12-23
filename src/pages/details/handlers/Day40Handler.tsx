/**
 * Day40Handler：负责在详情页根据Tab加载Day40的特殊组件
 *
 * 设计说明：
 * - 延续 Day39Handler 的模式：lazy 动态加载组件，基于 tabValue 映射到具体组件
 * - 组件包含四类：仪表盘（dashboard）、行业对比（comparison）、清单（checklist）、练习测验（practice-quiz）
 */
import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 组件名称枚举，用于匹配 lazy import
 */
type ComponentName =
  | 'RevenueProfitDashboard'
  | 'ProfitabilityComparison'
  | 'GrowthQualityChecklist'
  | 'RevenueProfitPracticeQuiz';

/**
 * 基于组件名称进行动态导入
 * @param name 组件名称
 */
function lazyImport(name: ComponentName) {
  switch (name) {
    case 'RevenueProfitDashboard':
      return React.lazy(() => import('@/components/daily/day40/dashboard/RevenueProfitDashboard').then(m => ({ default: m.RevenueProfitDashboard })));
    case 'ProfitabilityComparison':
      return React.lazy(() => import('@/components/daily/day40/comparison/ProfitabilityComparison').then(m => ({ default: m.ProfitabilityComparison })));
    case 'GrowthQualityChecklist':
      return React.lazy(() => import('@/components/daily/day40/checklist/GrowthQualityChecklist').then(m => ({ default: m.GrowthQualityChecklist })));
    default:
      return null as any;
  }
}

/**
 * 将 Tab 名称映射到组件名称
 */
function mapTabToComponent(tab: string): ComponentName | null {
  switch (tab) {
    case 'dashboard':
      return 'RevenueProfitDashboard';
    case 'comparison':
      return 'ProfitabilityComparison';
    case 'checklist':
      return 'GrowthQualityChecklist';
    case 'practice-quiz':
      return 'RevenueProfitPracticeQuiz';
    default:
      return null;
  }
}

/**
 * Day40Handler 属性
 */
interface Day40HandlerProps {
  componentName?: string; // 兼容 DayDetail 的传参格式（其实这里传递的是 tabValue）
  tabValue?: string; // 如果直接传 tabValue 更直观
}

/**
 * Day40Handler 主体：根据 tab 渲染对应的 Day40 组件
 */
export const Day40Handler: React.FC<Day40HandlerProps> = ({ componentName, tabValue }) => {
  const tab = (tabValue || componentName || 'dashboard');
  const mapped = mapTabToComponent(tab);
  const LazyComp = mapped ? lazyImport(mapped) : null;

  if (!LazyComp) {
    return <div className="text-sm text-muted-foreground">当前标签不支持特殊组件：{tab}</div>;
  }

  return (
    <Suspense fallback={<Skeleton className="w-full h-40" />}>
      <LazyComp />
    </Suspense>
  );
};

/**
 * 为兼容部分详情页调用方式，提供函数式默认导出：
 * DayDetail 可能以 Day40Handler(tabValue) 的形式调用。
 */
export default function Day40HandlerFunc(tabValue: string): JSX.Element {
  return <Day40Handler tabValue={tabValue} />;
}