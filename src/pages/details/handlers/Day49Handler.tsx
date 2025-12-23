import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Day49Handler：负责在详情页根据Tab加载第49天的特殊组件
 *
 * 设计说明：
 * - 延续 Day42/Day44 的模式：React.lazy 按需加载；通过 tabValue 映射到具体组件名
 * - 组件包含四类：资金规划（allocation-planner）、分层持仓（position-tier）、行业相关性（industry-correlation）、再平衡模拟（rebalancing-simulator）
 */

type ComponentName =
  | 'AllocationPlanner'
  | 'PositionTierPlanner'
  | 'IndustryCorrelationHeatmap'
  | 'RebalancingSimulator';

const components: Record<ComponentName, React.LazyExoticComponent<React.ComponentType<Record<string, never>>>> = {
  AllocationPlanner: React.lazy(() => import('@/components/daily/day49').then((m) => ({ default: m.AllocationPlanner }))),
  PositionTierPlanner: React.lazy(() => import('@/components/daily/day49').then((m) => ({ default: m.PositionTierPlanner }))),
  IndustryCorrelationHeatmap: React.lazy(() => import('@/components/daily/day49').then((m) => ({ default: m.IndustryCorrelationHeatmap }))),
  RebalancingSimulator: React.lazy(() => import('@/components/daily/day49').then((m) => ({ default: m.RebalancingSimulator })))
};

const mapTabToComponent: Record<string, ComponentName> = {
  'allocation-planner': 'AllocationPlanner',
  'position-tier': 'PositionTierPlanner',
  'industry-correlation': 'IndustryCorrelationHeatmap',
  'rebalancing-simulator': 'RebalancingSimulator'
};

const Day49Handler = (tabValue: string): React.ReactElement | null => {
  const key = mapTabToComponent[tabValue];
  if (!key) return null;
  const Cmp = components[key];
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
      }
    >
      <Cmp />
    </Suspense>
  );
};

export default Day49Handler;

