import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { GitCompare, Gauge, TrendingUp, LineChart } from 'lucide-react';

/**
 * 概述：
 * 在同一价格场景下比较两种加减仓策略的“平均成本、峰值仓位、稳健度评分”。
 * 用色块与徽章突出结论，契合“总结/对比”的设计目标。
 */

/**
 * 计算加权评分的纯函数（示例）
 * @param avgCost - 平均成本
 * @param peakPositionRatio - 峰值仓位占比
 * @param drawdown - 最大回撤比例（示例）
 */
function compositeScore(avgCost: number, peakPositionRatio: number, drawdown: number): number {
  // 成本越低越好、峰值仓位越低越好、回撤越小越好
  const base = 100 - (avgCost * 0.1 + peakPositionRatio * 0.4 + drawdown * 0.5);
  return Math.round(Math.max(0, Math.min(100, base)));
}

/**
 * AddReduceStrategyComparison
 *
 * 目的：
 * - 对比策略A与策略B的关键指标，生成“更优者”的标签与差异提示。
 *
 * 返回值：
 * - JSX.Element：策略对比看板
 */
export const AddReduceStrategyComparison: React.FC = () => {
  const [scenarioVolatility, setScenarioVolatility] = useState<number>(20); // 场景波动强度（0-100）

  /**
   * 示例：两种策略的指标（实际项目可由输入参数或外部数据驱动）
   */
  const metricsA = useMemo(() => ({ avgCost: 18.6, peakPositionRatio: 45, drawdown: Math.round(scenarioVolatility * 0.6) }), [scenarioVolatility]);
  const metricsB = useMemo(() => ({ avgCost: 19.2, peakPositionRatio: 35, drawdown: Math.round(scenarioVolatility * 0.4) }), [scenarioVolatility]);

  const scoreA = useMemo(() => compositeScore(metricsA.avgCost, metricsA.peakPositionRatio, metricsA.drawdown), [metricsA]);
  const scoreB = useMemo(() => compositeScore(metricsB.avgCost, metricsB.peakPositionRatio, metricsB.drawdown), [metricsB]);

  const better = scoreA === scoreB ? '平衡' : (scoreA > scoreB ? '策略A更优（稳健）' : '策略B更优（稳健）');

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-primary" />
            <CardTitle>加减仓策略对比看板</CardTitle>
          </div>
          <Badge variant="outline" className="text-xs">结论：{better}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="text-sm font-semibold flex items-center gap-2"><LineChart className="w-4 h-4 text-primary" />场景波动强度</div>
          <Slider value={[scenarioVolatility]} onValueChange={(v) => setScenarioVolatility(Math.max(0, Math.min(100, v[0] ?? 0)))} min={0} max={100} step={1} />
        </div>

        <Separator />

        {/* 指标对比 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 策略A */}
          <div className="space-y-4 p-4 rounded border bg-emerald-600/10 border-emerald-400/30">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">策略A（更强保护）</span>
              <Badge variant="secondary" className="text-xs">稳健分：{scoreA}</Badge>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded border bg-muted/20">平均成本：{metricsA.avgCost}</div>
              <div className="p-2 rounded border bg-muted/20">峰值仓位：{metricsA.peakPositionRatio}%</div>
              <div className="p-2 rounded border bg-muted/20">最大回撤：{metricsA.drawdown}%</div>
            </div>
          </div>

          {/* 策略B */}
          <div className="space-y-4 p-4 rounded border bg-cyan-600/10 border-cyan-400/30">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">策略B（更强效率）</span>
              <Badge variant="secondary" className="text-xs">稳健分：{scoreB}</Badge>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded border bg-muted/20">平均成本：{metricsB.avgCost}</div>
              <div className="p-2 rounded border bg-muted/20">峰值仓位：{metricsB.peakPositionRatio}%</div>
              <div className="p-2 rounded border bg-muted/20">最大回撤：{metricsB.drawdown}%</div>
            </div>
          </div>
        </div>

        {/* 提示 */}
        <div className="text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4" />
            提示：在同一价格路径下，峰值仓位与最大回撤的控制通常更能提升长期体验与稳定度；平均成本不是唯一目标。
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AddReduceStrategyComparison;

