/**
 * Day32Handler - 第32天学习内容处理器
 * 
 * 功能说明：
 * - 处理第32天"MACD指标深入"学习内容的特殊组件渲染
 * - 支持动态加载和渲染MACD相关的交互组件
 * - 提供组件名称验证和别名处理
 * 
 * 支持的组件：
 * 1. MACDCalculator - MACD计算器
 * 2. MACDSignalDetector - MACD信号检测器
 * 3. MACDDivergenceAnalyzer - MACD背离分析器
 * 4. MACDPracticeQuiz - MACD实战练习
 */

import React, { Suspense } from 'react';

// 使用动态导入来实现代码分割和懒加载
const MACDCalculator = React.lazy(() => 
  import('@/components/daily/day32/calculator/MACDCalculator')
);

const MACDSignalDetector = React.lazy(() => 
  import('@/components/daily/day32/signals/MACDSignalDetector')
);

const MACDDivergenceAnalyzer = React.lazy(() => 
  import('@/components/daily/day32/analysis/MACDDivergenceAnalyzer')
);

const MACDPracticeQuiz = React.lazy(() => 
  import('@/components/daily/day32/practice/MACDPracticeQuiz')
);

/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  // MACD计算器
  'MACDCalculator': MACDCalculator,
  'macd-calculator': MACDCalculator,
  'calculator': MACDCalculator,
  'calc': MACDCalculator,
  
  // MACD信号检测器
  'MACDSignalDetector': MACDSignalDetector,
  'macd-signal-detector': MACDSignalDetector,
  'signal-detector': MACDSignalDetector,
  'signal': MACDSignalDetector,
  'golden-cross': MACDSignalDetector,
  'death-cross': MACDSignalDetector,
  
  // MACD背离分析器
  'MACDDivergenceAnalyzer': MACDDivergenceAnalyzer,
  'macd-divergence-analyzer': MACDDivergenceAnalyzer,
  'divergence-analyzer': MACDDivergenceAnalyzer,
  'divergence': MACDDivergenceAnalyzer,
  'bullish-divergence': MACDDivergenceAnalyzer,
  'bearish-divergence': MACDDivergenceAnalyzer,
  
  // MACD实战练习
  'MACDPracticeQuiz': MACDPracticeQuiz,
  'macd-practice-quiz': MACDPracticeQuiz,
  'practice-quiz': MACDPracticeQuiz,
  'practice': MACDPracticeQuiz,
  'quiz': MACDPracticeQuiz,
  'exercise': MACDPracticeQuiz
} as const;

/**
 * 组件名称类型定义
 */
export type Day32ComponentName = keyof typeof componentMap;

/**
 * 验证组件名称是否有效
 * @param componentName 组件名称
 * @returns 是否为有效的组件名称
 */
export const isValidComponentName = (componentName: string): componentName is Day32ComponentName => {
  return componentName in componentMap;
};

/**
 * 标准化组件名称
 * 将各种可能的组件名称格式转换为标准格式
 * @param componentName 原始组件名称
 * @returns 标准化后的组件名称，如果无效则返回null
 */
export const normalizeComponentName = (componentName: string): Day32ComponentName | null => {
  // 直接匹配
  if (isValidComponentName(componentName)) {
    return componentName;
  }
  
  // 转换为小写并尝试匹配
  const lowerName = componentName.toLowerCase();
  
  // 尝试各种可能的格式
  const possibleNames = [
    lowerName,
    lowerName.replace(/[_\s]/g, '-'),
    lowerName.replace(/[-\s]/g, '_'),
    lowerName.replace(/[_-]/g, ''),
    `macd-${lowerName}`,
    `${lowerName}-analyzer`,
    `${lowerName}-detector`,
    `${lowerName}-calculator`
  ];
  
  for (const name of possibleNames) {
    if (isValidComponentName(name)) {
      return name;
    }
  }
  
  return null;
};

/**
 * 渲染Day32特殊组件的函数
 * 根据组件名称动态渲染对应的组件
 * 
 * @param componentName 组件名称
 * @returns 渲染的组件或null
 */
export const renderDay32Component = (componentName: string): React.ReactElement | null => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    console.warn(`Day32Handler: 未知的组件名称 "${componentName}"`);
    return null;
  }
  
  const Component = componentMap[normalizedName];
  
  if (!Component) {
    console.warn(`Day32Handler: 组件 "${normalizedName}" 未找到`);
    return null;
  }
  
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-8">
        <div className="text-center text-muted-foreground">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
          <p>MACD组件加载中...</p>
        </div>
      </div>
    }>
      <Component />
    </Suspense>
  );
};

/**
 * 获取所有可用的组件名称
 * @returns 组件名称数组
 */
export const getAvailableComponents = (): Day32ComponentName[] => {
  return Object.keys(componentMap) as Day32ComponentName[];
};

/**
 * 检查组件是否可用
 * @param componentName 组件名称
 * @returns 是否可用
 */
export const isComponentAvailable = (componentName: string): boolean => {
  return normalizeComponentName(componentName) !== null;
};

/**
 * 获取组件的显示名称
 * @param componentName 组件名称
 * @returns 显示名称
 */
export const getComponentDisplayName = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    return componentName;
  }
  
  const displayNames: Record<string, string> = {
    'MACDCalculator': 'MACD计算器',
    'macd-calculator': 'MACD计算器',
    'calculator': 'MACD计算器',
    'calc': 'MACD计算器',
    
    'MACDSignalDetector': 'MACD信号检测器',
    'macd-signal-detector': 'MACD信号检测器',
    'signal-detector': 'MACD信号检测器',
    'signal': 'MACD信号检测器',
    'golden-cross': 'MACD信号检测器',
    'death-cross': 'MACD信号检测器',
    
    'MACDDivergenceAnalyzer': 'MACD背离分析器',
    'macd-divergence-analyzer': 'MACD背离分析器',
    'divergence-analyzer': 'MACD背离分析器',
    'divergence': 'MACD背离分析器',
    'bullish-divergence': 'MACD背离分析器',
    'bearish-divergence': 'MACD背离分析器',
    
    'MACDPracticeQuiz': 'MACD实战练习',
    'macd-practice-quiz': 'MACD实战练习',
    'practice-quiz': 'MACD实战练习',
    'practice': 'MACD实战练习',
    'quiz': 'MACD实战练习',
    'exercise': 'MACD实战练习'
  };
  
  return displayNames[normalizedName] || normalizedName;
};

/**
 * 获取组件的描述信息
 * @param componentName 组件名称
 * @returns 描述信息
 */
export const getComponentDescription = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    return '未知组件';
  }
  
  const descriptions: Record<string, string> = {
    'MACDCalculator': '提供MACD指标的完整计算功能，支持自定义参数设置',
    'macd-calculator': '提供MACD指标的完整计算功能，支持自定义参数设置',
    'calculator': '提供MACD指标的完整计算功能，支持自定义参数设置',
    'calc': '提供MACD指标的完整计算功能，支持自定义参数设置',
    
    'MACDSignalDetector': '识别和分析MACD的各种交易信号，提供专业的操作建议',
    'macd-signal-detector': '识别和分析MACD的各种交易信号，提供专业的操作建议',
    'signal-detector': '识别和分析MACD的各种交易信号，提供专业的操作建议',
    'signal': '识别和分析MACD的各种交易信号，提供专业的操作建议',
    'golden-cross': '识别和分析MACD的各种交易信号，提供专业的操作建议',
    'death-cross': '识别和分析MACD的各种交易信号，提供专业的操作建议',
    
    'MACDDivergenceAnalyzer': '识别和分析MACD背离现象，预测潜在的趋势反转机会',
    'macd-divergence-analyzer': '识别和分析MACD背离现象，预测潜在的趋势反转机会',
    'divergence-analyzer': '识别和分析MACD背离现象，预测潜在的趋势反转机会',
    'divergence': '识别和分析MACD背离现象，预测潜在的趋势反转机会',
    'bullish-divergence': '识别和分析MACD背离现象，预测潜在的趋势反转机会',
    'bearish-divergence': '识别和分析MACD背离现象，预测潜在的趋势反转机会',
    
    'MACDPracticeQuiz': '通过实战练习巩固MACD指标的理解和应用',
    'macd-practice-quiz': '通过实战练习巩固MACD指标的理解和应用',
    'practice-quiz': '通过实战练习巩固MACD指标的理解和应用',
    'practice': '通过实战练习巩固MACD指标的理解和应用',
    'quiz': '通过实战练习巩固MACD指标的理解和应用',
    'exercise': '通过实战练习巩固MACD指标的理解和应用'
  };
  
  return descriptions[normalizedName] || '暂无描述';
};

/**
 * Day32Handler React组件
 * 用于在React组件中使用
 */
const Day32Handler: React.FC<{ componentName: string }> = ({ componentName }) => {
  return renderDay32Component(componentName);
};

export default Day32Handler;