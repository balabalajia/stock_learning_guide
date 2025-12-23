/**
 * Day34Handler - 第34天学习内容处理器
 * 
 * 功能说明：
 * - 处理第34天"KDJ指标详解"学习内容的特殊组件渲染
 * - 支持动态加载和渲染KDJ相关的交互组件
 * - 提供组件名称验证和别名处理
 * 
 * 支持的组件：
 * 1. KDJCalculator - KDJ计算器
 * 2. KDJSignalDetector - KDJ信号检测器
 * 3. KDJDivergenceAnalyzer - KDJ背离分析器
 * 4. KDJPracticeQuiz - KDJ实战练习
 */

import React, { Suspense } from 'react';

// 使用动态导入来实现代码分割和懒加载
const KDJCalculator = React.lazy(() => 
  import('@/components/daily/day34/calculator/KDJCalculator').then(module => ({ default: module.KDJCalculator }))
);

const KDJSignalDetector = React.lazy(() => 
  import('@/components/daily/day34/signals/KDJSignalDetector').then(module => ({ default: module.KDJSignalDetector }))
);

const KDJDivergenceAnalyzer = React.lazy(() => 
  import('@/components/daily/day34/analysis/KDJDivergenceAnalyzer').then(module => ({ default: module.KDJDivergenceAnalyzer }))
);

const KDJPracticeQuiz = React.lazy(() => 
  import('@/components/daily/day34/practice/KDJPracticeQuiz').then(module => ({ default: module.KDJPracticeQuiz }))
);

/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  // KDJ计算器
  'KDJCalculator': KDJCalculator,
  'kdj-calculator': KDJCalculator,
  'calculator': KDJCalculator,
  'calc': KDJCalculator,
  'kdj-calc': KDJCalculator,
  'kdj计算器': KDJCalculator,
  '计算器': KDJCalculator,
  
  // KDJ信号检测器
  'KDJSignalDetector': KDJSignalDetector,
  'kdj-signal-detector': KDJSignalDetector,
  'signal-detector': KDJSignalDetector,
  'signal': KDJSignalDetector,
  'detector': KDJSignalDetector,
  'kdj-signal': KDJSignalDetector,
  'golden-cross': KDJSignalDetector,
  'death-cross': KDJSignalDetector,
  'overbought-oversold': KDJSignalDetector,
  'buy-sell-signal': KDJSignalDetector,
  'kdj信号检测器': KDJSignalDetector,
  '信号检测器': KDJSignalDetector,
  '信号检测': KDJSignalDetector,
  '金叉死叉': KDJSignalDetector,
  '买卖信号': KDJSignalDetector,
  
  // KDJ背离分析器
  'KDJDivergenceAnalyzer': KDJDivergenceAnalyzer,
  'kdj-divergence-analyzer': KDJDivergenceAnalyzer,
  'divergence-analyzer': KDJDivergenceAnalyzer,
  'divergence': KDJDivergenceAnalyzer,
  'kdj-divergence': KDJDivergenceAnalyzer,
  'bullish-divergence': KDJDivergenceAnalyzer,
  'bearish-divergence': KDJDivergenceAnalyzer,
  'top-divergence': KDJDivergenceAnalyzer,
  'bottom-divergence': KDJDivergenceAnalyzer,
  'kdj背离分析器': KDJDivergenceAnalyzer,
  '背离分析器': KDJDivergenceAnalyzer,
  '背离分析': KDJDivergenceAnalyzer,
  '顶背离': KDJDivergenceAnalyzer,
  '底背离': KDJDivergenceAnalyzer,
  
  // KDJ实战练习
  'KDJPracticeQuiz': KDJPracticeQuiz,
  'kdj-practice-quiz': KDJPracticeQuiz,
  'practice-quiz': KDJPracticeQuiz,
  'practice': KDJPracticeQuiz,
  'quiz': KDJPracticeQuiz,
  'exercise': KDJPracticeQuiz,
  'kdj-practice': KDJPracticeQuiz,
  'kdj-quiz': KDJPracticeQuiz,
  'kdj-exercise': KDJPracticeQuiz,
  'kdj实战练习': KDJPracticeQuiz,
  '实战练习': KDJPracticeQuiz,
  '练习题': KDJPracticeQuiz,
  '练习': KDJPracticeQuiz,
  '测验': KDJPracticeQuiz
} as const;

/**
 * 组件名称类型
 */
export type Day34ComponentName = keyof typeof componentMap;

/**
 * 验证组件名称是否有效
 */
export const isValidComponentName = (componentName: string): componentName is Day34ComponentName => {
  return componentName in componentMap;
};

/**
 * 标准化组件名称
 * 将用户输入的组件名称转换为标准的组件名称
 * 
 * @param componentName - 用户输入的组件名称
 * @returns 标准化后的组件名称，如果无效则返回null
 */
export const normalizeComponentName = (componentName: string): Day34ComponentName | null => {
  // 直接匹配
  if (isValidComponentName(componentName)) {
    return componentName;
  }
  
  // 转换为小写进行匹配
  const lowerName = componentName.toLowerCase();
  if (isValidComponentName(lowerName)) {
    return lowerName;
  }
  
  // 移除空格和特殊字符后匹配
  const cleanName = componentName.replace(/[\s\-_]/g, '').toLowerCase();
  const matchedKey = Object.keys(componentMap).find(key => 
    key.replace(/[\s\-_]/g, '').toLowerCase() === cleanName
  );
  
  if (matchedKey && isValidComponentName(matchedKey)) {
    return matchedKey;
  }
  
  return null;
};

/**
 * 渲染Day34组件
 * 
 * @param componentName - 组件名称
 * @returns React元素或null
 */
export const renderDay34Component = (componentName: string): React.ReactElement | null => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    console.warn(`Day34Handler: 未找到组件 "${componentName}"`);
    return null;
  }
  
  const Component = componentMap[normalizedName];
  
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-8">加载中...</div>}>
      <Component />
    </Suspense>
  );
};

/**
 * 获取所有可用的组件名称
 */
export const getAvailableComponents = (): Day34ComponentName[] => {
  return Object.keys(componentMap) as Day34ComponentName[];
};

/**
 * 检查组件是否可用
 */
export const isComponentAvailable = (componentName: string): boolean => {
  return normalizeComponentName(componentName) !== null;
};

/**
 * 获取组件的显示名称
 */
export const getComponentDisplayName = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  if (!normalizedName) return componentName;
  
  const displayNames: Record<string, string> = {
    'KDJCalculator': 'KDJ计算器',
    'kdj-calculator': 'KDJ计算器',
    'calculator': 'KDJ计算器',
    'calc': 'KDJ计算器',
    'kdj-calc': 'KDJ计算器',
    
    'KDJSignalDetector': 'KDJ信号检测器',
    'kdj-signal-detector': 'KDJ信号检测器',
    'signal-detector': 'KDJ信号检测器',
    'signal': 'KDJ信号检测器',
    'detector': 'KDJ信号检测器',
    
    'KDJDivergenceAnalyzer': 'KDJ背离分析器',
    'kdj-divergence-analyzer': 'KDJ背离分析器',
    'divergence-analyzer': 'KDJ背离分析器',
    'divergence': 'KDJ背离分析器',
    
    'KDJPracticeQuiz': 'KDJ实战练习',
    'kdj-practice-quiz': 'KDJ实战练习',
    'practice-quiz': 'KDJ实战练习',
    'practice': 'KDJ实战练习',
    'quiz': 'KDJ实战练习'
  };
  
  return displayNames[normalizedName] || normalizedName;
};

/**
 * 获取组件的描述信息
 */
export const getComponentDescription = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  if (!normalizedName) return '';
  
  const descriptions: Record<string, string> = {
    'KDJCalculator': '提供KDJ指标的计算功能，支持自定义参数设置，实时显示RSV、K、D、J值的计算过程',
    'kdj-calculator': '提供KDJ指标的计算功能，支持自定义参数设置，实时显示RSV、K、D、J值的计算过程',
    'calculator': '提供KDJ指标的计算功能，支持自定义参数设置，实时显示RSV、K、D、J值的计算过程',
    
    'KDJSignalDetector': '自动识别KDJ指标的各种买卖信号，包括金叉、死叉、超买超卖信号检测',
    'kdj-signal-detector': '自动识别KDJ指标的各种买卖信号，包括金叉、死叉、超买超卖信号检测',
    'signal-detector': '自动识别KDJ指标的各种买卖信号，包括金叉、死叉、超买超卖信号检测',
    
    'KDJDivergenceAnalyzer': '专门分析KDJ指标与股价的背离现象，支持顶背离和底背离的自动识别',
    'kdj-divergence-analyzer': '专门分析KDJ指标与股价的背离现象，支持顶背离和底背离的自动识别',
    'divergence-analyzer': '专门分析KDJ指标与股价的背离现象，支持顶背离和底背离的自动识别',
    
    'KDJPracticeQuiz': '提供KDJ指标相关的交互式练习题，包含计算题、信号识别题、实战分析题',
    'kdj-practice-quiz': '提供KDJ指标相关的交互式练习题，包含计算题、信号识别题、实战分析题',
    'practice-quiz': '提供KDJ指标相关的交互式练习题，包含计算题、信号识别题、实战分析题'
  };
  
  return descriptions[normalizedName] || '';
};

/**
 * Day34Handler组件
 * 用于处理第34天学习内容的特殊组件渲染
 */
const Day34Handler: React.FC<{ componentName: string }> = ({ componentName }) => {
  return renderDay34Component(componentName);
};

export default Day34Handler;