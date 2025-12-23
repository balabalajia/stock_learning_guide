/**
 * Day33Handler - 第33天学习内容处理器
 * 
 * 功能说明：
 * - 处理第33天"RSI指标应用"学习内容的特殊组件渲染
 * - 支持动态加载和渲染RSI相关的交互组件
 * - 提供组件名称验证和别名处理
 * 
 * 支持的组件：
 * 1. RSICalculator - RSI计算器
 * 2. RSISignalDetector - RSI信号检测器
 * 3. RSIDivergenceAnalyzer - RSI背离分析器
 * 4. RSIPracticeQuiz - RSI实战练习
 */

import React, { Suspense } from 'react';

// 使用动态导入来实现代码分割和懒加载
const RSICalculator = React.lazy(() => 
  import('@/components/daily/day33/calculator/RSICalculator').then(module => ({ default: module.RSICalculator }))
);

const RSISignalDetector = React.lazy(() => 
  import('@/components/daily/day33/signals/RSISignalDetector').then(module => ({ default: module.RSISignalDetector }))
);

const RSIDivergenceAnalyzer = React.lazy(() => 
  import('@/components/daily/day33/analysis/RSIDivergenceAnalyzer').then(module => ({ default: module.RSIDivergenceAnalyzer }))
);

const RSIPracticeQuiz = React.lazy(() => 
  import('@/components/daily/day33/practice/RSIPracticeQuiz').then(module => ({ default: module.RSIPracticeQuiz }))
);

/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  // RSI计算器
  'RSICalculator': RSICalculator,
  'rsi-calculator': RSICalculator,
  'calculator': RSICalculator,
  'calc': RSICalculator,
  'rsi-calc': RSICalculator,
  
  // RSI信号检测器
  'RSISignalDetector': RSISignalDetector,
  'rsi-signal-detector': RSISignalDetector,
  'signal-detector': RSISignalDetector,
  'signal': RSISignalDetector,
  'detector': RSISignalDetector,
  'rsi-signal': RSISignalDetector,
  'overbought-oversold': RSISignalDetector,
  'buy-sell-signal': RSISignalDetector,
  
  // RSI背离分析器
  'RSIDivergenceAnalyzer': RSIDivergenceAnalyzer,
  'rsi-divergence-analyzer': RSIDivergenceAnalyzer,
  'divergence-analyzer': RSIDivergenceAnalyzer,
  'divergence': RSIDivergenceAnalyzer,
  'rsi-divergence': RSIDivergenceAnalyzer,
  'bullish-divergence': RSIDivergenceAnalyzer,
  'bearish-divergence': RSIDivergenceAnalyzer,
  'top-divergence': RSIDivergenceAnalyzer,
  'bottom-divergence': RSIDivergenceAnalyzer,
  
  // RSI实战练习
  'RSIPracticeQuiz': RSIPracticeQuiz,
  'rsi-practice-quiz': RSIPracticeQuiz,
  'practice-quiz': RSIPracticeQuiz,
  'practice': RSIPracticeQuiz,
  'quiz': RSIPracticeQuiz,
  'exercise': RSIPracticeQuiz,
  'rsi-practice': RSIPracticeQuiz,
  'rsi-quiz': RSIPracticeQuiz,
  'rsi-exercise': RSIPracticeQuiz
} as const;

/**
 * 组件名称类型定义
 */
export type Day33ComponentName = keyof typeof componentMap;

/**
 * 验证组件名称是否有效
 * @param componentName - 要验证的组件名称
 * @returns 是否为有效的组件名称
 */
export const isValidComponentName = (componentName: string): componentName is Day33ComponentName => {
  return componentName in componentMap;
};

/**
 * 标准化组件名称
 * 将各种可能的组件名称格式转换为标准格式
 * @param componentName - 原始组件名称
 * @returns 标准化后的组件名称，如果无效则返回null
 */
export const normalizeComponentName = (componentName: string): Day33ComponentName | null => {
  // 直接匹配
  if (isValidComponentName(componentName)) {
    return componentName;
  }
  
  // 转换为小写并尝试匹配
  const lowerName = componentName.toLowerCase();
  if (isValidComponentName(lowerName)) {
    return lowerName;
  }
  
  // 尝试常见的变换
  const variations = [
    lowerName.replace(/\s+/g, '-'),
    lowerName.replace(/\s+/g, ''),
    lowerName.replace(/-/g, ''),
    lowerName.replace(/_/g, '-'),
    lowerName.replace(/_/g, ''),
  ];
  
  for (const variation of variations) {
    if (isValidComponentName(variation)) {
      return variation;
    }
  }
  
  return null;
};

/**
 * 渲染Day33特殊组件
 * @param componentName - 组件名称
 * @returns React元素或null
 */
export const renderDay33Component = (componentName: string): React.ReactElement | null => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    console.warn(`Day33Handler: 未知的组件名称 "${componentName}"`);
    return null;
  }
  
  const Component = componentMap[normalizedName];
  
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    }>
      <Component />
    </Suspense>
  );
};

/**
 * 获取所有可用的组件名称
 * @returns 可用组件名称数组
 */
export const getAvailableComponents = (): Day33ComponentName[] => {
  return Object.keys(componentMap) as Day33ComponentName[];
};

/**
 * 检查组件是否可用
 * @param componentName - 组件名称
 * @returns 组件是否可用
 */
export const isComponentAvailable = (componentName: string): boolean => {
  return normalizeComponentName(componentName) !== null;
};

/**
 * 获取组件的显示名称
 * @param componentName - 组件名称
 * @returns 组件的友好显示名称
 */
export const getComponentDisplayName = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    return componentName;
  }
  
  // 根据组件类型返回友好的显示名称
  if (normalizedName.includes('calculator') || normalizedName.includes('calc')) {
    return 'RSI计算器';
  }
  
  if (normalizedName.includes('signal') || normalizedName.includes('detector')) {
    return 'RSI信号检测器';
  }
  
  if (normalizedName.includes('divergence')) {
    return 'RSI背离分析器';
  }
  
  if (normalizedName.includes('practice') || normalizedName.includes('quiz') || normalizedName.includes('exercise')) {
    return 'RSI实战练习';
  }
  
  return componentName;
};

/**
 * 获取组件的描述信息
 * @param componentName - 组件名称
 * @returns 组件的描述信息
 */
export const getComponentDescription = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    return '未知组件';
  }
  
  // 根据组件类型返回描述信息
  if (normalizedName.includes('calculator') || normalizedName.includes('calc')) {
    return '学习RSI指标的计算原理，理解相对强弱指标的含义';
  }
  
  if (normalizedName.includes('signal') || normalizedName.includes('detector')) {
    return '实时检测RSI超买超卖信号，提供买卖建议和风险评估';
  }
  
  if (normalizedName.includes('divergence')) {
    return '识别和分析RSI背离现象，提供基于背离的交易信号';
  }
  
  if (normalizedName.includes('practice') || normalizedName.includes('quiz') || normalizedName.includes('exercise')) {
    return '通过互动练习巩固RSI知识，提高实战应用能力';
  }
  
  return '第33天RSI指标应用相关组件';
};

/**
 * Day33Handler组件
 * 用于渲染指定的Day33特殊组件
 */
const Day33Handler: React.FC<{ componentName: string }> = ({ componentName }) => {
  return renderDay33Component(componentName);
};

export default Day33Handler;