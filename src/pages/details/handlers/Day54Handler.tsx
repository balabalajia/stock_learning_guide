/**
 * 第54天特殊组件处理器（Day54Handler）——仓位管理实践
 * 
 * 概述：
 * - 负责“仓位管理实践”的特殊卡片按需加载与渲染
 * - 覆盖四类组件：总体仓位仪表盘、分层持仓矩阵、环境匹配建议、调整纪律清单
 * - 延续 Day42/Day44 的模式：基于 tabValue 映射并使用 React.lazy 动态导入
 */
import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 可用组件名称类型
 */
type Day54ComponentName =
  | 'PositionManagementDashboard'
  | 'PositionTierMatrix'
  | 'EnvironmentAllocationAdvisor'
  | 'AdjustmentDisciplineChecklist';

/**
 * 动态组件导入映射
 */
const components: Record<Day54ComponentName, React.LazyExoticComponent<React.ComponentType<Record<string, never>>>> = {
  PositionManagementDashboard: React.lazy(() =>
    import('@/components/daily/day54').then((m) => ({ default: m.PositionManagementDashboard }))
  ),
  PositionTierMatrix: React.lazy(() =>
    import('@/components/daily/day54').then((m) => ({ default: m.PositionTierMatrix }))
  ),
  EnvironmentAllocationAdvisor: React.lazy(() =>
    import('@/components/daily/day54').then((m) => ({ default: m.EnvironmentAllocationAdvisor }))
  ),
  AdjustmentDisciplineChecklist: React.lazy(() =>
    import('@/components/daily/day54').then((m) => ({ default: m.AdjustmentDisciplineChecklist }))
  )
};

/**
 * 将 Tab 名称映射到组件名称
 *
 * @param tab Tab 值
 * @returns 组件名称或 null
 */
function mapTabToComponent(tab: string): Day54ComponentName | null {
  switch (tab) {
    case 'dashboard':
    case 'allocation-dashboard':
      return 'PositionManagementDashboard';
    case 'position-tier':
    case 'tier-matrix':
      return 'PositionTierMatrix';
    case 'environment-advice':
    case 'environment':
      return 'EnvironmentAllocationAdvisor';
    case 'adjustment-checklist':
    case 'discipline-checklist':
      return 'AdjustmentDisciplineChecklist';
    default:
      return null;
  }
}

/**
 * 统一的加载骨架屏
 */
const Loader: React.FC = () => <Skeleton className="w-full h-48" />;

/**
 * Day54Handler：根据 Tab 值渲染对应的特殊组件
 * 
 * @param tabValue 当前标签页值（来源于 dayConfigs.ts 的 tabs.value）
 * @returns JSX.Element | null
 */
export default function Day54Handler(tabValue: string): React.ReactElement | null {
  const name = mapTabToComponent(tabValue);
  if (!name) return null;
  const Component = components[name];
  return (
    <Suspense fallback={<Loader />}>
      <Component />
    </Suspense>
  );
}

