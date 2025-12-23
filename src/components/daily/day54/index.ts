/**
 * Day54 特殊组件导出
 * 
 * 仓位管理实践可视化与交互模块：
 * - PositionManagementDashboard：总体仓位与风险偏好仪表盘
 * - PositionTierMatrix：风险分层持仓矩阵
 * - EnvironmentAllocationAdvisor：市场环境匹配的仓位建议
 * - AdjustmentDisciplineChecklist：仓位调整阈值与纪律清单
 */

export { PositionManagementDashboard } from './dashboard/PositionManagementDashboard';
export { PositionTierMatrix } from './matrix/PositionTierMatrix';
export { EnvironmentAllocationAdvisor } from './advisor/EnvironmentAllocationAdvisor';
export { AdjustmentDisciplineChecklist } from './checklist/AdjustmentDisciplineChecklist';

/**
 * 组件名称映射（供 Handler 动态导入时使用）
 */
export const Day54Components = {
  PositionManagementDashboard: 'PositionManagementDashboard',
  PositionTierMatrix: 'PositionTierMatrix',
  EnvironmentAllocationAdvisor: 'EnvironmentAllocationAdvisor',
  AdjustmentDisciplineChecklist: 'AdjustmentDisciplineChecklist'
} as const;

export type Day54ComponentName = keyof typeof Day54Components;

