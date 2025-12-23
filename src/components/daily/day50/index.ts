/**
 * Day50 特殊组件导出
 * 
 * 分批建仓策略的核心可视化与交互模块：
 * - StagedPositionPlanner：分批建仓规划器
 * - StrategyComparisonBoard：策略对比看板
 * - MarketEnvironmentMatcher：市场环境匹配建议
 * - RiskExperienceBalance：风险与体验平衡清单
 */

export { StagedPositionPlanner } from './planner/StagedPositionPlanner';
export { StrategyComparisonBoard } from './comparison/StrategyComparisonBoard';
export { MarketEnvironmentMatcher } from './environment/MarketEnvironmentMatcher';
export { RiskExperienceBalance } from './summary/RiskExperienceBalance';

/**
 * 组件名称映射（供 Handler 动态导入时使用）
 */
export const Day50Components = {
  StagedPositionPlanner: 'StagedPositionPlanner',
  StrategyComparisonBoard: 'StrategyComparisonBoard',
  MarketEnvironmentMatcher: 'MarketEnvironmentMatcher',
  RiskExperienceBalance: 'RiskExperienceBalance'
} as const;

export type Day50ComponentName = keyof typeof Day50Components;

