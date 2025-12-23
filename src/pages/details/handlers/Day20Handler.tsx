/**
 * Day20Handler - 分时图解读学习模块处理器
 * 
 * 功能说明：
 * - 管理Day20相关的特殊组件渲染
 * - 提供分时图解读的交互式学习工具
 * - 支持动态组件加载和错误处理
 * 
 * 组件包含：
 * - TimingChartSimulator: 分时图模拟器
 * - VolumeAnalyzer: 量价关系分析器  
 */

import React, { Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

/**
 * 懒加载Day20组件
 * 使用React.lazy进行代码分割，提高页面加载性能
 */
const TimingChartSimulator = React.lazy(() => 
  import('@/components/daily/day20').then(module => ({ 
    default: module.TimingChartSimulator 
  }))
);

const VolumeAnalyzer = React.lazy(() => 
  import('@/components/daily/day20').then(module => ({ 
    default: module.VolumeAnalyzer 
  }))
);

/**
 * 加载中组件
 * 在组件懒加载过程中显示的占位符
 */
const LoadingComponent: React.FC = () => (
  <Card className="w-full">
    <CardContent className="flex items-center justify-center py-8">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>正在加载组件...</span>
      </div>
    </CardContent>
  </Card>
);

/**
 * 错误边界组件
 * 捕获组件加载或渲染过程中的错误
 */
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Day20Handler Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card className="w-full border-red-200 bg-red-50">
          <CardContent className="py-8 text-center">
            <div className="text-red-600 space-y-2">
              <p className="font-semibold">组件加载失败</p>
              <p className="text-sm">
                {this.state.error?.message || '未知错误，请刷新页面重试'}
              </p>
            </div>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

/**
 * 渲染Day20特殊组件的函数
 * 根据tab值动态渲染对应的组件
 * 
 * @param tabValue - tab标识值
 * @returns 渲染的React组件
 */
const renderDay20Component = (tabValue: string): React.ReactNode => {
  switch (tabValue) {
    case 'timing-chart-simulator':
      return (
        <ErrorBoundary>
          <Suspense fallback={<LoadingComponent />}>
            <TimingChartSimulator />
          </Suspense>
        </ErrorBoundary>
      );
    case 'volume-analyzer':
      return (
        <ErrorBoundary>
          <Suspense fallback={<LoadingComponent />}>
            <VolumeAnalyzer />
          </Suspense>
        </ErrorBoundary>
      );
    default:
      return null;
  }
};

/**
 * Day20Handler对象
 * 统一的Handler结构，与其他Day Handler保持一致
 */
export const Day20Handler = {
  renderComponent: renderDay20Component
};

/**
 * Day20可用的交互工具配置
 * 用于在InteractiveTools组件中显示可用的工具选项
 */
export const day20Tools = [
  {
    id: 'timing-chart-simulator',
    name: '分时图模拟器',
    description: '模拟真实分时图走势，学习分时图基本构成',
    category: 'simulation',
    difficulty: 'beginner',
    estimatedTime: '15-20分钟',
    features: [
      '实时分时图模拟',
      '多股票切换',
      '交互式时间点分析',
      '量价关系展示'
    ]
  },
  {
    id: 'volume-analyzer',
    name: '量价关系分析器',
    description: '深入分析成交量与价格的关系，掌握量价分析技巧',
    category: 'analysis',
    difficulty: 'intermediate',
    estimatedTime: '20-25分钟',
    features: [
      '多种量价模式',
      '交互式模式切换',
      '实时分析提示',
      '案例详解'
    ]
  }
];

export default Day20Handler;