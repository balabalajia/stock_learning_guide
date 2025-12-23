/**
 * Day32 组件导出文件
 * 第32天学习内容：MACD指标深入
 * 
 * 导出的组件：
 * 1. MACDCalculator - MACD计算器
 * 2. MACDSignalDetector - MACD信号识别器  
 * 3. MACDDivergenceAnalyzer - MACD背离分析器
 * 4. MACDPracticeQuiz - MACD实战练习
 */

// 计算器组件
export { default as MACDCalculator } from './calculator/MACDCalculator';

// 信号检测组件
export { default as MACDSignalDetector } from './signals/MACDSignalDetector';

// 背离分析组件
export { default as MACDDivergenceAnalyzer } from './analysis/MACDDivergenceAnalyzer';

// 练习组件
export { default as MACDPracticeQuiz } from './practice/MACDPracticeQuiz';