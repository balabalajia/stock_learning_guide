/**
 * Day17特殊组件处理器
 * 
 * 负责第17天学习内容（分红除权除息）的特殊组件导入和渲染逻辑
 * 
 * 功能模块：
 * - DividendCalculator: 分红除权除息计算器
 * - DividendTimeline: 分红流程时间轴
 * - TaxCalculator: 分红税收计算器
 * 
 *
 * 
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Day17特殊组件的动态导入配置
const Day17Components = {
  DividendCalculator: React.lazy(() => 
    import('@/components/daily/day17').then(m => ({ default: m.DividendCalculator }))
  ),
  DividendTimeline: React.lazy(() => 
    import('@/components/daily/day17').then(m => ({ default: m.DividendTimeline }))
  ),
  TaxCalculator: React.lazy(() => 
    import('@/components/daily/day17').then(m => ({ default: m.TaxCalculator }))
  )
};

/**
 * 渲染Day17特殊组件的函数
 * 
 * 根据tab值动态渲染对应的组件，每个组件都包装在Card中
 * 并提供适当的加载状态和错误处理
 * 
 * @param tabValue - 当前激活的tab值
 * @returns 渲染的组件或null
 */
const renderDay17Component = (tabValue: string): React.ReactElement | null => {
  const { DividendCalculator, DividendTimeline, TaxCalculator } = Day17Components;
  
  switch (tabValue) {
    case 'calculator':
      return (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>分红除权除息计算器</CardTitle>
            <p className="text-muted-foreground">
              计算除权除息价格和投资者资产变化，理解分红的实际影响
            </p>
          </CardHeader>
          <CardContent>
            <React.Suspense fallback={
              <div className="flex items-center justify-center py-8">
                <div className="text-center text-muted-foreground">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p>分红计算器加载中...</p>
                </div>
              </div>
            }>
              <DividendCalculator />
            </React.Suspense>
          </CardContent>
        </Card>
      );
      
    case 'timeline':
      return (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>分红流程时间轴</CardTitle>
            <p className="text-muted-foreground">
              了解分红的完整流程和关键时间节点，把握投资时机
            </p>
          </CardHeader>
          <CardContent>
            <React.Suspense fallback={
              <div className="flex items-center justify-center py-8">
                <div className="text-center text-muted-foreground">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p>时间轴组件加载中...</p>
                </div>
              </div>
            }>
              <DividendTimeline />
            </React.Suspense>
          </CardContent>
        </Card>
      );
      
    case 'tax':
      return (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>分红税收计算器</CardTitle>
            <p className="text-muted-foreground">
              根据持股时间计算分红税收，优化投资策略
            </p>
          </CardHeader>
          <CardContent>
            <React.Suspense fallback={
              <div className="flex items-center justify-center py-8">
                <div className="text-center text-muted-foreground">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                  <p>税收计算器加载中...</p>
                </div>
              </div>
            }>
              <TaxCalculator />
            </React.Suspense>
          </CardContent>
        </Card>
      );
      
    default:
      return null;
  }
};

/**
 * 获取Day17可用组件列表
 * 
 * @returns 可用组件的配置信息数组
 */
const getDay17AvailableComponents = () => {
  return [
    {
      id: 'calculator',
      name: '分红计算器',
      description: '计算除权除息价格和资产变化',
      category: '计算工具',
      difficulty: '中级',
      estimatedTime: '15分钟'
    },
    {
      id: 'timeline',
      name: '分红时间轴',
      description: '了解分红流程和关键时间节点',
      category: '流程图表',
      difficulty: '初级',
      estimatedTime: '10分钟'
    },
    {
      id: 'tax',
      name: '税收计算器',
      description: '计算分红税收和优化持股策略',
      category: '计算工具',
      difficulty: '中级',
      estimatedTime: '12分钟'
    }
  ];
};

/**
 * Day17Handler导出对象
 * 
 * 包含组件映射、渲染函数和组件信息查询功能
 */
export const Day17Handler = {
  /** 组件映射对象 */
  components: Day17Components,
  
  /** 渲染组件函数 */
  renderComponent: renderDay17Component,
  
  /** 获取可用组件列表 */
  getAvailableComponents: getDay17AvailableComponents,
  
  /** Handler元信息 */
  metadata: {
    dayNumber: 17,
    title: '分红除权除息',
    description: '学习分红的基本概念、计算方法和税收政策',
    totalComponents: 3,
    categories: ['计算工具', '流程图表'],
    lastUpdated: new Date().toISOString()
  }
};