/**
 * Day3特殊组件处理器
 * 负责第3天学习内容的特殊组件导入和渲染逻辑
 * 
 * 主题：交易费用全解析
 * 包含：交易费用计算器、不同金额费用对比
 */

import React from 'react';

// Day3特殊组件的动态导入配置
const Day3Components = {
  TradingFeeCalculator: React.lazy(() => 
    import('@/components/daily/day3').then(m => ({ default: m.TradingFeeCalculator }))
  ),
  FeeComparison: React.lazy(() => 
    import('@/components/daily/day3').then(m => ({ default: m.FeeComparison }))
  )
};

/**
 * 渲染Day3特殊组件的函数
 * 根据tab值动态渲染对应的组件
 * 
 * @param tabValue - 当前激活的tab值
 * @returns 渲染的组件或null
 */
const renderDay3Component = (tabValue: string): React.ReactElement | null => {
  const { TradingFeeCalculator, FeeComparison } = Day3Components;
  
  switch (tabValue) {
    case 'calculator':
      return (
        <React.Suspense fallback={
          <div className="text-center text-muted-foreground py-8">
            交易费用计算器加载中...
          </div>
        }>
          <TradingFeeCalculator />
        </React.Suspense>
      );
      
    case 'comparison':
      return (
        <React.Suspense fallback={
          <div className="text-center text-muted-foreground py-8">
            费用对比分析加载中...
          </div>
        }>
          <FeeComparison />
        </React.Suspense>
      );
      
    default:
      return null;
  }
};

// 导出Day3Handler对象
export const Day3Handler = {
  components: Day3Components,
  renderComponent: renderDay3Component
};