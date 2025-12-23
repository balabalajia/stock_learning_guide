/**
 * Day21Handler - 第21天学习内容处理器
 * 
 * 功能描述：
 * - 管理第21天的特殊组件渲染
 * - 处理盘口信息解读相关的交互组件
 * - 提供统一的组件加载和错误处理
 * 
 * 组件列表：
 * - OrderBookSimulator: 盘口信息模拟器
 * - InOutCalculator: 内外盘计算器
 * - OrderBookLanguage: 盘口语言解读器
 */

import React, { Suspense, lazy } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, AlertTriangle } from 'lucide-react';

// 懒加载组件以优化性能
const OrderBookSimulator = lazy(() => 
  import('../../../components/daily/day21/trading/OrderBookSimulator').then(module => ({ 
    default: module.OrderBookSimulator 
  }))
);

const InOutCalculator = lazy(() => 
  import('../../../components/daily/day21/trading/InOutCalculator').then(module => ({ 
    default: module.InOutCalculator 
  }))
);

const OrderBookLanguage = lazy(() => 
  import('../../../components/daily/day21/analysis/OrderBookLanguage').then(module => ({ 
    default: module.OrderBookLanguage 
  }))
);

/**
 * 加载中组件
 */
const LoadingComponent: React.FC = () => (
  <Card className="w-full">
    <CardContent className="flex items-center justify-center py-8">
      <div className="flex items-center gap-2 text-gray-600">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>正在加载组件...</span>
      </div>
    </CardContent>
  </Card>
);

/**
 * 错误边界组件
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends React.Component<
  React.PropsWithChildren<{}>,
  ErrorBoundaryState
> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Day21Handler Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Card className="w-full">
          <CardContent className="flex items-center justify-center py-8">
            <div className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              <span>组件加载失败，请刷新页面重试</span>
            </div>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

/**
 * 渲染Day21特殊组件的函数
 * 根据组件名称动态渲染对应的组件
 * 
 * @param tabValue - 标签页值
 * @returns 渲染的组件或null
 */
const renderDay21Component = (tabValue: string): React.ReactElement | null => {
  switch (tabValue) {
    case 'orderbook-simulator':
      return (
        <ErrorBoundary>
          <Suspense fallback={<LoadingComponent />}>
            <OrderBookSimulator />
          </Suspense>
        </ErrorBoundary>
      );

    case 'inout-calculator':
      return (
        <ErrorBoundary>
          <Suspense fallback={<LoadingComponent />}>
            <InOutCalculator />
          </Suspense>
        </ErrorBoundary>
      );

    case 'orderbook-language':
      return (
        <ErrorBoundary>
          <Suspense fallback={<LoadingComponent />}>
            <OrderBookLanguage />
          </Suspense>
        </ErrorBoundary>
      );

    default:
      return (
        <Card className="w-full">
          <CardContent className="flex items-center justify-center py-8">
            <div className="text-center text-gray-600">
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>未找到对应的组件</p>
              <p className="text-sm">请检查标签页配置</p>
            </div>
          </CardContent>
        </Card>
      );
  }
};

// Day21特殊组件的动态导入配置
const Day21Components = {
  OrderBookSimulator,
  InOutCalculator,
  OrderBookLanguage
};

/**
 * Day21Handler 导出对象
 * 保持与其他Handler一致的接口
 */
export const Day21Handler = {
  components: Day21Components,
  renderComponent: renderDay21Component
};