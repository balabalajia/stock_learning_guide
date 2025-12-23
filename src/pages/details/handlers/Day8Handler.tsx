/**
 * Day8特殊组件处理器
 * 负责第8天学习内容的特殊组件导入和渲染逻辑
 */

import React from 'react';

// Day8特殊组件的动态导入配置
const Day8Components = {
  PriceLimitCalculator: React.lazy(() => 
    import('@/components/daily/day8').then(m => ({ default: m.PriceLimitCalculator }))
  ),
  MarketBoardsOverview: React.lazy(() => 
    import('@/components/daily/day8').then(m => ({ default: m.MarketBoardsOverview }))
  ),
  TradingStrategies: React.lazy(() => 
    import('@/components/daily/day8').then(m => ({ default: m.TradingStrategies }))
  )
};

/**
 * 渲染Day8特殊组件的函数
 * 根据tab值动态渲染对应的组件
 * 
 * @param tabValue - 当前激活的tab值
 * @returns 渲染的组件或null
 */
const renderDay8Component = (tabValue: string): React.ReactElement | null => {
  const { PriceLimitCalculator, MarketBoardsOverview, TradingStrategies } = Day8Components;
  
  switch (tabValue) {
    case 'overview':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">市场概览加载中...</div>}>
          <MarketBoardsOverview />
        </React.Suspense>
      );
      
    case 'calculator':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">价格计算器加载中...</div>}>
          <PriceLimitCalculator />
        </React.Suspense>
      );
      
    case 'strategies':
      return (
        <React.Suspense fallback={<div className="text-center text-muted-foreground">交易策略加载中...</div>}>
          <TradingStrategies />
        </React.Suspense>
      );
      
    default:
      return null;
  }
};

// 导出Day8Handler对象
export const Day8Handler = {
  components: Day8Components,
  renderComponent: renderDay8Component
};