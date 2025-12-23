/**
 * Day13Handler - 第13天特殊组件处理器
 * 负责动态加载和渲染第13天学习内容的特殊组件
 * 
 * @module Day13Handler
 * @description 管理第13天学习内容的特殊组件，包括股票属性分析器、股本结构计算器、股息分红计算器和限售股解禁分析器
 */

import React, { Suspense, lazy } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle } from 'lucide-react';

/**
 * 动态导入特殊组件
 * 使用懒加载优化性能，只在需要时加载组件
 */
const StockAttributeAnalyzer = lazy(() => 
  import('@/components/daily/day13').then(module => ({
    default: module.StockAttributeAnalyzer
  }))
);

const EquityStructureCalculator = lazy(() => 
  import('@/components/daily/day13').then(module => ({
    default: module.EquityStructureCalculator
  }))
);

const DividendCalculator = lazy(() => 
  import('@/components/daily/day13').then(module => ({
    default: module.DividendCalculator
  }))
);

const RestrictedShareAnalyzer = lazy(() => 
  import('@/components/daily/day13').then(module => ({
    default: module.RestrictedShareAnalyzer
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
 * 错误边界组件
 * 当组件加载失败时显示的错误信息
 * 
 * @param {Object} props - 组件属性
 * @param {string} props.componentName - 组件名称
 * @returns {JSX.Element} 错误信息组件
 */
const ErrorFallback: React.FC<{ componentName: string }> = ({ componentName }) => (
  <Card className="w-full border-red-200 bg-red-50">
    <CardContent className="p-6">
      <div className="flex items-center space-x-3 text-red-600">
        <AlertTriangle className="h-5 w-5" />
        <div>
          <h3 className="font-medium">组件加载失败</h3>
          <p className="text-sm text-red-500">
            无法加载 {componentName} 组件，请刷新页面重试
          </p>
        </div>
      </div>
    </CardContent>
  </Card>
);

/**
 * Day13Handler类
 * 提供静态方法来处理第13天的特殊组件渲染
 */
export class Day13Handler {
  /**
   * 渲染股票属性分析器组件
   * 
   * @returns {JSX.Element} 股票属性分析器组件
   */
  static renderStockAttributeAnalyzer(): JSX.Element {
    return (
      <Suspense fallback={<ComponentSkeleton />}>
        <StockAttributeAnalyzer />
      </Suspense>
    );
  }

  /**
   * 渲染股本结构计算器组件
   * 
   * @returns {JSX.Element} 股本结构计算器组件
   */
  static renderEquityStructureCalculator(): JSX.Element {
    return (
      <Suspense fallback={<ComponentSkeleton />}>
        <EquityStructureCalculator />
      </Suspense>
    );
  }

  /**
   * 渲染股息分红计算器组件
   * 
   * @returns {JSX.Element} 股息分红计算器组件
   */
  static renderDividendCalculator(): JSX.Element {
    return (
      <Suspense fallback={<ComponentSkeleton />}>
        <DividendCalculator />
      </Suspense>
    );
  }

  /**
   * 渲染限售股解禁分析器组件
   * 
   * @returns {JSX.Element} 限售股解禁分析器组件
   */
  static renderRestrictedShareAnalyzer(): JSX.Element {
    return (
      <Suspense fallback={<ComponentSkeleton />}>
        <RestrictedShareAnalyzer />
      </Suspense>
    );
  }

  /**
   * 根据组件名称渲染对应的组件
   * 
   * @param {string} componentName - 组件名称
   * @returns {JSX.Element | null} 对应的组件或null
   */
  static renderComponent(componentName: string): JSX.Element | null {
    switch (componentName) {
      case 'attribute-analyzer':
        return this.renderStockAttributeAnalyzer();
      case 'equity-calculator':
        return this.renderEquityStructureCalculator();
      case 'dividend-calculator':
        return this.renderDividendCalculator();
      case 'unlock-analyzer':
        return this.renderRestrictedShareAnalyzer();
      default:
        console.warn(`未知的组件名称: ${componentName}`);
        return null;
    }
  }

  /**
   * 获取所有可用的组件列表
   * 
   * @returns {Array<{key: string, name: string, description: string}>} 组件列表
   */
  static getAvailableComponents() {
    return [
      {
        key: 'attribute-analyzer',
        name: '股票属性分析器',
        description: '分析股票基本属性，理解面值、发行价与市价的关系'
      },
      {
        key: 'equity-calculator',
        name: '股本结构计算器',
        description: '计算股本结构，分析流通股与限售股的影响'
      },
      {
        key: 'dividend-calculator',
        name: '股息分红计算器',
        description: '计算股息收益率和分红收入，分析分红政策'
      },
      {
        key: 'unlock-analyzer',
        name: '限售股解禁分析器',
        description: '分析限售股解禁对股价的潜在影响和投资策略'
      }
    ];
  }
}

/**
 * 默认导出Day13Handler类
 */
export default Day13Handler;