import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Play, Activity, DollarSign } from 'lucide-react';

/**
 * 概述：
 * 简易的价格路径模拟器，应用加减仓规则以可视化展示“仓位、成本与盈亏”的动态变化。
 * 强调“生动形象”的总结与过程观察。
 */

/**
 * 生成示例价格路径（纯函数）
 * @param start - 起始价格
 * @param steps - 步数
 * @param vol - 波动强度（0-100）
 */
function genPath(start: number, steps: number, vol: number): number[] {
  const arr = [start];
  const v = Math.max(0, Math.min(100, vol));
  for (let i = 1; i <= steps; i++) {
    const drift = (Math.random() - 0.5) * (v / 20); // 简易噪声
    const next = Math.max(0.01, arr[i - 1] * (1 + drift / 100));
    arr.push(Number(next.toFixed(2)));
  }
  return arr;
}

/**
 * 应用规则计算仓位与成本（纯函数，示例逻辑）
 * @param path - 价格路径
 * @param cash - 总资金
 * @param maxRatio - 最大仓位占比
 * @param stepRatio - 单次增减比例（相对最大仓位）
 */
function applyRules(path: number[], cash: number, maxRatio: number, stepRatio: number) {
  const maxCash = cash * maxRatio / 100;
  let positionCash = 0; // 当前持仓资金
  let shares = 0; // 股数

  const events: { price: number; action: string; shares: number; position: number }[] = [];

  path.forEach((price, idx) => {
    const stepCash = maxCash * stepRatio / 100;
    if (idx % 3 === 0) {
      // 示例：每3步加/减一次，根据价格相对起点的涨跌方向
      if (price < path[0] && positionCash + stepCash <= maxCash) {
        const addShares = Math.floor(stepCash / price);
        shares += addShares;
        positionCash += addShares * price;
        events.push({ price, action: '加仓', shares: addShares, position: shares });
      } else if (price > path[0] && shares > 0) {
        const sellShares = Math.floor(stepCash / price);
        const realSell = Math.min(sellShares, shares);
        shares -= realSell;
        positionCash -= realSell * price;
        events.push({ price, action: '减仓', shares: realSell, position: shares });
      }
    }
  });

  const avgCost = shares > 0 ? Number((positionCash / shares).toFixed(2)) : 0;
  const lastPrice = path[path.length - 1];
  const pnl = Number(((lastPrice - (avgCost || lastPrice)) * shares).toFixed(2));

  return { shares, positionCash: Number(positionCash.toFixed(2)), avgCost, lastPrice, pnl, events };
}

/**
 * AdjustmentSimulationPlayground
 *
 * 目的：
 * - 生成价格路径并应用示例加减仓规则，展示仓位与盈亏动态。
 *
 * 返回值：
 * - JSX.Element：模拟器卡片
 */
export const AdjustmentSimulationPlayground: React.FC = () => {
  const [totalCash, setTotalCash] = useState<number>(100000);
  const [startPrice, setStartPrice] = useState<number>(20);
  const [maxRatio, setMaxRatio] = useState<number>(50);
  const [stepRatio, setStepRatio] = useState<number>(10);
  const [volatility, setVolatility] = useState<number>(30);
  const [steps, setSteps] = useState<number>(20);

  const path = useMemo(() => genPath(startPrice, steps, volatility), [startPrice, steps, volatility]);
  const result = useMemo(() => applyRules(path, totalCash, maxRatio, stepRatio), [path, totalCash, maxRatio, stepRatio]);

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Play className="w-5 h-5 text-primary" />
            <CardTitle>价格路径与加减仓模拟器</CardTitle>
          </div>
          <Badge variant="outline" className="text-xs">股数：{result.shares} · 平均成本：{result.avgCost} · 末价：{result.lastPrice}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 参数区 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="text-sm font-semibold flex items-center gap-2"><Activity className="w-4 h-4 text-primary" />路径与波动</div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">起始价格（元）</label>
              <Slider value={[startPrice]} onValueChange={(v) => setStartPrice(Math.max(1, v[0] ?? 1))} min={1} max={200} step={1} />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">步数</label>
              <Slider value={[steps]} onValueChange={(v) => setSteps(Math.max(5, v[0] ?? 5))} min={5} max={60} step={1} />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">波动强度（0-100）</label>
              <Slider value={[volatility]} onValueChange={(v) => setVolatility(Math.max(0, Math.min(100, v[0] ?? 0)))} min={0} max={100} step={1} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-semibold flex items-center gap-2"><DollarSign className="w-4 h-4 text-primary" />资金与规则</div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">总资金（元）</label>
              <Slider value={[totalCash]} onValueChange={(v) => setTotalCash(Math.max(10000, v[0] ?? 10000))} min={10000} max={500000} step={1000} />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">最大仓位（%）</label>
              <Slider value={[maxRatio]} onValueChange={(v) => setMaxRatio(Math.max(0, Math.min(100, v[0] ?? 0)))} min={0} max={100} step={1} />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">单次增减（%）</label>
              <Slider value={[stepRatio]} onValueChange={(v) => setStepRatio(Math.max(1, Math.min(50, v[0] ?? 1)))} min={1} max={50} step={1} />
            </div>
          </div>
        </div>

        <Separator />

        {/* 价格路径渲染（简化为条形） */}
        <div className="space-y-2">
          <div className="text-xs text-muted-foreground">价格路径（简化渲染）</div>
          <div className="grid grid-cols-6 md:grid-cols-12 gap-1">
            {path.map((p, i) => (
              <div key={i} className="h-6 rounded border" style={{ backgroundColor: i % 2 === 0 ? 'rgba(99,102,241,0.15)' : 'rgba(16,185,129,0.15)' }}>
                <span className="text-[10px] px-1">{p}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 事件列表 */}
        <div className="space-y-2">
          <div className="text-xs font-medium">执行事件（每3步示例规则）：{result.events.length}次</div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
            <div className="font-medium">价位</div>
            <div className="font-medium">动作</div>
            <div className="font-medium">股数</div>
            <div className="font-medium hidden md:block">持股合计</div>
            <div className="font-medium hidden md:block">平均成本</div>
            <div className="font-medium hidden md:block">末价盈亏</div>
            {result.events.map((e, idx) => (
              <React.Fragment key={`${e.price}-${idx}`}>
                <div className="p-2 rounded border bg-muted/20">{e.price}</div>
                <div className="p-2 rounded border bg-muted/20">{e.action}</div>
                <div className="p-2 rounded border bg-muted/20">{e.shares}</div>
                <div className="p-2 rounded border bg-muted/20 hidden md:block">{e.position}</div>
                <div className="p-2 rounded border bg-muted/20 hidden md:block">{result.avgCost}</div>
                <div className="p-2 rounded border bg-muted/20 hidden md:block">{result.pnl}</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdjustmentSimulationPlayground;

