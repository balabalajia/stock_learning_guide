/**
 * Day27Handler - 第27天学习内容处理器
 * 
 * 功能说明：
 * - 处理第27天"三根K线组合"学习内容的特殊组件渲染
 * - 支持动态加载和渲染三根K线相关的交互组件
 * - 提供组件名称验证和别名处理
 * 
 * 支持的组件：
 * 1. ThreeKLinePatternRecognizer - 三根K线形态识别器
 * 2. ThreeKLinePracticeQuiz - 三根K线形态练习测验  
 */

import React from 'react';

// 使用动态导入来实现代码分割和懒加载
const ThreeKLinePatternRecognizer = React.lazy(() => 
  import('@/components/daily/day27/analyzer/ThreeKLinePatternRecognizer')
);

const ThreeKLinePracticeQuiz = React.lazy(() => 
  import('@/components/daily/day27/practice/ThreeKLinePracticeQuiz')
);


/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  // 形态识别器
  'ThreeKLinePatternRecognizer': ThreeKLinePatternRecognizer,
  'three-kline-pattern-recognizer': ThreeKLinePatternRecognizer,
  'pattern-recognizer': ThreeKLinePatternRecognizer,
  'recognizer': ThreeKLinePatternRecognizer,
  
  // 练习测验
  'ThreeKLinePracticeQuiz': ThreeKLinePracticeQuiz,
  'three-kline-practice-quiz': ThreeKLinePracticeQuiz,
  'practice-quiz': ThreeKLinePracticeQuiz,
  'quiz': ThreeKLinePracticeQuiz,
  
} as const;

/**
 * 组件名称类型定义
 */
export type Day27ComponentName = keyof typeof componentMap;

/**
 * 验证组件名称是否有效
 * @param componentName - 要验证的组件名称
 * @returns 是否为有效的组件名称
 */
export const isValidComponentName = (componentName: string): componentName is Day27ComponentName => {
  return componentName in componentMap;
};

/**
 * 标准化组件名称
 * 将各种可能的组件名称格式转换为标准格式
 * @param componentName - 原始组件名称
 * @returns 标准化后的组件名称，如果无效则返回null
 */
export const normalizeComponentName = (componentName: string): Day27ComponentName | null => {
  // 直接匹配
  if (isValidComponentName(componentName)) {
    return componentName;
  }
  
  // 转换为小写并尝试匹配
  const lowerName = componentName.toLowerCase();
  if (isValidComponentName(lowerName)) {
    return lowerName;
  }
  
  // 尝试一些常见的别名转换
  const aliases: Record<string, Day27ComponentName> = {
    // 形态识别器别名
    '形态识别': 'recognizer',
    '形态识别器': 'recognizer',
    '三根k线识别': 'recognizer',
    '三根K线识别': 'recognizer',
    'pattern': 'recognizer',
    'analyzer': 'recognizer',
    
    // 练习测验别名
    '练习': 'quiz',
    '测验': 'quiz',
    '练习测验': 'quiz',
    '三根k线练习': 'quiz',
    '三根K线练习': 'quiz',
    'practice': 'quiz',
    'test': 'quiz',
    
  };
  
  if (aliases[componentName] && isValidComponentName(aliases[componentName])) {
    return aliases[componentName];
  }
  
  return null;
};

/**
 * 渲染Day27特殊组件
 * @param componentName - 组件名称
 * @returns React组件或null
 */
export const renderDay27Component = (componentName: string): React.ReactElement | null => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    console.warn(`Day27Handler: 未知的组件名称 "${componentName}"`);
    return null;
  }
  
  const Component = componentMap[normalizedName];
  
  if (!Component) {
    console.warn(`Day27Handler: 组件 "${normalizedName}" 未找到`);
    return null;
  }
  
  // 使用Suspense包装懒加载组件
  return (
    <React.Suspense 
      fallback={
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">加载中...</span>
        </div>
      }
    >
      <Component />
    </React.Suspense>
  );
};

/**
 * 获取所有可用的组件列表
 * @returns 可用组件名称数组
 */
export const getAvailableComponents = (): Day27ComponentName[] => {
  return Object.keys(componentMap) as Day27ComponentName[];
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
 * @returns 组件的中文显示名称
 */
export const getComponentDisplayName = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  
  const displayNames: Record<string, string> = {
    'ThreeKLinePatternRecognizer': '三根K线形态识别器',
    'three-kline-pattern-recognizer': '三根K线形态识别器',
    'pattern-recognizer': '三根K线形态识别器',
    'recognizer': '三根K线形态识别器',
    
    'ThreeKLinePracticeQuiz': '三根K线形态练习测验',
    'three-kline-practice-quiz': '三根K线形态练习测验',
    'practice-quiz': '三根K线形态练习测验',
    'quiz': '三根K线形态练习测验',
    
    'ThreeKLineCaseStudy': '三根K线形态案例分析',
    'three-kline-case-study': '三根K线形态案例分析',
    'case-study': '三根K线形态案例分析',
    'case': '三根K线形态案例分析'
  };
  
  return normalizedName ? displayNames[normalizedName] || normalizedName : componentName;
};

/**
 * 获取组件的描述信息
 * @param componentName - 组件名称
 * @returns 组件的描述信息
 */
export const getComponentDescription = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  
  const descriptions: Record<string, string> = {
    'ThreeKLinePatternRecognizer': '学习和识别经典的三根K线组合形态，掌握市场反转和延续信号',
    'three-kline-pattern-recognizer': '学习和识别经典的三根K线组合形态，掌握市场反转和延续信号',
    'pattern-recognizer': '学习和识别经典的三根K线组合形态，掌握市场反转和延续信号',
    'recognizer': '学习和识别经典的三根K线组合形态，掌握市场反转和延续信号',
    
    'ThreeKLinePracticeQuiz': '通过实际练习巩固三根K线形态的识别和应用能力',
    'three-kline-practice-quiz': '通过实际练习巩固三根K线形态的识别和应用能力',
    'practice-quiz': '通过实际练习巩固三根K线形态的识别和应用能力',
    'quiz': '通过实际练习巩固三根K线形态的识别和应用能力',

  };
  
  return normalizedName ? descriptions[normalizedName] || '三根K线组合形态学习组件' : '未知组件';
};

// 默认导出渲染函数
export default renderDay27Component;