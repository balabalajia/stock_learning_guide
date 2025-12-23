/**
 * Day27 三根K线组合形态学习组件导出
 * 
 * 本模块包含三根K线组合形态学习的所有组件：
 * 1. ThreeKLinePatternRecognizer - 三根K线形态识别器
 * 2. ThreeKLinePracticeQuiz - 三根K线形态练习测验
 * 3. ThreeKLineCaseStudy - 三根K线形态案例分析
 */

// 形态识别器组件
export { default as ThreeKLinePatternRecognizer } from './analyzer/ThreeKLinePatternRecognizer';

// 练习测验组件
export { default as ThreeKLinePracticeQuiz } from './practice/ThreeKLinePracticeQuiz';

// 组件类型定义
export interface Day27ComponentProps {
  className?: string;
}

// 组件名称映射
export const Day27Components = {
  ThreeKLinePatternRecognizer: 'ThreeKLinePatternRecognizer',
  ThreeKLinePracticeQuiz: 'ThreeKLinePracticeQuiz', 
  ThreeKLineCaseStudy: 'ThreeKLineCaseStudy'
} as const;

export type Day27ComponentName = keyof typeof Day27Components;