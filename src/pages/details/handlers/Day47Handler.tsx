/**
 * Day47Handler：负责在详情页根据Tab加载Day47的特殊组件
 *
 * 设计说明：
 * - 延续 Day42/Day44 的模式：lazy 动态加载，基于 tabValue 映射到具体组件
 * - 组件包含三类：雷达概览（radar-dashboard）、公司对比（comparison）、要点总结（insights）
 */
import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 组件名称枚举，用于匹配 lazy import
 */
type ComponentName =
  | 'GrowthRadarDashboard'
  | 'StrategicComparisonBoard'
  | 'KeyInsightsSummary';

/**
 * 动态组件导入映射
 */
const components: Record<ComponentName, React.LazyExoticComponent<React.ComponentType<Record<string, never>>>> = {
  GrowthRadarDashboard: React.lazy(() =>
    import('@/components/daily/day47').then((m) => ({ default: m.GrowthRadarDashboard }))
  ),
  StrategicComparisonBoard: React.lazy(() =>
    import('@/components/daily/day47').then((m) => ({ default: m.StrategicComparisonBoard }))
  ),
  KeyInsightsSummary: React.lazy(() =>
    import('@/components/daily/day47').then((m) => ({ default: m.KeyInsightsSummary }))
  )
};

/**
 * 根据 tab 值渲染 Day47 对应组件
 * @param tabValue - 标签值（'radar-dashboard' | 'comparison' | 'insights'）
 * @returns 对应的懒加载组件或 null
 */
const Day47Handler = (tabValue: string): React.ReactElement | null => {
  let key: ComponentName | null = null;
  switch (tabValue) {
    case 'radar-dashboard':
      key = 'GrowthRadarDashboard';
      break;
    case 'comparison':
      key = 'StrategicComparisonBoard';
      break;
    case 'insights':
      key = 'KeyInsightsSummary';
      break;
    default:
      key = null;
  }

  if (!key) return null;
  const Comp = components[key];
  return (
    <Suspense fallback={<Skeleton className="h-36 w-full" />}>
      <Comp />
    </Suspense>
  );
};

export default Day47Handler;
