/**
 * Day39Handler - 第39天学习内容处理器（ROE专题）
 * 
 * 负责：
 * - 根据tab映射动态加载并渲染组件
 * - 提供组件可用性检查与信息描述
 * - 封装错误边界与Suspense加载状态
 */
import React, { Suspense } from 'react';

/**
 * 组件名称映射
 */
const componentMap: Record<string, string> = {
  'roe-calculator': 'ROECalculator',
  'dupont-analyzer': 'DuPontAnalyzer',
  'roe-quality': 'ROEQualityEvaluator',
  'practice-quiz': 'ROEPracticeQuiz',
  // 兼容别名
  'quality-evaluator': 'ROEQualityEvaluator',
  'dupont': 'DuPontAnalyzer',
  'quiz': 'ROEPracticeQuiz'
};

/**
 * 懒加载指定组件
 * @param name 组件名称
 */
function lazyImport(name: string): React.LazyExoticComponent<React.ComponentType<any>> | null {
  switch (name) {
    case 'ROECalculator':
      return React.lazy(() =>
        import('@/components/daily/day39/calculator/ROECalculator').then((mod) => ({ default: mod.ROECalculator }))
      );
    case 'DuPontAnalyzer':
      return React.lazy(() =>
        import('@/components/daily/day39/analyzer/DuPontAnalyzer').then((mod) => ({ default: mod.DuPontAnalyzer }))
      );
    case 'ROEQualityEvaluator':
      return React.lazy(() =>
        import('@/components/daily/day39/quality/ROEQualityEvaluator').then((mod) => ({ default: mod.ROEQualityEvaluator }))
      );
    case 'ROEPracticeQuiz':
      return React.lazy(() =>
        import('@/components/daily/day39/practice/ROEPracticeQuiz').then((mod) => ({ default: mod.ROEPracticeQuiz }))
      );
    default:
      return null;
  }
}

/**
 * 简易加载占位组件
 */
const LoadingFallback: React.FC = () => (
  <div className="p-6 text-center text-sm text-muted-foreground">组件加载中...</div>
);

/**
 * 错误边界
 */
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  /**
   * 捕获子组件渲染错误
   */
  componentDidCatch(error: any, errorInfo: any) {
    console.error('Day39Handler: 组件渲染错误', error, errorInfo);
    this.setState({ hasError: true });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center">
          <div className="text-destructive mb-2">组件加载失败，请稍后重试</div>
          <div className="text-xs text-muted-foreground">如果问题持续，请反馈给开发者</div>
        </div>
      );
    }
    return this.props.children as React.ReactElement;
  }
}

/**
 * 根据组件名渲染对应组件
 * @param componentName 组件名称
 */
const Day39Handler: React.FC<{ componentName: string }> = ({ componentName }) => {
  const LazyComponent = lazyImport(componentName);
  if (!LazyComponent) {
    console.warn(`Day39Handler: 未找到组件 "${componentName}"`);
    return null;
  }
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingFallback />}> 
        <LazyComponent />
      </Suspense>
    </ErrorBoundary>
  );
};

/**
 * Day39处理器工具集
 */
export const Day39Utils = {
  /**
   * 规范化tab值为组件名
   */
  normalizeTab(tabValue: string): string | null {
    return componentMap[tabValue] || null;
  },
  /**
   * 是否支持该tab
   */
  isComponentSupported(tabValue: string): boolean {
    return !!componentMap[tabValue];
  },
  /**
   * 可用组件列表
   */
  getAvailableComponents(): string[] {
    return ['ROECalculator', 'DuPontAnalyzer', 'ROEQualityEvaluator', 'ROEPracticeQuiz'];
  },
  /**
   * 组件信息（显示名与描述）
   */
  getComponentInfo(componentName: string): { displayName: string; description: string } {
    const infoMap: Record<string, { displayName: string; description: string }> = {
      ROECalculator: { displayName: 'ROE计算器', description: '计算净资产收益率（ROE），并给出解释与投资建议' },
      DuPontAnalyzer: { displayName: '杜邦分析器', description: '分解ROE的三大因子，进行敏感性与综合评估' },
      ROEQualityEvaluator: { displayName: 'ROE质量评估', description: '从现金流、可持续性与一次性损益等维度评估盈利质量' },
      ROEPracticeQuiz: { displayName: 'ROE实战练习', description: '巩固ROE与杜邦分析知识，形成实战分析思维' }
    };
    return infoMap[componentName] || { displayName: componentName, description: 'Day39组件' };
  }
};

export default Day39Handler;