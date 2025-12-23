/**
 * 第52天特殊组件处理器（Day52Handler）
 *
 * 概述：
 * - 负责在 DayDetail 页面中，根据 Tab 值按需加载并渲染“现金管理”专题的特殊卡片
 * - 采用 React.lazy + Suspense 进行按需加载，保证性能与首屏体验
 * - Tab 与组件名称通过显式映射，保证可维护性与扩展性
 *
 * 创建日期：2025-11-14
 */
import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 组件名称类型定义
 *
 * 说明：将可按需加载的组件统一纳入枚举，避免字符串散落带来的维护成本
 */
type ComponentName =
  | 'CashManagementDashboard'
  | 'EnvironmentStrategyBoard'
  | 'OpportunityCostCalculator'
  | 'ExecutionFrameworkChecklist';

/**
 * 动态组件导入映射
 */
const components: Record<ComponentName, React.LazyExoticComponent<React.ComponentType<Record<string, never>>>> = {
  CashManagementDashboard: React.lazy(() =>
    import('@/components/daily/day52').then((m) => ({ default: m.CashManagementDashboard }))
  ),
  EnvironmentStrategyBoard: React.lazy(() =>
    import('@/components/daily/day52').then((m) => ({ default: m.EnvironmentStrategyBoard }))
  ),
  OpportunityCostCalculator: React.lazy(() =>
    import('@/components/daily/day52').then((m) => ({ default: m.OpportunityCostCalculator }))
  ),
  ExecutionFrameworkChecklist: React.lazy(() =>
    import('@/components/daily/day52').then((m) => ({ default: m.ExecutionFrameworkChecklist }))
  ),
};

/**
 * 将 Tab 值映射到组件名称
 * @param tabValue - 标签值
 * @returns 组件名称或 null
 */
function mapTabToComponent(tabValue: string): ComponentName | null {
  switch (tabValue) {
    case 'cash-dashboard':
      return 'CashManagementDashboard';
    case 'environment-strategy':
      return 'EnvironmentStrategyBoard';
    case 'opportunity-cost':
      return 'OpportunityCostCalculator';
    case 'execution-framework':
      return 'ExecutionFrameworkChecklist';
    default:
      return null;
  }
}

/**
 * 根据 Tab 渲染 Day52 组件
 * @param tabValue - 标签值
 * @returns 对应组件或友好提示
 */
export default function Day52Handler(tabValue: string): JSX.Element {
  const name = mapTabToComponent(tabValue);
  if (!name) {
    return <div className="text-sm text-muted-foreground">当前标签不支持特殊组件：{tabValue}</div>;
  }

  const LazyComp = components[name];
  return (
    <Suspense fallback={<Skeleton className="w-full h-40" />}> 
      <LazyComp />
    </Suspense>
  );
}

export { Day52Handler };
