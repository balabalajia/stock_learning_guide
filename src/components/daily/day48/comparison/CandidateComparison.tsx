/**
 * 文件概述（2025-11-14）
 *
 * 候选股票对比板（CandidateComparison）：
 * - 提供双列对比视图，涵盖基本面与技术面关键指标
 * - 支持简单的综合评分计算与优势高亮，帮助形成清晰选择
 * - 预置示例数据（A消费龙头、B科技成长），可在界面直接编辑
 */
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { TrendingUp, BarChart3 } from 'lucide-react';

/**
 * 单只股票的关键指标
 *
 * @property name 显示名称
 * @property roe  净资产收益率（%）
 * @property cashMatch 经营现金流/净利润（%）
 * @property pe   市盈率（倍）
 * @property growth 营收增速（%）
 * @property maHealth 均线健康度（0-100）
 */
interface StockMetrics {
  name: string;
  roe: number;
  cashMatch: number;
  pe: number;
  growth: number;
  maHealth: number;
}

/**
 * 综合评分计算（示例权重）
 *
 * @param m 指标
 * @returns 综合评分（0-100）
 */
function computeScore(m: StockMetrics): number {
  // 权重：ROE 30%、现金质量 25%、成长性 20%、技术健康度 20%、估值（反向）5%
  const roeScore = Math.min(100, (m.roe / 20) * 100); // 20%视为高分参考
  const cashScore = Math.min(100, (m.cashMatch / 100) * 100);
  const growthScore = Math.min(100, (m.growth / 30) * 100); // 30%视为高分参考
  const maScore = m.maHealth; // 已为0-100
  const peScore = Math.max(0, 100 - Math.min(100, (m.pe / 60) * 100)); // 估值越低越好
  const total = roeScore * 0.3 + cashScore * 0.25 + growthScore * 0.2 + maScore * 0.2 + peScore * 0.05;
  return Math.round(total);
}

/**
 * 输入行组件：显示指标名与双列输入框
 *
 * @param label 指标标签
 * @param left 左侧值
 * @param right 右侧值
 * @param onLeftChange 左侧变更
 * @param onRightChange 右侧变更
 */
function Row({
  label,
  left,
  right,
  onLeftChange,
  onRightChange
}: {
  label: string;
  left: number;
  right: number;
  onLeftChange: (v: number) => void;
  onRightChange: (v: number) => void;
}): JSX.Element {
  return (
    <div className="grid grid-cols-3 gap-3 items-center py-1.5">
      <div className="text-sm text-muted-foreground">{label}</div>
      <Input type="number" value={left} onChange={(e) => onLeftChange(Number(e.target.value))} />
      <Input type="number" value={right} onChange={(e) => onRightChange(Number(e.target.value))} />
    </div>
  );
}

/**
 * 候选股票对比主组件
 *
 * @returns JSX.Element 对比板
 */
export default function CandidateComparison(): JSX.Element {
  const [a, setA] = useState<StockMetrics>({
    name: '消费龙头A',
    roe: 20,
    cashMatch: 95,
    pe: 28,
    growth: 15,
    maHealth: 85
  });
  const [b, setB] = useState<StockMetrics>({
    name: '科技成长B',
    roe: 16,
    cashMatch: 82,
    pe: 45,
    growth: 35,
    maHealth: 75
  });

  const aScore = useMemo(() => computeScore(a), [a]);
  const bScore = useMemo(() => computeScore(b), [b]);
  const better = aScore === bScore ? '并列' : aScore > bScore ? a.name : b.name;

  return (
    <Card className="shadow-elegant border-border/60">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-accent" />
          <CardTitle className="text-base">候选股票对比</CardTitle>
          <Badge variant="outline" className="ml-auto text-xs">综合评分</Badge>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">
          简单权重模型：ROE/现金质量/成长/技术健康/估值（反向）
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 gap-3 items-end">
          <div />
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="font-medium">{a.name}</span>
            <Badge variant="secondary">{aScore}</Badge>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="font-medium">{b.name}</span>
            <Badge variant="secondary">{bScore}</Badge>
          </div>
        </div>

        <Separator className="my-3" />

        <div className="space-y-2">
          <Row label="ROE(%)" left={a.roe} right={b.roe} onLeftChange={(v) => setA({ ...a, roe: v })} onRightChange={(v) => setB({ ...b, roe: v })} />
          <Row label="现金匹配(%)" left={a.cashMatch} right={b.cashMatch} onLeftChange={(v) => setA({ ...a, cashMatch: v })} onRightChange={(v) => setB({ ...b, cashMatch: v })} />
          <Row label="PE(倍)" left={a.pe} right={b.pe} onLeftChange={(v) => setA({ ...a, pe: v })} onRightChange={(v) => setB({ ...b, pe: v })} />
          <Row label="营收增速(%)" left={a.growth} right={b.growth} onLeftChange={(v) => setA({ ...a, growth: v })} onRightChange={(v) => setB({ ...b, growth: v })} />
          <Row label="均线健康(0-100)" left={a.maHealth} right={b.maHealth} onLeftChange={(v) => setA({ ...a, maHealth: v })} onRightChange={(v) => setB({ ...b, maHealth: v })} />
        </div>

        <Separator className="my-3" />

        <div className="text-sm">
          <div className="font-medium">更优候选：
            <span className={`ml-2 ${better === '并列' ? 'text-foreground' : 'text-primary'}`}>{better}</span>
          </div>
          <div className="mt-1 text-muted-foreground">
            提示：估值需结合成长性判断；单项偏弱时需回看原始依据。
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

