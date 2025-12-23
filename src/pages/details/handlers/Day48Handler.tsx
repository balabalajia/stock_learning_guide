/**
 * 第48天特殊组件处理器（Day48Handler）——第二阶段总结（2025-11-14）
 *
 * 概述：
 * - 负责“第二阶段总结”的特殊卡片按需加载与渲染
 * - 覆盖四类组件：阶段总结仪表盘、候选对比、纪律清单、计划生成器
 * - 延续 Day42 的模式：基于 tabValue 映射并使用 React.lazy 动态导入
 */
import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 可用组件名称类型
 */
type Day48ComponentName =
  | 'PhaseSummaryDashboard'
  | 'CandidateComparison'
  | 'DisciplineChecklist'
  | 'PlanBuilder';

/**
 * 基于组件名称进行动态导入
 *
 * @param name 组件名称
 * @returns Lazy 组件或 null
 */
function lazyImport(name: Day48ComponentName): React.LazyExoticComponent<React.ComponentType<unknown>> | null {
  switch (name) {
    case 'PhaseSummaryDashboard':
      return React.lazy(() => import('@/components/daily/day48/dashboard/PhaseSummaryDashboard').then(m => ({ default: m.default })));
    case 'CandidateComparison':
      return React.lazy(() => import('@/components/daily/day48/comparison/CandidateComparison').then(m => ({ default: m.default })));
    case 'DisciplineChecklist':
      return React.lazy(() => import('@/components/daily/day48/checklist/DisciplineChecklist').then(m => ({ default: m.default })));
    case 'PlanBuilder':
      return React.lazy(() => import('@/components/daily/day48/tools/PlanBuilder').then(m => ({ default: m.default })));
    default:
      return null;
  }
}

/**
 * 将 Tab 名称映射到组件名称
 *
 * @param tab Tab 值
 * @returns 组件名称或 null
 */
function mapTabToComponent(tab: string): Day48ComponentName | null {
  switch (tab) {
    case 'phase-summary':
      return 'PhaseSummaryDashboard';
    case 'candidate-comparison':
      return 'CandidateComparison';
    case 'discipline-checklist':
      return 'DisciplineChecklist';
    case 'plan-builder':
      return 'PlanBuilder';
    default:
      return null;
  }
}

/**
 * Day48Handler 属性
 */
interface Day48HandlerProps {
  componentName?: string;
  tabValue?: string;
}

/**
 * Day48Handler 主体：根据 tab 渲染对应的 Day48 组件
 *
 * @param props 传入可选 componentName 或 tabValue
 * @returns JSX.Element
 */
export const Day48Handler: React.FC<Day48HandlerProps> = ({ componentName, tabValue }) => {
  const tab = (tabValue || componentName || 'phase-summary');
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
 * 兼容函数式默认导出形式
 */
export default function Day48HandlerFunc(tabValue: string): JSX.Element {
  return <Day48Handler tabValue={tabValue} />;
}
