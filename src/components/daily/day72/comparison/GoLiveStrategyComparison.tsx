/**
 * 首日实盘策略对比看板
 *
 * 目的：
 * - 对比两套首日实盘策略（如“保守开局 / 渐进开局”）在胜率、盈亏比、回撤与频率上的表现
 * - 提供权重可调的综合评分与结论标签，形成对比与总结效果
 *
 * Props：无（组件内部管理权重与策略参数）
 * 返回值：JSX.Element
 */
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { ArrowLeftRight, CheckCircle, AlertTriangle, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

type StrategyMetrics = {
  name: string;
  winRate: number; // 0-100
  rr: number; // 盈亏比
  mdd: number; // 最大回撤（%）
  freq: number; // 频率（每周）
};

/**
 * 线性加权评分
 * @param s 策略指标
 * @param w 权重
 * @returns 0-100 分
 */
function scoreStrategy(
  s: StrategyMetrics,
  w: { winRate: number; rr: number; mdd: number; freq: number }
): number {
  const normalized = {
    winRate: s.winRate,
    rr: Math.min(100, s.rr * 25),
    mdd: 100 - Math.min(100, s.mdd * 3),
    freq: Math.min(100, s.freq * 10),
  };
  const wSum = w.winRate + w.rr + w.mdd + w.freq || 1;
  const weighted =
    (normalized.winRate * w.winRate +
      normalized.rr * w.rr +
      normalized.mdd * w.mdd +
      normalized.freq * w.freq) /
    wSum;
  return Math.round(weighted);
}

function blockClass(value: number): string {
  if (value >= 85) return 'bg-emerald-600/15 border-emerald-500/40';
  if (value >= 70) return 'bg-emerald-500/10 border-emerald-400/40';
  if (value >= 55) return 'bg-yellow-500/10 border-yellow-400/40';
  if (value >= 40) return 'bg-orange-500/10 border-orange-400/40';
  return 'bg-red-500/10 border-red-400/40';
}

/**
 * GoLiveStrategyComparison 主组件
 */
export const GoLiveStrategyComparison: React.FC = () => {
  const [weights, setWeights] = useState({ winRate: 35, rr: 35, mdd: 20, freq: 10 });
  const [a, setA] = useState<StrategyMetrics>({ name: '保守开局', winRate: 55, rr: 1.7, mdd: 5, freq: 3 });
  const [b, setB] = useState<StrategyMetrics>({ name: '渐进开局', winRate: 50, rr: 2.0, mdd: 7, freq: 5 });

  const updateWeight = (key: keyof typeof weights, v: number[]) => {
    const value = Math.max(0, Math.min(100, v[0] ?? 0));
    setWeights((prev) => ({ ...prev, [key]: value }));
  };

  const updateStrategy = (
    setter: React.Dispatch<React.SetStateAction<StrategyMetrics>>,
    key: keyof StrategyMetrics,
    v: number[]
  ) => {
    const value = Math.max(0, v[0] ?? 0);
    setter((prev) => ({ ...prev, [key]: value }));
  };

  const scoreA = useMemo(() => scoreStrategy(a, weights), [a, weights]);
  const scoreB = useMemo(() => scoreStrategy(b, weights), [b, weights]);
  const better = useMemo(() => (scoreA === scoreB ? '并列' : scoreA > scoreB ? a.name : b.name), [scoreA, scoreB, a.name, b.name]);

  const suggestion = useMemo(() => {
    const topScore = Math.max(scoreA, scoreB);
    if (topScore >= 80) return { text: '优选', icon: <CheckCircle className="w-4 h-4 text-emerald-600" /> };
    if (topScore >= 65) return { text: '可关注', icon: <CheckCircle className="w-4 h-4 text-cyan-600" /> };
    return { text: '谨慎', icon: <AlertTriangle className="w-4 h-4 text-orange-600" /> };
  }, [scoreA, scoreB]);

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          首日策略对比
          <Badge variant="outline" className="ml-2 text-xs flex items-center gap-1">
            <ArrowLeftRight className="w-3 h-3" /> 对标分析
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 权重设置 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="text-sm font-semibold">权重设置</div>
            {(['winRate', 'rr', 'mdd', 'freq'] as const).map((k) => (
              <div key={k} className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm">
                    {k === 'winRate' ? '胜率' : k === 'rr' ? '盈亏比' : k === 'mdd' ? '最大回撤' : '交易频率'} 权重
                  </span>
                  <Badge variant="secondary" className="text-xs">{weights[k]}</Badge>
                </div>
                <Slider value={[weights[k]]} onValueChange={(v) => updateWeight(k, v)} min={0} max={100} step={1} />
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <div className="font-medium">结论</div>
            <p className="text-muted-foreground">综合评分更高：<span className="font-semibold">{better}</span>（A:{scoreA} / B:{scoreB}）</p>
            <div className="flex items-center gap-2 mt-2">
              {suggestion.icon}
              <span className="text-muted-foreground">建议：{suggestion.text}</span>
            </div>
          </div>
        </div>

        <Separator />

        {/* 分项对比矩阵 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { label: '胜率（%）', ak: 'winRate', bk: 'winRate' },
            { label: '盈亏比', ak: 'rr', bk: 'rr' },
            { label: '最大回撤（%）', ak: 'mdd', bk: 'mdd' },
            { label: '交易频率（每周）', ak: 'freq', bk: 'freq' },
          ].map((row) => {
            const va = a[row.ak as keyof StrategyMetrics] as number;
            const vb = b[row.bk as keyof StrategyMetrics] as number;
            const scoreVa = scoreStrategy({ ...a, [row.ak]: va } as StrategyMetrics, weights);
            const scoreVb = scoreStrategy({ ...b, [row.bk]: vb } as StrategyMetrics, weights);
            return (
              <div key={row.label} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">{row.label}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">A:{va} / B:{vb}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className={cn('rounded-md border p-2 text-xs', blockClass(scoreVa))}>
                    {a.name}（{va}）
                    <Slider value={[va]} onValueChange={(v) => updateStrategy(setA, row.ak as keyof StrategyMetrics, v)} min={0} max={100} step={1} />
                  </div>
                  <div className={cn('rounded-md border p-2 text-xs', blockClass(scoreVb))}>
                    {b.name}（{vb}）
                    <Slider value={[vb]} onValueChange={(v) => updateStrategy(setB, row.bk as keyof StrategyMetrics, v)} min={0} max={100} step={1} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

