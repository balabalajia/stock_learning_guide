/**
 * Day35Handler - 第35天学习内容处理器
 * 
 * 功能说明：
 * - 处理第35天"成交量分析技巧"学习内容的特殊组件渲染
 * - 支持动态加载和渲染成交量分析相关的交互组件
 * - 提供组件名称验证和别名处理
 * 
 * 支持的组件：
 * 1. VolumePriceAnalyzer - 量价关系分析器
 * 2. OBVCalculator - OBV指标计算器
 * 3. VolumePatternRecognizer - 成交量形态识别器
 * 4. VolumePracticeQuiz - 成交量实战练习
 */

import React, { Suspense } from 'react';

// 使用动态导入来实现代码分割和懒加载
const VolumePriceAnalyzer = React.lazy(() => 
  import('@/components/daily/day35/analyzer/VolumePriceAnalyzer').then(module => ({ default: module.VolumePriceAnalyzer }))
);

const OBVCalculator = React.lazy(() => 
  import('@/components/daily/day35/calculator/OBVCalculator').then(module => ({ default: module.OBVCalculator }))
);

const VolumePatternRecognizer = React.lazy(() => 
  import('@/components/daily/day35/recognizer/VolumePatternRecognizer').then(module => ({ default: module.VolumePatternRecognizer }))
);

const VolumePracticeQuiz = React.lazy(() => 
  import('@/components/daily/day35/practice/VolumePracticeQuiz').then(module => ({ default: module.VolumePracticeQuiz }))
);

/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  // 量价关系分析器
  'VolumePriceAnalyzer': VolumePriceAnalyzer,
  'volume-price-analyzer': VolumePriceAnalyzer,
  'volume-analyzer': VolumePriceAnalyzer,
  'price-volume': VolumePriceAnalyzer,
  'analyzer': VolumePriceAnalyzer,
  'volume-price': VolumePriceAnalyzer,
  'price-analysis': VolumePriceAnalyzer,
  'volume-analysis': VolumePriceAnalyzer,
  'relation-analyzer': VolumePriceAnalyzer,
  '量价关系分析器': VolumePriceAnalyzer,
  '量价分析器': VolumePriceAnalyzer,
  '量价关系': VolumePriceAnalyzer,
  '分析器': VolumePriceAnalyzer,
  
  // OBV指标计算器
  'OBVCalculator': OBVCalculator,
  'obv-calculator': OBVCalculator,
  'obv-calc': OBVCalculator,
  'obv': OBVCalculator,
  'on-balance-volume': OBVCalculator,
  'energy-tide': OBVCalculator,
  'volume-indicator': OBVCalculator,
  'obv-indicator': OBVCalculator,
  'balance-volume': OBVCalculator,
  'OBV计算器': OBVCalculator,
  'obv计算器': OBVCalculator,
  '能量潮': OBVCalculator,
  '能量潮指标': OBVCalculator,
  'obv指标': OBVCalculator,
  
  // 成交量形态识别器
  'VolumePatternRecognizer': VolumePatternRecognizer,
  'volume-pattern-recognizer': VolumePatternRecognizer,
  'pattern-recognizer': VolumePatternRecognizer,
  'volume-pattern': VolumePatternRecognizer,
  'pattern': VolumePatternRecognizer,
  'recognizer': VolumePatternRecognizer,
  'volume-form': VolumePatternRecognizer,
  'form-recognizer': VolumePatternRecognizer,
  'volume-shape': VolumePatternRecognizer,
  'breakout-volume': VolumePatternRecognizer,
  'shrinking-volume': VolumePatternRecognizer,
  '成交量形态识别器': VolumePatternRecognizer,
  '形态识别器': VolumePatternRecognizer,
  '成交量形态': VolumePatternRecognizer,
  '形态识别': VolumePatternRecognizer,
  '识别器': VolumePatternRecognizer,
  '放量形态': VolumePatternRecognizer,
  '缩量形态': VolumePatternRecognizer,
  
  // 成交量实战练习
  'VolumePracticeQuiz': VolumePracticeQuiz,
  'volume-practice-quiz': VolumePracticeQuiz,
  'practice-quiz': VolumePracticeQuiz,
  'volume-practice': VolumePracticeQuiz,
  'practice': VolumePracticeQuiz,
  'quiz': VolumePracticeQuiz,
  'exercise': VolumePracticeQuiz,
  'volume-quiz': VolumePracticeQuiz,
  'volume-exercise': VolumePracticeQuiz,
  'training': VolumePracticeQuiz,
  'volume-training': VolumePracticeQuiz,
  '成交量实战练习': VolumePracticeQuiz,
  '实战练习': VolumePracticeQuiz,
  '练习题': VolumePracticeQuiz,
  '练习': VolumePracticeQuiz,
  '测验': VolumePracticeQuiz,
  '成交量练习': VolumePracticeQuiz,
  '成交量测验': VolumePracticeQuiz
} as const;

/**
 * 组件名称类型
 */
export type Day35ComponentName = keyof typeof componentMap;

/**
 * 验证组件名称是否有效
 */
export const isValidComponentName = (componentName: string): componentName is Day35ComponentName => {
  return componentName in componentMap;
};

/**
 * 标准化组件名称
 * 将输入的组件名称转换为标准的组件名称
 */
export const normalizeComponentName = (componentName: string): Day35ComponentName | null => {
  // 直接匹配
  if (isValidComponentName(componentName)) {
    return componentName;
  }
  
  // 转换为小写进行匹配
  const lowerName = componentName.toLowerCase();
  if (isValidComponentName(lowerName)) {
    return lowerName;
  }
  
  // 移除特殊字符后匹配
  const cleanName = componentName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '').toLowerCase();
  const matchedKey = Object.keys(componentMap).find(key => 
    key.toLowerCase().replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '') === cleanName
  );
  
  return matchedKey ? matchedKey as Day35ComponentName : null;
};

/**
 * 渲染指定的Day35组件
 */
export const renderDay35Component = (componentName: string): React.ReactElement | null => {
  const normalizedName = normalizeComponentName(componentName);
  if (!normalizedName) {
    console.warn(`Day35Handler: 未找到组件 "${componentName}"`);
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
export const getAvailableComponents = (): Day35ComponentName[] => {
  return Object.keys(componentMap) as Day35ComponentName[];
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
  
  // 根据组件类型返回中文显示名称
  if (normalizedName.includes('VolumePriceAnalyzer') || normalizedName.includes('volume-price') || normalizedName.includes('量价')) {
    return '量价关系分析器';
  }
  if (normalizedName.includes('OBVCalculator') || normalizedName.includes('obv') || normalizedName.includes('能量潮')) {
    return 'OBV指标计算器';
  }
  if (normalizedName.includes('VolumePatternRecognizer') || normalizedName.includes('pattern') || normalizedName.includes('形态')) {
    return '成交量形态识别器';
  }
  if (normalizedName.includes('VolumePracticeQuiz') || normalizedName.includes('practice') || normalizedName.includes('练习')) {
    return '成交量实战练习';
  }
  
  return componentName;
};

/**
 * 获取组件的描述信息
 */
export const getComponentDescription = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  if (!normalizedName) return '';
  
  if (normalizedName.includes('VolumePriceAnalyzer') || normalizedName.includes('volume-price') || normalizedName.includes('量价')) {
    return '分析量价关系的六种经典模式，提供实时的量价关系判断和操作建议';
  }
  if (normalizedName.includes('OBVCalculator') || normalizedName.includes('obv') || normalizedName.includes('能量潮')) {
    return '计算OBV（能量潮）指标，分析成交量与价格的背离现象';
  }
  if (normalizedName.includes('VolumePatternRecognizer') || normalizedName.includes('pattern') || normalizedName.includes('形态')) {
    return '识别各种成交量形态，分析放量、缩量等形态的市场意义';
  }
  if (normalizedName.includes('VolumePracticeQuiz') || normalizedName.includes('practice') || normalizedName.includes('练习')) {
    return '通过实战练习巩固成交量分析技巧，提高分析能力';
  }
  
  return '';
};

/**
 * Day35Handler主组件
 */
const Day35Handler: React.FC<{ componentName: string }> = ({ componentName }) => {
  return renderDay35Component(componentName);
};

export default Day35Handler;