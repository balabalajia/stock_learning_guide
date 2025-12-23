/**
 * Day72 特殊组件导出与名称映射
 *
 * 主题：开始实盘投资（总结 / 对比 / 风险确认）
 * 包含三类卡片：
 * - GoLiveDashboard：实盘就绪度仪表盘（总结）
 * - GoLiveStrategyComparison：首日策略对比看板（对比）
 * - GoLiveChecklist：实盘检查清单（风险与纪律）
 */
export { GoLiveDashboard } from './dashboard/GoLiveDashboard';
export { GoLiveStrategyComparison } from './comparison/GoLiveStrategyComparison';
export { GoLiveChecklist } from './checklist/GoLiveChecklist';

/**
 * 组件名称映射（供 Handler 动态导入使用）
 */
export const Day72Components = {
  GoLiveDashboard: 'GoLiveDashboard',
  GoLiveStrategyComparison: 'GoLiveStrategyComparison',
  GoLiveChecklist: 'GoLiveChecklist',
} as const;

export type Day72ComponentName = keyof typeof Day72Components;

