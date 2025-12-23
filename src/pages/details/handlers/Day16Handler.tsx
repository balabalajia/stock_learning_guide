/**
 * Day16特殊组件处理器
 * 负责第16天学习内容的特殊组件导入和渲染逻辑
 * 
 * 主题：市场情绪指标
 * 包含组件：
 * - MarketSentimentCalculator: 市场情绪计算器
 * - CapitalFlowChart: 资金流向图表
 * - MarketAnalyzer: 市场综合分析器
 * 
 *
 * 
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Day16特殊组件的动态导入配置
const Day16Components = {
  MarketSentimentCalculator: React.lazy(() => 
    import('@/components/daily/day16').then(m => ({ default: m.MarketSentimentCalculator }))
  ),
  CapitalFlowChart: React.lazy(() => 
    import('@/components/daily/day16').then(m => ({ default: m.CapitalFlowChart }))
  ),
  MarketAnalyzer: React.lazy(() => 
    import('@/components/daily/day16').then(m => ({ default: m.MarketAnalyzer }))
  )
};

/**
 * 渲染Day16特殊组件的函数
 * 根据tab值动态渲染对应的组件
 * 
 * @param tabValue - 当前激活的tab值
 * @returns 渲染的组件或null
 */
const renderDay16Component = (tabValue: string): React.ReactElement | null => {
  const { MarketSentimentCalculator, CapitalFlowChart, MarketAnalyzer } = Day16Components;
  
  switch (tabValue) {
    case 'sentiment':
      return (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>市场情绪计算器</CardTitle>
            <p className="text-muted-foreground">
              通过涨跌家数和涨跌停数据分析市场整体情绪状态
            </p>
          </CardHeader>
          <CardContent>
            <React.Suspense fallback={
              <div className="flex items-center justify-center h-32">
                <div className="text-center text-muted-foreground">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                  市场情绪计算器加载中...
                </div>
              </div>
            }>
              <MarketSentimentCalculator />
            </React.Suspense>
          </CardContent>
        </Card>
      );
      
    case 'capital':
      return (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>资金流向分析</CardTitle>
            <p className="text-muted-foreground">
              分析北向资金流向趋势，了解外资对A股市场的态度
            </p>
          </CardHeader>
          <CardContent>
            <React.Suspense fallback={
              <div className="flex items-center justify-center h-32">
                <div className="text-center text-muted-foreground">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                  资金流向图表加载中...
                </div>
              </div>
            }>
              <CapitalFlowChart />
            </React.Suspense>
          </CardContent>
        </Card>
      );
      
    case 'analyzer':
      return (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>市场综合分析器</CardTitle>
            <p className="text-muted-foreground">
              综合多项市场情绪指标，提供市场状态评估和投资建议
            </p>
          </CardHeader>
          <CardContent>
            <React.Suspense fallback={
              <div className="flex items-center justify-center h-32">
                <div className="text-center text-muted-foreground">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                  市场分析器加载中...
                </div>
              </div>
            }>
              <MarketAnalyzer />
            </React.Suspense>
          </CardContent>
        </Card>
      );
      
    default:
      return null;
  }
};

/**
 * 获取Day16可用组件列表
 * 用于工具收集器和组件管理
 * 
 * @returns 可用组件信息数组
 */
const getDay16AvailableComponents = () => {
  return [
    {
      id: 'day16-sentiment',
      name: '市场情绪计算器',
      description: '分析涨跌家数和涨跌停数据，评估市场整体情绪',
      category: '情绪分析',
      dayNumber: 16,
      tabValue: 'sentiment'
    },
    {
      id: 'day16-capital',
      name: '资金流向分析',
      description: '追踪北向资金流向，了解外资投资态度',
      category: '资金分析',
      dayNumber: 16,
      tabValue: 'capital'
    },
    {
      id: 'day16-analyzer',
      name: '市场综合分析器',
      description: '综合多项指标评估市场状态，提供投资建议',
      category: '综合分析',
      dayNumber: 16,
      tabValue: 'analyzer'
    }
  ];
};

/**
 * Day16Handler导出对象
 * 包含组件映射、渲染函数和组件信息查询
 */
export const Day16Handler = {
  components: Day16Components,
  renderComponent: renderDay16Component,
  getAvailableComponents: getDay16AvailableComponents
};