/**
 * 第60天特殊组件处理器（Day60Handler）——建立交易系统
 *
 * 概述：
 * - 负责“建立交易系统”的五类特殊卡片按需加载与渲染
 * - 覆盖：系统框架仪表盘、交易规则设计器、记录模板构建器、风险控制清单、回测与优化面板
 * - 采用 React.lazy + Suspense，保证性能与扩展性
 *
 * 创建日期：2025-11-14
 */
import React, { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * 可用组件名称类型
 */
type Day60ComponentName =
  | 'SystemFrameworkDashboard'
  | 'TradingRuleDesigner'
  | 'RecordTemplateBuilder'
  | 'RiskControlChecklist';

/**
 * 动态组件导入映射
 */
const components: Record<Day60ComponentName, React.LazyExoticComponent<React.ComponentType<Record<string, never>>>> = {
  SystemFrameworkDashboard: React.lazy(() =>
    import('@/components/daily/day60').then((m) => ({ default: m.SystemFrameworkDashboard }))
  ),
  TradingRuleDesigner: React.lazy(() =>
    import('@/components/daily/day60').then((m) => ({ default: m.TradingRuleDesigner }))
  ),
  RecordTemplateBuilder: React.lazy(() =>
    import('@/components/daily/day60').then((m) => ({ default: m.RecordTemplateBuilder }))
  ),
  RiskControlChecklist: React.lazy(() =>
    import('@/components/daily/day60').then((m) => ({ default: m.RiskControlChecklist }))
  ),
};

/**
 * Tab 值与组件名称映射
 * @param tab Tab 值
 * @returns 组件名称或 null
 */
function mapTabToComponent(tab: string): Day60ComponentName | null {
  switch (tab) {
    case 'system-framework':
      return 'SystemFrameworkDashboard';
    case 'rule-designer':
      return 'TradingRuleDesigner';
    case 'record-template':
      return 'RecordTemplateBuilder';
    case 'risk-checklist':
      return 'RiskControlChecklist';
    default:
      return null;
  }
}

/**
 * 根据 Tab 渲染 Day60 组件
 * @param tabValue 标签值
 * @returns 对应组件或友好提示
 */
export default function Day60Handler(tabValue: string): JSX.Element {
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

export { Day60Handler };
