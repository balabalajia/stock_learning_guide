/**
 * Day51 特殊组件导出
 *
 * 加仓与减仓技巧的核心可视化与交互模块：
 * - PositionAdjustmentPlanner：加减仓规则规划器
 * - AddReduceStrategyComparison：策略对比看板
 * - RiskControlChecklist：风险与纪律清单
 * - AdjustmentSimulationPlayground：价格路径模拟与执行演练
 */

export { PositionAdjustmentPlanner } from './planner/PositionAdjustmentPlanner';
export { AddReduceStrategyComparison } from './comparison/AddReduceStrategyComparison';
export { RiskControlChecklist } from './checklist/RiskControlChecklist';
export { AdjustmentSimulationPlayground } from './simulation/AdjustmentSimulationPlayground';

/**
 * 组件名称映射（供 Handler 动态导入时使用）
 */
export const Day51Components = {
  PositionAdjustmentPlanner: 'PositionAdjustmentPlanner',
  AddReduceStrategyComparison: 'AddReduceStrategyComparison',
  RiskControlChecklist: 'RiskControlChecklist',
  AdjustmentSimulationPlayground: 'AdjustmentSimulationPlayground'
} as const;

export type Day51ComponentName = keyof typeof Day51Components;

