import React, { lazy, Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/**
 * Day15 特殊组件懒加载
 * 使用动态导入优化性能，避免初始加载时加载所有组件
 */
const VolumeIndicatorCalculator = lazy(() => 
  import('@/components/daily/day15').then(module => ({ 
    default: module.VolumeIndicatorCalculator 
  }))
);

const OrderBookAnalyzer = lazy(() => 
  import('@/components/daily/day15').then(module => ({ 
    default: module.OrderBookAnalyzer 
  }))
);

const VolumePriceAnalyzer = lazy(() => 
  import('@/components/daily/day15').then(module => ({ 
    default: module.VolumePriceAnalyzer 
  }))
);

/**
 * 加载状态组件
 * 在组件加载过程中显示骨架屏
 */
const LoadingSkeleton: React.FC = () => (
  <div className="space-y-4">
    <Skeleton className="h-8 w-64" />
    <Skeleton className="h-32 w-full" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-20 w-full" />
    </div>
  </div>
);

/**
 * Day15Handler 类
 * 负责处理第15天学习内容的特殊组件渲染
 * 支持成交量相关指标的三个核心组件
 */
export class Day15Handler {
  /**
   * 渲染指定的特殊组件
   * @param componentName - 组件名称
   * @returns 渲染的组件或null
   */
  static renderComponent(componentName: string): React.ReactElement | null {
    switch (componentName) {
      case 'volume-indicator-calculator':
        return (
          <Suspense fallback={<LoadingSkeleton />}>
            <VolumeIndicatorCalculator />
          </Suspense>
        );

      case 'order-book-analyzer':
        return (
          <Suspense fallback={<LoadingSkeleton />}>
            <OrderBookAnalyzer />
          </Suspense>
        );

      case 'volume-price-analyzer':
        return (
          <Suspense fallback={<LoadingSkeleton />}>
            <VolumePriceAnalyzer />
          </Suspense>
        );

      default:
        // 如果组件名称不匹配，返回null
        console.warn(`Day15Handler: 未找到组件 "${componentName}"`);
        return null;
    }
  }

  /**
   * 获取所有可用的组件列表
   * @returns 组件名称数组
   */
  static getAvailableComponents(): string[] {
    return [
      'volume-indicator-calculator',
      'order-book-analyzer', 
      'volume-price-analyzer'
    ];
  }

  /**
   * 检查组件是否存在
   * @param componentName - 组件名称
   * @returns 是否存在该组件
   */
  static hasComponent(componentName: string): boolean {
    return this.getAvailableComponents().includes(componentName);
  }

  /**
   * 获取组件的显示名称
   * @param componentName - 组件名称
   * @returns 显示名称
   */
  static getComponentDisplayName(componentName: string): string {
    const displayNames: Record<string, string> = {
      'volume-indicator-calculator': '成交量指标计算器',
      'order-book-analyzer': '委比分析器',
      'volume-price-analyzer': '量价关系分析器'
    };

    return displayNames[componentName] || componentName;
  }

  /**
   * 获取组件的描述信息
   * @param componentName - 组件名称
   * @returns 组件描述
   */
  static getComponentDescription(componentName: string): string {
    const descriptions: Record<string, string> = {
      'volume-indicator-calculator': '计算换手率、量比等核心成交量指标，提供专业的数据分析和投资建议',
      'order-book-analyzer': '分析买卖盘力量对比，计算委比指标，判断短期价格走势',
      'volume-price-analyzer': '综合分析量价配合情况，判断市场趋势的健康程度和投资信号'
    };

    return descriptions[componentName] || '暂无描述';
  }
}