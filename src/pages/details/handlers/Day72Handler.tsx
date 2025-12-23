/**
 * Day72 特殊组件处理器
 *
 * 职责：
 * - 提供 Day72 相关特殊卡片的动态导入与渲染
 * - 保持与其他 Handler 一致的接口以便 DayDetail 统一调用
 */
import React, { Suspense } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LayoutDashboard, ArrowLeftRight, ClipboardList } from 'lucide-react';

/**
 * 骨架占位组件
 * @returns JSX.Element
 */
const ComponentSkeleton: React.FC = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-6 w-1/3 bg-muted rounded" />
    <div className="h-4 w-2/3 bg-muted rounded" />
    <div className="h-32 w-full bg-muted rounded" />
  </div>
);

/**
 * Day72 组件映射（React.lazy 动态导入）
 */
const componentMap = {
  GoLiveDashboard: React.lazy(() =>
    import('@/components/daily/day72').then((m) => ({ default: m.GoLiveDashboard }))
  ),
  GoLiveStrategyComparison: React.lazy(() =>
    import('@/components/daily/day72').then((m) => ({ default: m.GoLiveStrategyComparison }))
  ),
  GoLiveChecklist: React.lazy(() =>
    import('@/components/daily/day72').then((m) => ({ default: m.GoLiveChecklist }))
  ),
} as const;

type ComponentName = keyof typeof componentMap;

/**
 * 根据组件名称渲染 Day72 的特殊组件
 * @param componentName 组件名称
 * @returns JSX.Element | null
 */
function renderDay72Component(componentName: ComponentName): JSX.Element | null {
  const Cmp = componentMap[componentName];
  if (!Cmp) return null;

  return (
    <Suspense fallback={<ComponentSkeleton />}>
      <Cmp />
    </Suspense>
  );
}

/**
 * Day72Handler 导出对象
 */
export const Day72Handler = {
  components: componentMap,
  renderComponent: renderDay72Component,
};
