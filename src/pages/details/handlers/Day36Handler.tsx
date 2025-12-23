/**
 * Day36特殊组件处理器
 * 负责第36天学习内容"技术指标综合应用"的特殊组件导入和渲染逻辑
 * 
 * 组件说明：
 * - MultiIndicatorAnalyzer: 多指标组合分析器，支持多种技术指标的组合分析
 * - TechnicalSystemBuilder: 技术分析体系构建器，帮助用户构建个人分析体系
 * - SignalStrengthEvaluator: 指标信号强度评估器，评估技术信号的可靠性
 * - ComprehensivePracticeQuiz: 综合分析实战练习，提供案例分析和练习题
 * 
 * 设计特点：
 * - 支持懒加载，提高页面加载性能
 * - 错误边界处理，确保组件加载失败时的用户体验
 * - 多种组件名称别名支持，提高配置灵活性
 * - 统一的卡片样式和加载状态
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Day36特殊组件的动态导入配置
const Day36Components = {
  // 多指标组合分析器
  MultiIndicatorAnalyzer: React.lazy(() => 
    import('@/components/daily/day36').then(m => ({ default: m.MultiIndicatorAnalyzer }))
  ),
  
  // 技术分析体系构建器
  TechnicalSystemBuilder: React.lazy(() => 
    import('@/components/daily/day36').then(m => ({ default: m.TechnicalSystemBuilder }))
  ),
  
  // 指标信号强度评估器
  SignalStrengthEvaluator: React.lazy(() => 
    import('@/components/daily/day36').then(m => ({ default: m.SignalStrengthEvaluator }))
  ),
  
  // 综合分析实战练习
  ComprehensivePracticeQuiz: React.lazy(() => 
    import('@/components/daily/day36').then(m => ({ default: m.ComprehensivePracticeQuiz }))
  )
};

/**
 * 组件名称映射表
 * 支持多种命名方式，提高配置的灵活性
 */
const componentNameMap: Record<string, keyof typeof Day36Components> = {
  // 完整组件名
  'MultiIndicatorAnalyzer': 'MultiIndicatorAnalyzer',
  'TechnicalSystemBuilder': 'TechnicalSystemBuilder',
  'SignalStrengthEvaluator': 'SignalStrengthEvaluator',
  'ComprehensivePracticeQuiz': 'ComprehensivePracticeQuiz',
  
  // 简化别名
  'IndicatorAnalyzer': 'MultiIndicatorAnalyzer',
  'SystemBuilder': 'TechnicalSystemBuilder',
  'SignalEvaluator': 'SignalStrengthEvaluator',
  'PracticeQuiz': 'ComprehensivePracticeQuiz',
  
  // 更简化的别名
  'Analyzer': 'MultiIndicatorAnalyzer',
  'Builder': 'TechnicalSystemBuilder',
  'Evaluator': 'SignalStrengthEvaluator',
  'Practice': 'ComprehensivePracticeQuiz',
  
  // 中文别名支持
  '多指标分析器': 'MultiIndicatorAnalyzer',
  '体系构建器': 'TechnicalSystemBuilder',
  '信号评估器': 'SignalStrengthEvaluator',
  '实战练习': 'ComprehensivePracticeQuiz'
};

/**
 * 渲染Day36特殊组件的函数
 * 根据tab值动态渲染对应的组件
 * 
 * @param tabValue - 当前激活的tab值，对应dayConfigs中的配置
 * @returns 渲染的组件或null
 */
const renderDay36Component = (tabValue: string): React.ReactElement | null => {
  // 获取实际的组件名称
  const actualComponentName = componentNameMap[tabValue];
  
  if (!actualComponentName) {
    console.warn(`Day36Handler: Unknown component name "${tabValue}"`);
    return null;
  }
  
  const Component = Day36Components[actualComponentName];
  
  if (!Component) {
    console.error(`Day36Handler: Component "${actualComponentName}" not found`);
    return null;
  }

  // 根据组件类型返回不同的卡片包装
  switch (actualComponentName) {
    case 'MultiIndicatorAnalyzer':
      return (
        <div className="space-y-1">
          <React.Suspense fallback={
            <Card className="shadow-elegant">
              <CardContent className="p-6">
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-muted-foreground">多指标分析器加载中...</span>
                </div>
              </CardContent>
            </Card>
          }>
            <Component />
          </React.Suspense>
        </div>
      );
      
    case 'TechnicalSystemBuilder':
      return (
        <div className="space-y-1">
          <React.Suspense fallback={
            <Card className="shadow-elegant">
              <CardContent className="p-6">
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-muted-foreground">体系构建器加载中...</span>
                </div>
              </CardContent>
            </Card>
          }>
            <Component />
          </React.Suspense>
        </div>
      );
      
    case 'SignalStrengthEvaluator':
      return (
        <div className="space-y-1">
          <React.Suspense fallback={
            <Card className="shadow-elegant">
              <CardContent className="p-6">
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-muted-foreground">信号评估器加载中...</span>
                </div>
              </CardContent>
            </Card>
          }>
            <Component />
          </React.Suspense>
        </div>
      );
      
    case 'ComprehensivePracticeQuiz':
      return (
        <div className="space-y-1">
          <React.Suspense fallback={
            <Card className="shadow-elegant">
              <CardContent className="p-6">
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-muted-foreground">实战练习加载中...</span>
                </div>
              </CardContent>
            </Card>
          }>
            <Component />
          </React.Suspense>
        </div>
      );
      
    default:
      return (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>组件加载错误</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              无法加载组件 "{actualComponentName}"，请检查组件配置。
            </p>
          </CardContent>
        </Card>
      );
  }
};

/**
 * Day36Handler导出对象
 * 包含组件映射和渲染函数，供DayDetail组件使用
 */
export const Day36Handler = {
  // 组件映射表，用于调试和检查
  components: Day36Components,
  
  // 组件名称映射表
  nameMap: componentNameMap,
  
  // 主要渲染函数
  renderComponent: renderDay36Component,
  
  // 获取支持的组件名称列表
  getSupportedComponents: (): string[] => {
    return Object.keys(componentNameMap);
  },
  
  // 检查组件名称是否支持
  isComponentSupported: (componentName: string): boolean => {
    return componentName in componentNameMap;
  }
};