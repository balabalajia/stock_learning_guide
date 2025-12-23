import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/**
 * Day41特殊组件动态导入映射
 * 通过 React.lazy 实现代码分割与按需加载
 */
const Day41Components = {
  FinancialStatementsQuickRead: React.lazy(() =>
    import('@/components/daily/day41').then((m) => ({ default: m.FinancialStatementsQuickRead }))
  ),
  TenMinuteScanChecklist: React.lazy(() =>
    import('@/components/daily/day41').then((m) => ({ default: m.TenMinuteScanChecklist }))
  ),
  IndicatorWarningBoard: React.lazy(() =>
    import('@/components/daily/day41').then((m) => ({ default: m.IndicatorWarningBoard }))
  ),
  YearlyComparison: React.lazy(() =>
    import('@/components/daily/day41').then((m) => ({ default: m.YearlyComparison }))
  )
};

/**
 * 渲染Day41特殊组件
 * 根据tab值渲染对应卡片，统一外层卡片风格
 *
 * @param tabValue 当前激活的标签值
 * @returns JSX.Element | null 对应的渲染结果
 */
const renderDay41Component = (tabValue: string): React.ReactElement | null => {
  const { FinancialStatementsQuickRead, TenMinuteScanChecklist, IndicatorWarningBoard, YearlyComparison } = Day41Components;

  switch (tabValue) {
    case 'quick-read':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <FinancialStatementsQuickRead />
        </React.Suspense>
      );
    case 'ten-minute-scan':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <TenMinuteScanChecklist />
        </React.Suspense>
      );
    case 'indicator-warning':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <IndicatorWarningBoard />
        </React.Suspense>
      );
    case 'yoy-comparison':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <YearlyComparison />
        </React.Suspense>
      );
    default:
      return null;
  }
};

/**
 * Day41Handler导出对象
 * 提供组件映射与渲染函数
 */
export const Day41Handler = {
  components: Day41Components,
  renderComponent: renderDay41Component
};
