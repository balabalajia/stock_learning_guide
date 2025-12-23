import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Day51Handler：负责在详情页根据Tab加载Day51的特殊组件
 *
 * 设计说明：
 * - 延续 Day47/Day50 的模式：lazy 动态加载，基于 tabValue 映射到具体组件
 * - 四类卡片：规划（planner）、对比（comparison）、清单（risk-checklist）、模拟（simulation）
 */

/**
 * 组件名称枚举，用于匹配 lazy import
 */
type ComponentName =
  | 'PositionAdjustmentPlanner'
  | 'AddReduceStrategyComparison'
  | 'RiskControlChecklist'
  | 'AdjustmentSimulationPlayground';

/**
 * 动态组件导入映射
 */
const components: Record<ComponentName, React.LazyExoticComponent<React.ComponentType<Record<string, never>>>> = {
  PositionAdjustmentPlanner: React.lazy(() =>
    import('@/components/daily/day51').then((m) => ({ default: m.PositionAdjustmentPlanner }))
  ),
  AddReduceStrategyComparison: React.lazy(() =>
    import('@/components/daily/day51').then((m) => ({ default: m.AddReduceStrategyComparison }))
  ),
  RiskControlChecklist: React.lazy(() =>
    import('@/components/daily/day51').then((m) => ({ default: m.RiskControlChecklist }))
  ),
  AdjustmentSimulationPlayground: React.lazy(() =>
    import('@/components/daily/day51').then((m) => ({ default: m.AdjustmentSimulationPlayground }))
  )
};

/**
 * 根据 tab 值渲染 Day51 对应组件
 * @param tabValue - 标签值（'planner' | 'comparison' | 'risk-checklist' | 'simulation'）
 * @returns 对应的懒加载组件或 null
 */
const Day51Handler = (tabValue: string): React.ReactElement | null => {
  let key: ComponentName | null = null;
  switch (tabValue) {
    case 'planner':
      key = 'PositionAdjustmentPlanner';
      break;
    case 'comparison':
      key = 'AddReduceStrategyComparison';
      break;
    case 'risk-checklist':
      key = 'RiskControlChecklist';
      break;
    case 'simulation':
      key = 'AdjustmentSimulationPlayground';
      break;
    default:
      key = null;
  }

  if (!key) return null;
  const Comp = components[key];
  return (
    <React.Suspense fallback={<Skeleton className="h-36 w-full" />}>
      <Comp />
    </React.Suspense>
  );
};

export default Day51Handler;

