/**
 * Day38Handler - 第38天学习内容处理器
 * 
 * 功能说明：
 * - 处理第38天"市净率PB应用"学习内容的特殊组件渲染
 * - 支持动态加载和渲染PB分析相关的交互组件
 * - 提供组件名称验证和别名处理
 * 
 * 支持的组件：
 * 1. PBCalculator - PB计算器（基础计算、市值计算）
 * 2. IndustryPBAnalyzer - 行业PB对比分析器
 * 3. PBROEAnalyzer - PB-ROE关系分析器（戴维斯双击模型）
 * 4. PBPracticeQuiz - PB实战练习
 */

import React, { Suspense } from 'react';

// 使用动态导入来实现代码分割和懒加载
const PBCalculator = React.lazy(() => 
  import('@/components/daily/day38/calculator/PBCalculator').then(module => ({ default: module.PBCalculator }))
);

const IndustryPBAnalyzer = React.lazy(() => 
  import('@/components/daily/day38/analyzer/IndustryPBAnalyzer').then(module => ({ default: module.IndustryPBAnalyzer }))
);

const PBROEAnalyzer = React.lazy(() => 
  import('@/components/daily/day38/analyzer/PBROEAnalyzer').then(module => ({ default: module.PBROEAnalyzer }))
);

const PBPracticeQuiz = React.lazy(() => 
  import('@/components/daily/day38/practice/PBPracticeQuiz').then(module => ({ default: module.PBPracticeQuiz }))
);

/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  // PB计算器
  'PBCalculator': PBCalculator,
  'pb-calculator': PBCalculator,
  'pb-calc': PBCalculator,
  'calculator': PBCalculator,
  'pb-computer': PBCalculator,
  'pb-tool': PBCalculator,
  'market-value-calculator': PBCalculator,
  'book-value-calculator': PBCalculator,
  'PB计算器': PBCalculator,
  'pb计算器': PBCalculator,
  '市净率计算器': PBCalculator,
  '计算器': PBCalculator,
  '净资产计算器': PBCalculator,
  '市值计算器': PBCalculator,

  // 行业PB对比分析器
  'IndustryPBAnalyzer': IndustryPBAnalyzer,
  'industry-pb-analyzer': IndustryPBAnalyzer,
  'industry-analyzer': IndustryPBAnalyzer,
  'pb-comparison': IndustryPBAnalyzer,
  'industry-comparison': IndustryPBAnalyzer,
  'sector-pb': IndustryPBAnalyzer,
  'relative-pb': IndustryPBAnalyzer,
  'pb-benchmark': IndustryPBAnalyzer,
  'industry-valuation': IndustryPBAnalyzer,
  'sector-analysis': IndustryPBAnalyzer,
  'pb-industry': IndustryPBAnalyzer,
  '行业PB分析器': IndustryPBAnalyzer,
  '行业对比': IndustryPBAnalyzer,
  '行业分析': IndustryPBAnalyzer,
  'PB对比': IndustryPBAnalyzer,
  '相对估值': IndustryPBAnalyzer,
  '板块分析': IndustryPBAnalyzer,
  '行业估值': IndustryPBAnalyzer,
  '行业PB对比': IndustryPBAnalyzer,

  // PB-ROE关系分析器
  'PBROEAnalyzer': PBROEAnalyzer,
  'pb-roe-analyzer': PBROEAnalyzer,
  'pb-roe-analysis': PBROEAnalyzer,
  'pb-roe': PBROEAnalyzer,
  'davis-double-click': PBROEAnalyzer,
  'davis-analyzer': PBROEAnalyzer,
  'roe-pb': PBROEAnalyzer,
  'theoretical-pb': PBROEAnalyzer,
  'pb-roe-model': PBROEAnalyzer,
  'valuation-model': PBROEAnalyzer,
  'pb-roe-relationship': PBROEAnalyzer,
  'PBROE分析器': PBROEAnalyzer,
  'PB-ROE分析器': PBROEAnalyzer,
  'pb-roe分析器': PBROEAnalyzer,
  'PB-ROE关系': PBROEAnalyzer,
  '戴维斯双击': PBROEAnalyzer,
  '戴维斯分析器': PBROEAnalyzer,
  '理论PB': PBROEAnalyzer,
  'PB-ROE模型': PBROEAnalyzer,
  '估值模型': PBROEAnalyzer,

  // PB实战练习
  'PBPracticeQuiz': PBPracticeQuiz,
  'pb-practice-quiz': PBPracticeQuiz,
  'practice-quiz': PBPracticeQuiz,
  'pb-practice': PBPracticeQuiz,
  'practice': PBPracticeQuiz,
  'quiz': PBPracticeQuiz,
  'exercise': PBPracticeQuiz,
  'pb-quiz': PBPracticeQuiz,
  'pb-exercise': PBPracticeQuiz,
  'training': PBPracticeQuiz,
  'pb-training': PBPracticeQuiz,
  'test': PBPracticeQuiz,
  'pb-test': PBPracticeQuiz,
  'PB实战练习': PBPracticeQuiz,
  '实战练习': PBPracticeQuiz,
  '练习题': PBPracticeQuiz,
  '练习': PBPracticeQuiz,
  '测验': PBPracticeQuiz,
  'PB练习': PBPracticeQuiz,
  'PB测验': PBPracticeQuiz,
  '市净率练习': PBPracticeQuiz,
  'PB题目': PBPracticeQuiz
} as const;

/**
 * 组件名称类型
 */
export type Day38ComponentName = keyof typeof componentMap;

/**
 * 验证组件名称是否有效
 */
export const isValidComponentName = (componentName: string): componentName is Day38ComponentName => {
  return componentName in componentMap;
};

/**
 * 标准化组件名称
 * 将输入的组件名称转换为标准的组件名称
 */
export const normalizeComponentName = (componentName: string): Day38ComponentName | null => {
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

  return matchedKey ? matchedKey as Day38ComponentName : null;
};

/**
 * 渲染Day38组件
 */
export const renderDay38Component = (componentName: string): React.ReactElement | null => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    console.warn(`Day38Handler: 未找到组件 "${componentName}"`);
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
export const getAvailableComponents = (): Day38ComponentName[] => {
  return Object.keys(componentMap) as Day38ComponentName[];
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
    'PBCalculator': 'PB计算器',
    'IndustryPBAnalyzer': '行业PB对比分析器',
    'PBROEAnalyzer': 'PB-ROE关系分析器',
    'PBPracticeQuiz': 'PB实战练习'
  };

  // 查找主要组件名称
  const mainComponentName = Object.keys(displayNames).find(key => 
    normalizedName.toLowerCase().includes(key.toLowerCase())
  );

  return mainComponentName ? displayNames[mainComponentName] : componentName;
};

/**
 * 获取组件的描述信息
 */
export const getComponentDescription = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  if (!normalizedName) return '';

  const descriptions: Record<string, string> = {
    'PBCalculator': '计算市净率，支持基础计算和市值计算两种方式',
    'IndustryPBAnalyzer': '对比不同行业的PB水平，分析个股相对估值',
    'PBROEAnalyzer': '分析PB与ROE的关系，识别戴维斯双击投资机会',
    'PBPracticeQuiz': '通过练习题巩固PB理论知识，提高实际应用能力'
  };

  // 查找主要组件名称
  const mainComponentName = Object.keys(descriptions).find(key => 
    normalizedName.toLowerCase().includes(key.toLowerCase())
  );

  return mainComponentName ? descriptions[mainComponentName] : '';
};

/**
 * Day38Handler主组件
 */
const Day38Handler: React.FC<{ componentName: string }> = ({ componentName }) => {
  return renderDay38Component(componentName);
};

export default Day38Handler;