/**
 * 第44天特殊组件处理器（Day44Handler）
 *
 * 概述：
 * - 负责在 DayDetail 页面中，根据 Tab 值按需加载并渲染“成长投资选股法”的特殊卡片
 * - 采用 React.lazy + Suspense 进行按需加载，保证性能与首屏体验
 * - Tab 与组件名称通过显式映射，保证可维护性与扩展性
 *
 * 创建日期：2025-11-13
 */
import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 组件名称类型定义
 *
 * 说明：将可按需加载的组件统一纳入枚举，避免字符串散落带来的维护成本
 */
type ComponentName =
  | 'GrowthFactorMatrix'
  | 'CompanyGrowthComparison';

/**
 * 按组件名称进行动态导入
 * @param name 组件名称
 * @returns 懒加载的 React 组件
 */
function lazyImport(name: ComponentName) {
  switch (name) {
    case 'GrowthFactorMatrix':
      return React.lazy(() =>
        import('@/components/daily/day44/matrix/GrowthFactorMatrix').then(m => ({ default: m.GrowthFactorMatrix }))
      );
    case 'CompanyGrowthComparison':
      return React.lazy(() =>
        import('@/components/daily/day44/comparison/CompanyGrowthComparison').then(m => ({ default: m.CompanyGrowthComparison }))
      );
    default:
      return null as any;
  }
}

/**
 * 将 Tab 值映射为组件名称
 * @param tab Tab 值（来源于 dayConfigs.ts 的 tabs.value）
 * @returns 对应的组件名称；若不支持则返回 null
 */
function mapTabToComponent(tab: string): ComponentName | null {
  switch (tab) {
    case 'matrix':
      return 'GrowthFactorMatrix';
    case 'comparison':
    case 'company-comparison':
      return 'CompanyGrowthComparison';
    default:
      return null;
  }
}

/**
 * Day44Handler 组件属性
 */
interface Day44HandlerProps {
  /** DayDetail 可能传入的组件名或 Tab 值（兼容两种写法） */
  componentName?: string;
  /** 推荐使用的传参方式：Tab 值 */
  tabValue?: string;
}

/**
 * Day44Handler 主体
 *
 * 作用：根据 Tab 值选择并渲染对应的第44天特殊组件
 * @param props 组件属性
 * @returns JSX.Element
 */
export const Day44Handler: React.FC<Day44HandlerProps> = ({ componentName, tabValue }) => {
  const tab = tabValue || componentName || 'matrix';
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
 * 默认导出（函数式调用兼容）
 *
 * 说明：DayDetail 中可能以 Day44Handler(tabValue) 的形式调用，此处提供兼容
 * @param tabValue Tab 值
 * @returns JSX.Element
 */
export default function Day44HandlerFunc(tabValue: string): JSX.Element {
  return <Day44Handler tabValue={tabValue} />;
}