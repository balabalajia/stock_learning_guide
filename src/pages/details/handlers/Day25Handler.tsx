/**
 * Day25Handler - 单根K线形态学习处理器
 * 负责渲染第25天学习内容的特殊组件
 * 包含K线形态识别器、练习器和成交量分析器
 */

import React from 'react';

// 使用React.lazy进行懒加载，提高性能
const KLinePatternRecognizer = React.lazy(() => 
  import('@/components/daily/day25/analyzer/KLinePatternRecognizer').then(module => ({
    default: module.KLinePatternRecognizer
  }))
);

const KLinePracticeQuiz = React.lazy(() => 
  import('@/components/daily/day25/practice/KLinePracticeQuiz').then(module => ({
    default: module.KLinePracticeQuiz
  }))
);

const VolumeAnalyzer = React.lazy(() => 
  import('@/components/daily/day25/volume/VolumeAnalyzer').then(module => ({
    default: module.VolumeAnalyzer
  }))
);

/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  'pattern-recognizer': KLinePatternRecognizer,
  'practice-quiz': KLinePracticeQuiz,
  'volume-analyzer': VolumeAnalyzer,
} as const;

/**
 * 组件类型定义
 */
type ComponentType = keyof typeof componentMap;

/**
 * Day25Handler属性接口
 */
interface Day25HandlerProps {
  componentName: string;
  [key: string]: any;
}

/**
 * 渲染Day25组件的核心函数
 * @param componentName - 组件名称
 * @param props - 传递给组件的属性
 * @returns 渲染的React组件或错误提示
 */
const renderDay25Component = (componentName: string, props: any = {}) => {
  // 验证组件名称是否有效
  if (!componentName || typeof componentName !== 'string') {
    console.warn('Day25Handler: 无效的组件名称', componentName);
    return (
      <div className="p-4 border border-yellow-200 bg-yellow-50 rounded-lg">
        <p className="text-yellow-800">
          ⚠️ 组件名称无效或未提供
        </p>
      </div>
    );
  }

  // 标准化组件名称（转换为小写并替换下划线为连字符）
  const normalizedComponentName = componentName
    .toLowerCase()
    .replace(/_/g, '-') as ComponentType;

  // 检查组件是否存在
  const Component = componentMap[normalizedComponentName];
  
  if (!Component) {
    console.warn('Day25Handler: 未找到组件', normalizedComponentName);
    console.log('可用组件:', Object.keys(componentMap));
    
    return (
      <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
        <p className="text-red-800 mb-2">
          ❌ 未找到组件: {componentName}
        </p>
        <p className="text-sm text-red-600">
          可用组件: {Object.keys(componentMap).join(', ')}
        </p>
      </div>
    );
  }

  // 渲染组件，使用Suspense包装以处理懒加载
  return (
    <React.Suspense 
      fallback={
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2 text-muted-foreground">加载组件中...</span>
        </div>
      }
    >
      <Component {...props} />
    </React.Suspense>
  );
};

/**
 * Day25Handler主组件
 * 作为Day25所有特殊组件的统一入口点
 */
const Day25Handler: React.FC<Day25HandlerProps> = ({ 
  componentName, 
  ...otherProps 
}) => {
  // 记录组件渲染日志（仅在开发环境）
  if (process.env.NODE_ENV === 'development') {
    console.log('Day25Handler 渲染:', {
      componentName,
      availableComponents: Object.keys(componentMap),
      props: otherProps
    });
  }

  return (
    <div className="day25-handler">
      {renderDay25Component(componentName, otherProps)}
    </div>
  );
};

export default Day25Handler;

/**
 * 导出可用组件列表，供其他模块使用
 */
export const availableComponents = Object.keys(componentMap);

/**
 * 导出组件渲染函数，供其他地方直接使用
 */
export { renderDay25Component };