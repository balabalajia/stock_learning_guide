/**
 * Day37Handler - 第37天学习内容处理器
 * 
 * 功能说明：
 * - 处理第37天"市盈率PE详解"学习内容的特殊组件渲染
 * - 支持动态加载和渲染PE分析相关的交互组件
 * - 提供组件名称验证和别名处理
 * 
 * 支持的组件：
 * 1. PECalculator - PE计算器（静态PE、动态PE、TTM PE）
 * 2. IndustryPEAnalyzer - 行业PE对比分析器
 * 3. PEGAnalyzer - PEG分析器（PE与成长性匹配度）
 * 4. PEPracticeQuiz - PE实战练习
 */

import React, { Suspense } from 'react';

// 使用动态导入来实现代码分割和懒加载
const PECalculator = React.lazy(() => 
  import('@/components/daily/day37/calculator/PECalculator').then(module => ({ default: module.PECalculator }))
);

const IndustryPEAnalyzer = React.lazy(() => 
  import('@/components/daily/day37/analyzer/IndustryPEAnalyzer').then(module => ({ default: module.IndustryPEAnalyzer }))
);

const PEGAnalyzer = React.lazy(() => 
  import('@/components/daily/day37/analyzer/PEGAnalyzer').then(module => ({ default: module.PEGAnalyzer }))
);

const PEPracticeQuiz = React.lazy(() => 
  import('@/components/daily/day37/practice/PEPracticeQuiz').then(module => ({ default: module.PEPracticeQuiz }))
);

/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  // PE计算器
  'PECalculator': PECalculator,
  'pe-calculator': PECalculator,
  'pe-calc': PECalculator,
  'calculator': PECalculator,
  'pe-computer': PECalculator,
  'pe-tool': PECalculator,
  'static-pe': PECalculator,
  'dynamic-pe': PECalculator,
  'ttm-pe': PECalculator,
  'PE计算器': PECalculator,
  'pe计算器': PECalculator,
  '市盈率计算器': PECalculator,
  '计算器': PECalculator,
  '静态PE': PECalculator,
  '动态PE': PECalculator,
  'TTM市盈率': PECalculator,

  // 行业PE对比分析器
  'IndustryPEAnalyzer': IndustryPEAnalyzer,
  'industry-pe-analyzer': IndustryPEAnalyzer,
  'industry-analyzer': IndustryPEAnalyzer,
  'pe-comparison': IndustryPEAnalyzer,
  'industry-comparison': IndustryPEAnalyzer,
  'sector-pe': IndustryPEAnalyzer,
  'relative-pe': IndustryPEAnalyzer,
  'pe-benchmark': IndustryPEAnalyzer,
  'industry-valuation': IndustryPEAnalyzer,
  'sector-analysis': IndustryPEAnalyzer,
  '行业PE分析器': IndustryPEAnalyzer,
  '行业对比': IndustryPEAnalyzer,
  '行业分析': IndustryPEAnalyzer,
  'PE对比': IndustryPEAnalyzer,
  '相对估值': IndustryPEAnalyzer,
  '板块分析': IndustryPEAnalyzer,
  '行业估值': IndustryPEAnalyzer,

  // PEG分析器
  'PEGAnalyzer': PEGAnalyzer,
  'peg-analyzer': PEGAnalyzer,
  'peg-analysis': PEGAnalyzer,
  'peg': PEGAnalyzer,
  'growth-pe': PEGAnalyzer,
  'pe-growth': PEGAnalyzer,
  'growth-analyzer': PEGAnalyzer,
  'growth-valuation': PEGAnalyzer,
  'pe-to-growth': PEGAnalyzer,
  'peg-ratio': PEGAnalyzer,
  'PEG分析器': PEGAnalyzer,
  'peg分析器': PEGAnalyzer,
  'PEG指标': PEGAnalyzer,
  '成长性分析': PEGAnalyzer,
  '成长估值': PEGAnalyzer,
  'PE成长性': PEGAnalyzer,

  // PE实战练习
  'PEPracticeQuiz': PEPracticeQuiz,
  'pe-practice-quiz': PEPracticeQuiz,
  'practice-quiz': PEPracticeQuiz,
  'pe-practice': PEPracticeQuiz,
  'practice': PEPracticeQuiz,
  'quiz': PEPracticeQuiz,
  'exercise': PEPracticeQuiz,
  'pe-quiz': PEPracticeQuiz,
  'pe-exercise': PEPracticeQuiz,
  'training': PEPracticeQuiz,
  'pe-training': PEPracticeQuiz,
  'test': PEPracticeQuiz,
  'PE实战练习': PEPracticeQuiz,
  '实战练习': PEPracticeQuiz,
  '练习题': PEPracticeQuiz,
  '练习': PEPracticeQuiz,
  '测验': PEPracticeQuiz,
  'PE练习': PEPracticeQuiz,
  'PE测验': PEPracticeQuiz,
  '市盈率练习': PEPracticeQuiz
} as const;

/**
 * Day37组件名称类型
 */
export type Day37ComponentName = keyof typeof componentMap;

/**
 * 验证组件名称是否有效
 */
export const isValidComponentName = (componentName: string): componentName is Day37ComponentName => {
  return componentName in componentMap;
};

/**
 * 标准化组件名称
 * 将输入的组件名称转换为标准的组件名称
 */
export const normalizeComponentName = (componentName: string): Day37ComponentName | null => {
  // 直接匹配
  if (isValidComponentName(componentName)) {
    return componentName;
  }
  
  // 转换为小写后匹配
  const lowerName = componentName.toLowerCase();
  if (isValidComponentName(lowerName)) {
    return lowerName;
  }
  
  // 移除空格和特殊字符后匹配
  const cleanName = componentName.replace(/[\s\-_]/g, '').toLowerCase();
  const matchedKey = Object.keys(componentMap).find(key => 
    key.replace(/[\s\-_]/g, '').toLowerCase() === cleanName
  );
  
  return matchedKey ? matchedKey as Day37ComponentName : null;
};

/**
 * 渲染Day37特殊组件
 */
export const renderDay37Component = (componentName: string): React.ReactElement | null => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    console.warn(`Day37: 未找到组件 "${componentName}"`);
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
 * 获取可用组件列表
 */
export const getAvailableComponents = (): Day37ComponentName[] => {
  return Object.keys(componentMap) as Day37ComponentName[];
};

/**
 * 检查组件是否可用
 */
export const isComponentAvailable = (componentName: string): boolean => {
  return normalizeComponentName(componentName) !== null;
};

/**
 * 获取组件显示名称
 */
export const getComponentDisplayName = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  if (!normalizedName) return componentName;
  
  // 返回中文显示名称
  const displayNames: Record<string, string> = {
    'PECalculator': 'PE计算器',
    'pe-calculator': 'PE计算器',
    'IndustryPEAnalyzer': '行业PE分析器',
    'industry-pe-analyzer': '行业PE分析器',
    'PEGAnalyzer': 'PEG分析器',
    'peg-analyzer': 'PEG分析器',
    'PEPracticeQuiz': 'PE实战练习',
    'pe-practice-quiz': 'PE实战练习'
  };
  
  return displayNames[normalizedName] || normalizedName;
};

/**
 * 获取组件描述
 */
export const getComponentDescription = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  if (!normalizedName) return '';
  
  const descriptions: Record<string, string> = {
    'PECalculator': '计算静态PE、动态PE、TTM PE，理解不同PE指标的含义和应用',
    'pe-calculator': '计算静态PE、动态PE、TTM PE，理解不同PE指标的含义和应用',
    'IndustryPEAnalyzer': '对比不同行业的PE水平，分析个股相对估值，提供投资建议',
    'industry-pe-analyzer': '对比不同行业的PE水平，分析个股相对估值，提供投资建议',
    'PEGAnalyzer': '计算PEG指标，分析PE与成长性的匹配度，筛选优质成长股',
    'peg-analyzer': '计算PEG指标，分析PE与成长性的匹配度，筛选优质成长股',
    'PEPracticeQuiz': '通过练习巩固PE理论知识，提高实际应用能力',
    'pe-practice-quiz': '通过练习巩固PE理论知识，提高实际应用能力'
  };
  
  return descriptions[normalizedName] || '';
};

/**
 * Day37Handler组件
 */
const Day37Handler: React.FC<{ componentName: string }> = ({ componentName }) => {
  return renderDay37Component(componentName);
};

export default Day37Handler;