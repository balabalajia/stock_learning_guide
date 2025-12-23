import React from 'react';

/**
 * Day43特殊组件动态导入映射
 * 使用 React.lazy 实现代码分割与按需加载
 */
const Day43Components = {
  ValueCriteriaComparison: React.lazy(() =>
    import('@/components/daily/day43').then((m) => ({ default: m.ValueCriteriaComparison }))
  ),
  DDMCalculator: React.lazy(() =>
    import('@/components/daily/day43').then((m) => ({ default: m.DDMCalculator }))
  ),
  DCFEstimator: React.lazy(() =>
    import('@/components/daily/day43').then((m) => ({ default: m.DCFEstimator }))
  ),
  RelativeValuationTool: React.lazy(() =>
    import('@/components/daily/day43').then((m) => ({ default: m.RelativeValuationTool }))
  ),
  
};

/**
 * Day43 组件渲染函数
 * 根据 tab 值渲染对应的特殊组件卡片
 *
 * @param {string} tabValue - 标签页值
 * @returns {React.ReactElement | null} 渲染的卡片
 */
const renderDay43Component = (tabValue: string): React.ReactElement | null => {
  const {
    ValueCriteriaComparison,
    DDMCalculator,
    DCFEstimator,
    RelativeValuationTool
  } = Day43Components;

  switch (tabValue) {
    case 'criteria-comparison':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <ValueCriteriaComparison />
        </React.Suspense>
      );
    case 'ddm-calculator':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <DDMCalculator />
        </React.Suspense>
      );
    case 'dcf-estimator':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <DCFEstimator />
        </React.Suspense>
      );
    case 'relative-valuation':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">加载中...</div>}>
          <RelativeValuationTool />
        </React.Suspense>
      );
    default:
      return null;
  }
};

/**
 * Day43Handler 导出对象
 * 提供组件映射与主渲染函数
 */
export const Day43Handler = {
  components: Day43Components,
  renderComponent: renderDay43Component
};