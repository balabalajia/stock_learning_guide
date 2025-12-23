import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calculator, Layers } from 'lucide-react';

/**
 * 分批建仓规划器组件
 * 
 * 用于根据不同建仓策略（金字塔、倒金字塔、等额）生成分批计划，
 * 支持总资金、批次数量与价格输入，实时计算每批资金分配、股数与平均成本。
 * 
 * 参数与状态：组件内部维护策略类型、总资金、批次数量以及每批价格列表；
 * 返回值：渲染一个交互式卡片，展示输入区域、分配结果表格与汇总数据。
 */
export const StagedPositionPlanner: React.FC = () => {
  const [strategy, setStrategy] = useState<'pyramid' | 'inverted' | 'equal'>('equal');
  const [totalBudget, setTotalBudget] = useState<string>('100000');
  const [batchCount, setBatchCount] = useState<string>('3');
  const [prices, setPrices] = useState<string[]>(['20', '22', '25']);

  /**
   * 生成权重向量
   * 
   * - 等额：各批次权重一致
   * - 金字塔：逐批递减，例如 3批 → [0.4, 0.35, 0.25]
   * - 倒金字塔：逐批递增，例如 3批 → [0.2, 0.3, 0.5]
   * 
   * @param n 批次数量
   * @param s 策略类型
   * @returns 权重数组，和为1
   */
  const buildWeights = (n: number, s: 'pyramid' | 'inverted' | 'equal'): number[] => {
    if (n <= 0) return [];
    if (s === 'equal') return Array(n).fill(1 / n);
    const base = Array.from({ length: n }, (_, i) => (s === 'pyramid' ? n - i : i + 1));
    const sum = base.reduce((acc, v) => acc + v, 0);
    return base.map((v) => v / sum);
  };

  /**
   * 计算分配结果
   * 
   * 将总资金按权重切分为各批次金额，按输入价格计算股数、累计仓位与平均成本。
   * 
   * @returns 结果对象，含每批次明细与汇总数据
   */
  const result = useMemo(() => {
    const n = Math.max(1, Math.min(6, Math.floor(Number(batchCount)) || 1));
    const budget = Number(totalBudget);
    const validPrices = prices.slice(0, n).map((p) => Number(p));
    if (!isFinite(budget) || budget <= 0 || validPrices.some((p) => !isFinite(p) || p <= 0)) {
      return null;
    }
    const weights = buildWeights(n, strategy);
    const rows = [] as { batch: number; weight: number; amount: number; price: number; shares: number; cumShares: number; cumAmount: number; avgCost: number }[];
    let cumShares = 0;
    let cumAmount = 0;
    for (let i = 0; i < n; i++) {
      const amount = Math.round(budget * weights[i]);
      const price = validPrices[i];
      const shares = Math.floor(amount / price);
      cumShares += shares;
      cumAmount += shares * price;
      const avgCost = cumShares > 0 ? Math.round((cumAmount / cumShares) * 100) / 100 : 0;
      rows.push({ batch: i + 1, weight: weights[i], amount, price, shares, cumShares, cumAmount, avgCost });
    }
    const finalAvgCost = rows.length > 0 ? rows[rows.length - 1].avgCost : 0;
    return { rows, finalAvgCost, n, budget };
  }, [strategy, totalBudget, batchCount, prices]);

  /**
   * 更新批次数量与价格列表长度
   * 
   * @param nextBatchCount 新批次数量字符串
   */
  const handleBatchCountChange = (nextBatchCount: string) => {
    setBatchCount(nextBatchCount);
    const n = Math.max(1, Math.min(6, Math.floor(Number(nextBatchCount)) || 1));
    const next = [...prices];
    if (next.length < n) {
      while (next.length < n) next.push('');
    } else if (next.length > n) {
      next.length = n;
    }
    setPrices(next);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="h-5 w-5" /> 分批建仓规划器
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>建仓策略</Label>
            <Select value={strategy} onValueChange={(v) => setStrategy(v as any)}>
              <SelectTrigger>
                <SelectValue placeholder="选择策略" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pyramid">金字塔（递减加仓）</SelectItem>
                <SelectItem value="inverted">倒金字塔（递增加仓）</SelectItem>
                <SelectItem value="equal">等额（均匀分配）</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>总资金（元）</Label>
            <Input value={totalBudget} onChange={(e) => setTotalBudget(e.target.value)} placeholder="如：100000" />
          </div>
          <div className="space-y-2">
            <Label>批次数量（1-6）</Label>
            <Input value={batchCount} onChange={(e) => handleBatchCountChange(e.target.value)} placeholder="如：3" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {prices.map((p, idx) => (
            <div key={idx} className="space-y-2">
              <Label>第{idx + 1}批价格（元）</Label>
              <Input value={p} onChange={(e) => {
                const next = [...prices];
                next[idx] = e.target.value;
                setPrices(next);
              }} placeholder="如：20" />
            </div>
          ))}
        </div>

        <Separator />

        <div className="p-4 rounded-lg border bg-muted/30 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium mb-1">平均成本（元/股）</div>
              <div className="text-sm text-muted-foreground">依据各批次金额与价格动态计算</div>
            </div>
            <Badge variant={result ? 'default' : 'secondary'}>
              {result?.finalAvgCost ?? '参数不合法'}
            </Badge>
          </div>

          {result && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>批次</TableHead>
                  <TableHead>权重</TableHead>
                  <TableHead>资金（元）</TableHead>
                  <TableHead>价格（元）</TableHead>
                  <TableHead>股数（股）</TableHead>
                  <TableHead>累计股数</TableHead>
                  <TableHead>累计金额（元）</TableHead>
                  <TableHead>阶段均价（元）</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.rows.map((r) => (
                  <TableRow key={r.batch}>
                    <TableCell>{r.batch}</TableCell>
                    <TableCell>{(r.weight * 100).toFixed(1)}%</TableCell>
                    <TableCell>{r.amount}</TableCell>
                    <TableCell>{r.price}</TableCell>
                    <TableCell>{r.shares}</TableCell>
                    <TableCell>{r.cumShares}</TableCell>
                    <TableCell>{r.cumAmount}</TableCell>
                    <TableCell>{r.avgCost}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>

        <div className="text-xs text-muted-foreground flex items-center gap-2">
          <Calculator className="h-4 w-4" />
          建议：倒金字塔适合左侧布局、等额适合震荡定投、金字塔适合右侧确认。
        </div>
      </CardContent>
    </Card>
  );
};

export default StagedPositionPlanner;

