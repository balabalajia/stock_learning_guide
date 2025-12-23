/**
 * Day26Handler - 第26天学习内容处理器
 * 处理两根K线组合形态的特殊组件渲染
 * 包含形态识别器、练习测验和实战案例分析
 */

import React from 'react';

// 懒加载组件以优化性能
const TwoKLinePatternRecognizer = React.lazy(() => 
  import('@/components/daily/day26/analyzer/TwoKLinePatternRecognizer').then(module => ({
    default: module.TwoKLinePatternRecognizer
  }))
);

const TwoKLinePracticeQuiz = React.lazy(() => 
  import('@/components/daily/day26/practice/TwoKLinePracticeQuiz').then(module => ({
    default: module.TwoKLinePracticeQuiz
  }))
);

const CaseStudyAnalyzer = React.lazy(() => 
  import('@/components/daily/day26/case/CaseStudyAnalyzer').then(module => ({
    default: module.CaseStudyAnalyzer
  }))
);

/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  TwoKLinePatternRecognizer,
  TwoKLinePracticeQuiz,
  CaseStudyAnalyzer,
} as const;

/**
 * 组件名称类型定义
 */
type ComponentName = keyof typeof componentMap;

/**
 * 验证组件名称是否有效
 * @param componentName - 要验证的组件名称
 * @returns 是否为有效的组件名称
 */
function isValidComponentName(componentName: string): componentName is ComponentName {
  return componentName in componentMap;
}

/**
 * 标准化组件名称
 * 处理可能的命名变体，确保组件名称的一致性
 * @param componentName - 原始组件名称
 * @returns 标准化后的组件名称
 */
function normalizeComponentName(componentName: string): ComponentName | null {
  // 直接匹配
  if (isValidComponentName(componentName)) {
    return componentName;
  }

  // 处理可能的别名或变体
  const aliasMap: Record<string, ComponentName> = {
    // dayConfigs.ts中定义的组件名称映射
    'pattern-recognizer': 'TwoKLinePatternRecognizer',
    'practice-quiz': 'TwoKLinePracticeQuiz',
    'case-study': 'CaseStudyAnalyzer',
    
    // 形态识别器的可能别名
    'PatternRecognizer': 'TwoKLinePatternRecognizer',
    'KLineRecognizer': 'TwoKLinePatternRecognizer',
    'TwoKLineRecognizer': 'TwoKLinePatternRecognizer',
    'recognizer': 'TwoKLinePatternRecognizer',
    
    // 练习测验的可能别名
    'PracticeQuiz': 'TwoKLinePracticeQuiz',
    'Quiz': 'TwoKLinePracticeQuiz',
    'Practice': 'TwoKLinePracticeQuiz',
    'quiz': 'TwoKLinePracticeQuiz',
    'practice': 'TwoKLinePracticeQuiz',
    
    // 案例分析的可能别名
    'CaseAnalyzer': 'CaseStudyAnalyzer',
    'CaseStudy': 'CaseStudyAnalyzer',
    'Analyzer': 'CaseStudyAnalyzer',
    'case': 'CaseStudyAnalyzer',
    'analyzer': 'CaseStudyAnalyzer',
  };

  return aliasMap[componentName] || null;
}

/**
 * 渲染Day26特殊组件
 * @param componentName - 要渲染的组件名称
 * @returns 渲染的React元素或错误信息
 */
export function renderDay26Component(componentName: string): React.ReactElement {
  // 标准化组件名称
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    console.error(`Day26Handler: 未知的组件名称 "${componentName}"`);
    return (
      <div className="p-4 text-center text-red-600 bg-red-50 rounded-lg border border-red-200">
        <p className="font-medium">组件加载错误</p>
        <p className="text-sm mt-1">
          未找到组件 "{componentName}"。可用组件：
          {Object.keys(componentMap).join(', ')}
        </p>
      </div>
    );
  }

  // 获取对应的组件
  const Component = componentMap[normalizedName];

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
}

/**
 * 获取可用组件列表
 * @returns 可用组件名称数组
 */
export function getAvailableComponents(): ComponentName[] {
  return Object.keys(componentMap) as ComponentName[];
}

/**
 * 检查组件是否可用
 * @param componentName - 要检查的组件名称
 * @returns 组件是否可用
 */
export function isComponentAvailable(componentName: string): boolean {
  return normalizeComponentName(componentName) !== null;
}

/**
 * 默认导出渲染函数
 */
export default renderDay26Component;