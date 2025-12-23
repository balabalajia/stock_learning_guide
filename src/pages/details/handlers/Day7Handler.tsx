/**
 * Day7特殊组件处理器
 * 负责第7天学习内容的特殊组件导入和渲染逻辑
 * 
 * 主题：A股交易时间与制度
 * 包含：交易时间详解、T+1制度分析
 * 
 * @module Day7Handler
 * @description 管理第7天学习内容的特殊组件，包括交易时间和T+1制度的详细展示
 */

import React, { Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, Calendar } from 'lucide-react';

/**
 * 动态导入特殊组件
 * 使用懒加载优化性能，只在需要时加载组件
 */
const TradingHours = React.lazy(() => 
  import('@/components/daily/day7').then(module => ({
    default: module.TradingHours
  }))
);

const TPlusOneSystem = React.lazy(() => 
  import('@/components/daily/day7').then(module => ({
    default: module.TPlusOneSystem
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
 * Day7Handler类
 * 提供静态方法来处理第7天的特殊组件渲染
 */
export class Day7Handler {
  /**
   * 渲染指定的特殊组件
   * 
   * @param tabValue - tab值或组件名称
   * @returns {JSX.Element | null} 渲染的组件或null
   */
  static renderComponent(tabValue: string): JSX.Element | null {
    switch (tabValue) {
      case 'trading-hours':
      case 'TradingHours':
        return (
          <Suspense fallback={<ComponentSkeleton />}>
            <TradingHours />
          </Suspense>
        );
        
      case 't-plus-one':
      case 'TPlusOneSystem':
        return (
          <Suspense fallback={<ComponentSkeleton />}>
            <TPlusOneSystem />
          </Suspense>
        );
        
      default:
        console.warn(`Day7Handler: 未知的组件名称或tab值 "${tabValue}"`);
        return null;
    }
  }

  /**
   * 根据tab值渲染对应的组件
   * 
   * @param tabValue - 当前激活的tab值
   * @returns {JSX.Element | null} 渲染的组件或null
   */
  static renderComponentByTab(tabValue: string): JSX.Element | null {
    switch (tabValue) {
      case 'trading-hours':
        return Day7Handler.renderComponent('TradingHours');
        
      case 't-plus-one':
        return Day7Handler.renderComponent('TPlusOneSystem');
        
      default:
        return null;
    }
  }

  /**
   * 获取可用的组件列表
   * 
   * @returns {string[]} 可用组件名称列表
   */
  static getAvailableComponents(): string[] {
    return [
      'TradingHours',
      'TPlusOneSystem'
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
   * 获取组件的显示信息
   * 
   * @param componentName - 组件名称
   * @returns {object | null} 组件显示信息
   */
  static getComponentInfo(componentName: string) {
    const componentInfoMap = {
      'TradingHours': {
        title: '交易时间',
        description: 'A股市场交易时间详解',
        icon: Clock,
        estimatedTime: '15分钟'
      },
      'TPlusOneSystem': {
        title: 'T+1制度',
        description: 'T+1交易制度全面解析',
        icon: Calendar,
        estimatedTime: '20分钟'
      }
    };

    return componentInfoMap[componentName as keyof typeof componentInfoMap] || null;
  }
}

/**
 * 导出Day7Handler的渲染函数（兼容旧版本API）
 */
export const renderDay7Component = (tabValue: string): React.ReactElement | null => {
  return Day7Handler.renderComponentByTab(tabValue);
};

/**
 * 导出Day7Handler对象（兼容旧版本API）
 */
export const Day7HandlerObject = {
  components: {
    TradingHours,
    TPlusOneSystem
  },
  renderComponent: renderDay7Component
};