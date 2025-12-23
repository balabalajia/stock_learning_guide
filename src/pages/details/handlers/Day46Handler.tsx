/**
 * 第46天特殊组件处理器（Day46Handler）
 * 
 * 概述：
 * - 负责“行业和主题选股”的特殊卡片按需加载与渲染
 * - 基于 tabs.value 进行组件映射，保证扩展性与可维护性
 * 
 * 创建日期：2025-11-13
 */
import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 可用组件名称类型
 */
type Day46ComponentName =
  | 'IndustryRotationDashboard'
  | 'ThemeLifecycleBoard'
  | 'PolicySignalAnalyzer'
  | 'SummaryComparisonBoard';

/**
 * 动态导入函数
 * @param name 组件名称
 * @returns 懒加载组件
 */
function lazyImport(name: Day46ComponentName) {
  switch (name) {
    case 'IndustryRotationDashboard':
      return React.lazy(() =>
        import('@/components/daily/day46').then(m => ({ default: m.IndustryRotationDashboard }))
      );
    case 'ThemeLifecycleBoard':
      return React.lazy(() =>
        import('@/components/daily/day46').then(m => ({ default: m.ThemeLifecycleBoard }))
      );
    case 'PolicySignalAnalyzer':
      return React.lazy(() =>
        import('@/components/daily/day46').then(m => ({ default: m.PolicySignalAnalyzer }))
      );
    case 'SummaryComparisonBoard':
      return React.lazy(() =>
        import('@/components/daily/day46').then(m => ({ default: m.SummaryComparisonBoard }))
      );
    default:
      return null as any;
  }
}

/**
 * Tab 值与组件名称映射
 * @param tab Tab 值
 * @returns 组件名称或 null
 */
function mapTabToComponent(tab: string): Day46ComponentName | null {
  switch (tab) {
    case 'rotation-dashboard':
    case 'dashboard':
      return 'IndustryRotationDashboard';
    case 'theme-lifecycle':
    case 'lifecycle':
      return 'ThemeLifecycleBoard';
    case 'policy-signal':
    case 'policy-analyzer':
      return 'PolicySignalAnalyzer';
    case 'summary-comparison':
      return 'SummaryComparisonBoard';
    default:
      return null;
  }
}

/**
 * 渲染 Day46 组件
 * @param tabValue 标签值
 * @returns JSX.Element 或 null
 */
function renderDay46Component(tabValue: string): React.ReactElement | null {
  const name = mapTabToComponent(tabValue);
  if (!name) return null;
  const LazyComp = lazyImport(name);
  return (
    <Suspense fallback={<Skeleton className="w-full h-40" />}> 
      <LazyComp />
    </Suspense>
  );
}

/**
 * Day46Handler 导出对象
 */
const Day46Handler = {
  renderComponent: renderDay46Component
};

export default Day46Handler;
