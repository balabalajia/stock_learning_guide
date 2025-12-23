/**
 * Day2 处理器
 * 负责动态加载和渲染第2天学习内容的特殊组件
 * 
 * @module Day2Handler
 * @description 管理第2天学习内容的特殊组件，包括线上开户详细步骤和账户安全防护组件
 */

import React, { Suspense, lazy } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle } from 'lucide-react';

/**
 * 动态导入特殊组件
 * 使用懒加载优化性能，只在需要时加载组件
 */
const OnlineAccountSteps = lazy(() => 
  import('@/components/daily/day2/account/OnlineAccountSteps').then(module => ({
    default: module.OnlineAccountSteps
  }))
);

const AccountSecurity = lazy(() => 
  import('@/components/daily/day2/security/AccountSecurity').then(module => ({
    default: module.AccountSecurity
  }))
);

/**
 * 组件加载状态骨架屏
 * 
 * @returns {JSX.Element} 加载状态的骨架屏组件
 */
const ComponentSkeleton: React.FC = () => (
  <Card className="w-full">
    <CardContent className="p-6">
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
        <Skeleton className="h-[200px] w-full" />
        <div className="flex space-x-2">
          <Skeleton className="h-10 w-[100px]" />
          <Skeleton className="h-10 w-[100px]" />
        </div>
      </div>
    </CardContent>
  </Card>
);

/**
 * 组件错误边界
 * 
 * @param error - 错误信息
 * @param componentName - 组件名称
 * @returns {JSX.Element} 错误显示组件
 */
const ComponentError: React.FC<{ error?: Error; componentName: string }> = ({ 
  error, 
  componentName 
}) => (
  <Card className="w-full border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
    <CardContent className="p-6">
      <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
        <AlertTriangle className="h-5 w-5" />
        <h3 className="font-semibold">组件加载失败</h3>
      </div>
      <p className="mt-2 text-sm text-red-600 dark:text-red-400">
        无法加载 {componentName} 组件
        {error && (
          <span className="block mt-1 text-xs opacity-75">
            错误信息: {error.message}
          </span>
        )}
      </p>
      <button 
        onClick={() => window.location.reload()} 
        className="mt-3 text-sm text-red-600 dark:text-red-400 underline hover:no-underline"
      >
        刷新页面重试
      </button>
    </CardContent>
  </Card>
);

/**
 * Day2Handler 类
 * 负责管理第2天学习内容的特殊组件渲染
 */
export class Day2Handler {
  /**
   * 渲染特殊组件
   * 根据组件名称动态渲染对应的特殊组件
   * 
   * @param componentName - 组件名称
   * @returns {JSX.Element | null} 渲染的组件或null
   */
  static renderComponent(componentName: string): JSX.Element | null {
    try {
      switch (componentName) {
        case 'OnlineAccountSteps':
          return (
            <Suspense fallback={<ComponentSkeleton />}>
              <ErrorBoundary componentName="线上开户详细步骤">
                <OnlineAccountSteps />
              </ErrorBoundary>
            </Suspense>
          );

        case 'AccountSecurity':
          return (
            <Suspense fallback={<ComponentSkeleton />}>
              <ErrorBoundary componentName="账户安全防护">
                <AccountSecurity />
              </ErrorBoundary>
            </Suspense>
          );

        default:
          console.warn(`Day2Handler: 未知的组件名称 "${componentName}"`);
          return null;
      }
    } catch (error) {
      console.error(`Day2Handler: 渲染组件 "${componentName}" 时发生错误:`, error);
      return <ComponentError error={error as Error} componentName={componentName} />;
    }
  }

  /**
   * 获取可用的组件列表
   * 
   * @returns {string[]} 可用组件名称列表
   */
  static getAvailableComponents(): string[] {
    return [
      'OnlineAccountSteps',
      'AccountSecurity'
    ];
  }

  /**
   * 检查组件是否存在
   * 
   * @param componentName - 组件名称
   * @returns {boolean} 组件是否存在
   */
  static hasComponent(componentName: string): boolean {
    return this.getAvailableComponents().includes(componentName);
  }

  /**
   * 获取组件描述信息
   * 
   * @param componentName - 组件名称
   * @returns {object} 组件描述信息
   */
  static getComponentInfo(componentName: string): {
    name: string;
    description: string;
    category: string;
  } | null {
    const componentInfoMap = {
      'OnlineAccountSteps': {
        name: '线上开户详细步骤',
        description: '提供交互式的开户流程指导，帮助用户了解每个步骤的具体操作',
        category: '开户流程'
      },
      'AccountSecurity': {
        name: '账户安全防护',
        description: '提供全面的证券账户安全防护指导，包括密码安全、设备安全、风险识别等',
        category: '安全防护'
      }
    };

    return componentInfoMap[componentName as keyof typeof componentInfoMap] || null;
  }
}

/**
 * 错误边界组件
 * 用于捕获和处理组件渲染过程中的错误
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  componentName: string;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  /**
   * 捕获错误并更新状态
   * 
   * @param error - 捕获的错误
   * @returns {ErrorBoundaryState} 新的状态
   */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  /**
   * 组件捕获错误时的回调
   * 
   * @param error - 错误对象
   * @param errorInfo - 错误信息
   */
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(`ErrorBoundary: ${this.props.componentName} 组件发生错误:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ComponentError 
          error={this.state.error} 
          componentName={this.props.componentName} 
        />
      );
    }

    return this.props.children;
  }
}

export default Day2Handler;