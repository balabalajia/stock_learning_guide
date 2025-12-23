/**
 * Day14Handler - 第14天特殊组件处理器
 * 负责动态加载和渲染第14天学习内容的特殊组件
 * 
 * @module Day14Handler
 * @description 管理第14天学习内容的特殊组件，包括价格计算器、均价分析器和价格形态分析器
 */

import React, { Suspense, lazy } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle } from 'lucide-react';

/**
 * 动态导入特殊组件
 * 使用懒加载优化性能，只在需要时加载组件
 */
const PriceCalculator = lazy(() => 
  import('@/components/daily/day14').then(module => ({
    default: module.PriceCalculator
  }))
);

const AveragePriceAnalyzer = lazy(() => 
  import('@/components/daily/day14').then(module => ({
    default: module.AveragePriceAnalyzer
  }))
);

const PricePatternAnalyzer = lazy(() => 
  import('@/components/daily/day14').then(module => ({
    default: module.PricePatternAnalyzer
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
 * 组件错误显示
 * 当组件加载失败时显示的错误信息
 * 
 * @param error - 错误对象
 * @param componentName - 组件名称
 * @returns {JSX.Element} 错误显示组件
 */
const ComponentError: React.FC<{ error?: Error; componentName: string }> = ({ 
  error, 
  componentName 
}) => (
  <Card className="w-full border-destructive">
    <CardContent className="p-6">
      <div className="flex items-center space-x-4 text-destructive">
        <AlertTriangle className="h-8 w-8" />
        <div>
          <h3 className="font-semibold">组件加载失败</h3>
          <p className="text-sm text-muted-foreground">
            {componentName} 组件无法正常加载
          </p>
          {error && (
            <p className="text-xs text-muted-foreground mt-2">
              错误信息: {error.message}
            </p>
          )}
        </div>
      </div>
    </CardContent>
  </Card>
);

/**
 * Day14Handler类
 * 提供静态方法来处理第14天的特殊组件渲染
 */
export class Day14Handler {
  /**
   * 渲染指定的组件
   * 
   * @param componentName - 组件名称
   * @returns {JSX.Element | null} 渲染的组件或null
   */
  static renderComponent(componentName: string): JSX.Element | null {
    const componentMap: Record<string, React.LazyExoticComponent<React.ComponentType<any>>> = {
      'price-calculator': PriceCalculator,
      'average-price-analyzer': AveragePriceAnalyzer,
      'price-pattern-analyzer': PricePatternAnalyzer
    };

    const Component = componentMap[componentName];
    
    if (!Component) {
      console.warn(`Day14Handler: 未找到组件 "${componentName}"`);
      return null;
    }

    return (
      <Suspense fallback={<ComponentSkeleton />}>
        <Component />
      </Suspense>
    );
  }

  /**
   * 渲染所有组件
   * 
   * @returns {JSX.Element[]} 所有组件的渲染结果
   */
  static renderAllComponents(): JSX.Element[] {
    const components = [
      'price-calculator',
      'average-price-analyzer', 
      'price-pattern-analyzer'
    ];

    return components.map((componentName, index) => (
      <div key={componentName} className="mb-8">
        {this.renderComponent(componentName)}
      </div>
    ));
  }

  /**
   * 获取可用的组件列表
   * 
   * @returns {string[]} 可用组件名称列表
   */
  static getAvailableComponents(): string[] {
    return [
      'price-calculator',
      'average-price-analyzer',
      'price-pattern-analyzer'
    ];
  }

  /**
   * 获取所有可用的组件
   * 
   * @returns {Object} 组件映射对象
   */
  static getComponents() {
    return {
      PriceCalculator,
      AveragePriceAnalyzer,
      PricePatternAnalyzer
    };
  }

  /**
   * 获取组件配置信息
   * 
   * @returns {Array} 组件配置数组
   */
  static getComponentConfigs() {
    return [
      {
        key: 'price-calculator',
        name: '价格计算器',
        description: '计算涨跌额、涨跌幅和涨跌停价格，理解价格变动规律',
        component: PriceCalculator,
        category: '价格计算',
        features: ['涨跌额计算', '涨跌幅计算', '涨跌停价格', '不同板块规则']
      },
      {
        key: 'average-price-analyzer',
        name: '均价分析器',
        description: '分析VWAP、移动平均价等均价指标，掌握均价计算方法',
        component: AveragePriceAnalyzer,
        category: '均价分析',
        features: ['VWAP计算', '移动平均价', '成交量分析', '价格区间']
      },
      {
        key: 'price-pattern-analyzer',
        name: '价格形态分析器',
        description: '识别K线形态，分析四价关系，提供市场信号判断',
        component: PricePatternAnalyzer,
        category: '形态分析',
        features: ['K线形态识别', '四价关系分析', '市场信号判断', '操作建议']
      }
    ];
  }

  /**
   * 检查指定组件是否存在
   * 
   * @param {string} componentName - 组件名称
   * @returns {boolean} 组件是否存在
   */
  static hasComponent(componentName: string): boolean {
    return this.getAvailableComponents().includes(componentName);
  }

  /**
   * 获取组件信息
   * 
   * @param {string} componentName - 组件名称
   * @returns {Object | null} 组件信息对象或null
   */
  static getComponentInfo(componentName: string): {
    name: string;
    description: string;
    category: string;
    features: string[];
  } | null {
    const configs = this.getComponentConfigs();
    const config = configs.find(c => c.key === componentName);
    
    if (!config) {
      return null;
    }

    return {
      name: config.name,
      description: config.description,
      category: config.category,
      features: config.features
    };
  }

  /**
   * 根据类别获取组件
   * 
   * @param {string} category - 组件类别
   * @returns {string[]} 该类别下的组件列表
   */
  static getComponentsByCategory(category: string): string[] {
    const configs = this.getComponentConfigs();
    return configs
      .filter(config => config.category === category)
      .map(config => config.key);
  }

  /**
   * 获取所有组件类别
   * 
   * @returns {string[]} 所有组件类别列表
   */
  static getCategories(): string[] {
    const configs = this.getComponentConfigs();
    const categories = configs.map(config => config.category);
    return [...new Set(categories)];
  }
}