/**
 * Day31Handler - 第31天学习内容处理器
 * 
 * 功能说明：
 * - 处理第31天"均线系统详解"学习内容的特殊组件渲染
 * - 支持动态加载和渲染均线相关的交互组件
 * - 提供组件名称验证和别名处理
 * 
 * 支持的组件：
 * 1. MovingAverageCalculator - 均线计算器
 * 2. MAArrangementAnalyzer - 均线排列分析器
 * 3. MACrossSignalDetector - 均线交叉信号检测器
 * 4. MASupportResistanceAnalyzer - 均线支撑阻力分析器
 */

import React, { Suspense } from 'react';

// 使用动态导入来实现代码分割和懒加载
const MovingAverageCalculator = React.lazy(() => 
  import('@/components/daily/day31/calculator/MovingAverageCalculator')
);

const MAArrangementAnalyzer = React.lazy(() => 
  import('@/components/daily/day31/analyzer/MAArrangementAnalyzer')
);

const MACrossSignalDetector = React.lazy(() => 
  import('@/components/daily/day31/signals/MACrossSignalDetector')
);

const MASupportResistanceAnalyzer = React.lazy(() => 
  import('@/components/daily/day31/support/MASupportResistanceAnalyzer')
);

/**
 * 组件映射表
 * 将组件名称映射到对应的React组件
 */
const componentMap = {
  // 均线计算器
  'MovingAverageCalculator': MovingAverageCalculator,
  'moving-average-calculator': MovingAverageCalculator,
  'ma-calculator': MovingAverageCalculator,
  'calculator': MovingAverageCalculator,
  
  // 均线排列分析器
  'MAArrangementAnalyzer': MAArrangementAnalyzer,
  'ma-arrangement-analyzer': MAArrangementAnalyzer,
  'arrangement-analyzer': MAArrangementAnalyzer,
  'arrangement': MAArrangementAnalyzer,
  
  // 均线交叉信号检测器
  'MACrossSignalDetector': MACrossSignalDetector,
  'ma-cross-signal-detector': MACrossSignalDetector,
  'cross-signal-detector': MACrossSignalDetector,
  'cross-signal': MACrossSignalDetector,
  'golden-cross': MACrossSignalDetector,
  'death-cross': MACrossSignalDetector,
  
  // 均线支撑阻力分析器
  'MASupportResistanceAnalyzer': MASupportResistanceAnalyzer,
  'ma-support-resistance-analyzer': MASupportResistanceAnalyzer,
  'support-resistance-analyzer': MASupportResistanceAnalyzer,
  'support-resistance': MASupportResistanceAnalyzer,
  'sr-analyzer': MASupportResistanceAnalyzer
} as const;

/**
 * 组件名称类型定义
 */
export type Day31ComponentName = keyof typeof componentMap;

/**
 * 验证组件名称是否有效
 * @param componentName 组件名称
 * @returns 是否为有效的组件名称
 */
export const isValidComponentName = (componentName: string): componentName is Day31ComponentName => {
  return componentName in componentMap;
};

/**
 * 标准化组件名称
 * 将各种可能的组件名称格式转换为标准格式
 * @param componentName 原始组件名称
 * @returns 标准化后的组件名称，如果无效则返回null
 */
export const normalizeComponentName = (componentName: string): Day31ComponentName | null => {
  // 直接匹配
  if (isValidComponentName(componentName)) {
    return componentName;
  }
  
  // 转换为小写并尝试匹配
  const lowerName = componentName.toLowerCase();
  
  // 尝试各种可能的格式
  const possibleNames = [
    lowerName,
    lowerName.replace(/[_\s]/g, '-'),
    lowerName.replace(/[-\s]/g, '_'),
    lowerName.replace(/[_-]/g, ''),
    lowerName.replace(/\s+/g, '-'),
    lowerName.replace(/\s+/g, '_')
  ];
  
  for (const name of possibleNames) {
    if (isValidComponentName(name)) {
      return name;
    }
  }
  
  // 模糊匹配
  const fuzzyMatches: Record<string, Day31ComponentName> = {
    '计算器': 'calculator',
    '均线计算': 'calculator',
    '排列': 'arrangement',
    '多头': 'arrangement',
    '空头': 'arrangement',
    '交叉': 'cross-signal',
    '金叉': 'golden-cross',
    '死叉': 'death-cross',
    '信号': 'cross-signal',
    '支撑': 'support-resistance',
    '阻力': 'support-resistance',
    '支撑阻力': 'support-resistance'
  };
  
  for (const [keyword, mappedName] of Object.entries(fuzzyMatches)) {
    if (lowerName.includes(keyword)) {
      return mappedName;
    }
  }
  
  return null;
};

/**
 * 渲染Day31组件
 * @param componentName 组件名称
 * @returns React元素或null
 */
export const renderDay31Component = (componentName: string): React.ReactElement | null => {
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    console.warn(`Day31Handler: 未知的组件名称 "${componentName}"`);
    return null;
  }
  
  const Component = componentMap[normalizedName];
  
  if (!Component) {
    console.error(`Day31Handler: 组件 "${normalizedName}" 未找到`);
    return null;
  }
  
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-muted-foreground">加载组件中...</p>
        </div>
      </div>
    }>
      <Component />
    </Suspense>
  );
};

/**
 * 获取所有可用的组件名称
 * @returns 可用组件名称数组
 */
export const getAvailableComponents = (): Day31ComponentName[] => {
  return Object.keys(componentMap) as Day31ComponentName[];
};

/**
 * 检查组件是否可用
 * @param componentName 组件名称
 * @returns 组件是否可用
 */
export const isComponentAvailable = (componentName: string): boolean => {
  return normalizeComponentName(componentName) !== null;
};

/**
 * 获取组件的显示名称
 * @param componentName 组件名称
 * @returns 显示名称
 */
export const getComponentDisplayName = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  
  const displayNames: Record<string, string> = {
    'MovingAverageCalculator': '均线计算器',
    'moving-average-calculator': '均线计算器',
    'ma-calculator': '均线计算器',
    'calculator': '均线计算器',
    'MAArrangementAnalyzer': '均线排列分析器',
    'ma-arrangement-analyzer': '均线排列分析器',
    'arrangement-analyzer': '均线排列分析器',
    'arrangement': '均线排列分析器',
    'MACrossSignalDetector': '均线交叉信号检测器',
    'ma-cross-signal-detector': '均线交叉信号检测器',
    'cross-signal-detector': '均线交叉信号检测器',
    'cross-signal': '均线交叉信号检测器',
    'golden-cross': '均线交叉信号检测器',
    'death-cross': '均线交叉信号检测器',
    'MASupportResistanceAnalyzer': '均线支撑阻力分析器',
    'ma-support-resistance-analyzer': '均线支撑阻力分析器',
    'support-resistance-analyzer': '均线支撑阻力分析器',
    'support-resistance': '均线支撑阻力分析器',
    'sr-analyzer': '均线支撑阻力分析器'
  };
  
  return normalizedName ? (displayNames[normalizedName] || normalizedName) : componentName;
};

/**
 * 获取组件的描述信息
 * @param componentName 组件名称
 * @returns 组件描述
 */
export const getComponentDescription = (componentName: string): string => {
  const normalizedName = normalizeComponentName(componentName);
  
  const descriptions: Record<string, string> = {
    'MovingAverageCalculator': '计算不同周期的移动平均线，理解均线计算原理',
    'moving-average-calculator': '计算不同周期的移动平均线，理解均线计算原理',
    'ma-calculator': '计算不同周期的移动平均线，理解均线计算原理',
    'calculator': '计算不同周期的移动平均线，理解均线计算原理',
    'MAArrangementAnalyzer': '分析均线的多头排列和空头排列，判断市场趋势',
    'ma-arrangement-analyzer': '分析均线的多头排列和空头排列，判断市场趋势',
    'arrangement-analyzer': '分析均线的多头排列和空头排列，判断市场趋势',
    'arrangement': '分析均线的多头排列和空头排列，判断市场趋势',
    'MACrossSignalDetector': '检测均线金叉和死叉信号，分析交叉信号强度',
    'ma-cross-signal-detector': '检测均线金叉和死叉信号，分析交叉信号强度',
    'cross-signal-detector': '检测均线金叉和死叉信号，分析交叉信号强度',
    'cross-signal': '检测均线金叉和死叉信号，分析交叉信号强度',
    'golden-cross': '检测均线金叉和死叉信号，分析交叉信号强度',
    'death-cross': '检测均线金叉和死叉信号，分析交叉信号强度',
    'MASupportResistanceAnalyzer': '分析均线的支撑和阻力作用，判断关键位置',
    'ma-support-resistance-analyzer': '分析均线的支撑和阻力作用，判断关键位置',
    'support-resistance-analyzer': '分析均线的支撑和阻力作用，判断关键位置',
    'support-resistance': '分析均线的支撑和阻力作用，判断关键位置',
    'sr-analyzer': '分析均线的支撑和阻力作用，判断关键位置'
  };
  
  return normalizedName ? (descriptions[normalizedName] || '均线系统分析工具') : '未知组件';
};

/**
 * Day31Handler 组件
 * 用于处理第31天的特殊组件渲染
 */
const Day31Handler: React.FC<{ componentName: string }> = ({ componentName }) => {
  return renderDay31Component(componentName);
};

// 默认导出组件
export default Day31Handler;