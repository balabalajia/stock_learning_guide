/**
 * Day36 技术指标综合应用组件导出
 * 
 * 包含的组件：
 * - MultiIndicatorAnalyzer: 多指标组合分析器
 * - TechnicalSystemBuilder: 技术分析体系构建器
 * - SignalStrengthEvaluator: 指标信号强度评估器
 * - ComprehensivePracticeQuiz: 综合分析实战练习
 */

// 分析器组件
export { MultiIndicatorAnalyzer } from './analyzer/MultiIndicatorAnalyzer';

// 构建器组件
export { TechnicalSystemBuilder } from './builder/TechnicalSystemBuilder';

// 评估器组件
export { SignalStrengthEvaluator } from './evaluator/SignalStrengthEvaluator';

// 练习组件
export { ComprehensivePracticeQuiz } from './practice/ComprehensivePracticeQuiz';

// 组件别名映射，用于Handler中的动态加载
export const Day36ComponentMap = {
  // 主要组件名
  MultiIndicatorAnalyzer: 'MultiIndicatorAnalyzer',
  TechnicalSystemBuilder: 'TechnicalSystemBuilder', 
  SignalStrengthEvaluator: 'SignalStrengthEvaluator',
  ComprehensivePracticeQuiz: 'ComprehensivePracticeQuiz',
  
  // 别名支持
  IndicatorAnalyzer: 'MultiIndicatorAnalyzer',
  SystemBuilder: 'TechnicalSystemBuilder',
  SignalEvaluator: 'SignalStrengthEvaluator',
  PracticeQuiz: 'ComprehensivePracticeQuiz',
  
  // 简化名称
  Analyzer: 'MultiIndicatorAnalyzer',
  Builder: 'TechnicalSystemBuilder',
  Evaluator: 'SignalStrengthEvaluator',
  Practice: 'ComprehensivePracticeQuiz'
};