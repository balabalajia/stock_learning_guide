/**
 * Day31 均线系统详解学习组件导出
 * 
 * 本模块包含均线系统学习的所有组件：
 * 1. MovingAverageCalculator - 均线计算器
 * 2. MAArrangementAnalyzer - 均线排列分析器
 * 3. MACrossSignalDetector - 均线交叉信号检测器
 * 4. MASupportResistanceAnalyzer - 均线支撑阻力分析器
 */

// 计算器组件
export { default as MovingAverageCalculator } from './calculator/MovingAverageCalculator';

// 分析器组件
export { default as MAArrangementAnalyzer } from './analyzer/MAArrangementAnalyzer';

// 信号检测组件
export { default as MACrossSignalDetector } from './signals/MACrossSignalDetector';

// 支撑阻力分析组件
export { default as MASupportResistanceAnalyzer } from './support/MASupportResistanceAnalyzer';

// 组件类型定义
export interface Day31ComponentProps {
  className?: string;
}

// 组件名称映射
export const Day31Components = {
  MovingAverageCalculator: 'MovingAverageCalculator',
  MAArrangementAnalyzer: 'MAArrangementAnalyzer',
  MACrossSignalDetector: 'MACrossSignalDetector',
  MASupportResistanceAnalyzer: 'MASupportResistanceAnalyzer'
} as const;

export type Day31ComponentName = keyof typeof Day31Components;