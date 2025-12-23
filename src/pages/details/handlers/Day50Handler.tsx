import React from 'react';

/**
 * Day50特殊组件动态导入映射
 * 说明：为“分批建仓策略”提供更生动的可视化与交互卡片
 */
const Day50Components = {
  StagedPositionPlanner: React.lazy(() =>
    import('@/components/daily/day50').then(m => ({ default: m.StagedPositionPlanner }))
  ),
  StrategyComparisonBoard: React.lazy(() =>
    import('@/components/daily/day50').then(m => ({ default: m.StrategyComparisonBoard }))
  ),
  MarketEnvironmentMatcher: React.lazy(() =>
    import('@/components/daily/day50').then(m => ({ default: m.MarketEnvironmentMatcher }))
  ),
  RiskExperienceBalance: React.lazy(() =>
    import('@/components/daily/day50').then(m => ({ default: m.RiskExperienceBalance }))
  )
};

/**
 * 根据tab值渲染Day50组件
 * @param tabValue 标签值
 * @returns 对应组件或null
 */
const renderDay50Component = (tabValue: string): React.ReactElement | null => {
  const { StagedPositionPlanner, StrategyComparisonBoard, MarketEnvironmentMatcher, RiskExperienceBalance } = Day50Components;

  switch (tabValue) {
    case 'planner':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <StagedPositionPlanner />
        </React.Suspense>
      );
    case 'comparison':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <StrategyComparisonBoard />
        </React.Suspense>
      );
    case 'environment':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <MarketEnvironmentMatcher />
        </React.Suspense>
      );
    case 'summary':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <RiskExperienceBalance />
        </React.Suspense>
      );
    default:
      return null;
  }
};

export const Day50Handler = {
  components: Day50Components,
  renderComponent: renderDay50Component
};

export default Day50Handler;

