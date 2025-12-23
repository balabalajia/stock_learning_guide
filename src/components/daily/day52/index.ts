/**
 * Day52 特殊组件导出
 * 
 * 概述：
 * 本模块汇总“现金管理”专题的可视化与交互卡片，提供统一的导出入口，便于处理器按需加载。
 * 组件列表：
 * - CashManagementDashboard：现金区间与偏好仪表盘
 * - EnvironmentStrategyBoard：不同市场环境的现金策略对比看板
 * - OpportunityCostCalculator：机会成本估算器（金额×收益率）
 * - ExecutionFrameworkChecklist：执行框架清单（区间/触发/再平衡/记录）
 * - CashPracticeQuiz：练习测验（判断/单选/多选/简答）
 */

export { CashManagementDashboard } from './dashboard/CashManagementDashboard';
export { EnvironmentStrategyBoard } from './strategy/EnvironmentStrategyBoard';
export { OpportunityCostCalculator } from './calculator/OpportunityCostCalculator';
export { ExecutionFrameworkChecklist } from './checklist/ExecutionFrameworkChecklist';

/**
 * 组件名称映射（供 Handler 动态导入时使用）
 */
export const Day52Components = {
  CashManagementDashboard: 'CashManagementDashboard',
  EnvironmentStrategyBoard: 'EnvironmentStrategyBoard',
  OpportunityCostCalculator: 'OpportunityCostCalculator',
  ExecutionFrameworkChecklist: 'ExecutionFrameworkChecklist',
} as const;

export type Day52ComponentName = keyof typeof Day52Components;
