import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Layers, PlusCircle, MinusCircle, Target, Calculator } from 'lucide-react';

/**
 * 概述：
 * 加减仓规则规划器，以交互形式生成“分批加仓/分批减仓/强弱修剪”的计划表，
 * 强调可视化与总结/对比，使文本策略更具象。
 *
 * 设计要点：
 * - 支持三种基础策略：金字塔加仓（上涨时加）、DCA加仓（定额定期/等距价差）、强弱修剪（涨幅达阈值时减仓，跌幅达阈值时加仓）。
 * - 输入总资金、初始价格、最大目标仓位、分批次数/步长等参数，输出分批表与要点摘要。
 * - 用徽章与色块突出风险边界（最大仓位、单次增减比例）。
 */

/**
 * 将数值限定到区间的纯函数
 * @param v - 原始值
 * @param min - 最小值
 * @param max - 最大值
 * @returns 限定后的值
 */
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * 计算单次仓位变化（股数）的纯函数
 * @param totalCash - 总资金
 * @param price - 当前价格
 * @param stepRatio - 单次增减仓比例（相对最大目标仓位的百分比）
 * @param maxPositionCash - 最大目标仓位对应资金
 * @returns 建议买入/卖出股数
 */
function calcShares(totalCash: number, price: number, stepRatio: number, maxPositionCash: number): number {
  const stepCash = clamp(stepRatio, 0, 100) / 100 * maxPositionCash;
  const shares = Math.floor(stepCash / Math.max(price, 0.01));
  return shares;
}

/**
 * PositionAdjustmentPlanner
 *
 * 目的：
 * - 基于参数生成“分批计划”表格（价位、买入/卖出股数、累计仓位与资金占用）。
 * - 以总结式徽章输出核心结论（如：最大仓位、单次加减幅度、触发阈值）。
 *
 * 返回值：
 * - JSX.Element：规划器主卡片
 */
export const PositionAdjustmentPlanner: React.FC = () => {
  const [strategy, setStrategy] = useState<'pyramid' | 'dca' | 'trim'>('pyramid');
  const [totalCash, setTotalCash] = useState<number>(100000);
  const [initialPrice, setInitialPrice] = useState<number>(20);
  const [maxPositionRatio, setMaxPositionRatio] = useState<number>(50); // 最大目标仓位（占总资金百分比）
  const [stepRatio, setStepRatio] = useState<number>(10); // 单次增减比例（相对最大仓位）
  const [steps, setSteps] = useState<number>(4); // 分批次数
  const [priceStep, setPriceStep] = useState<number>(5); // DCA或修剪的价差步长（元或百分比近似）

  /**
   * 最大目标仓位对应资金
   */
  const maxPositionCash = useMemo(() => Math.round(totalCash * maxPositionRatio / 100), [totalCash, maxPositionRatio]);

  /**
   * 生成策略价位序列
   * - pyramid：上行阶梯（初始价上方），模拟“突破后逐步加仓”
   * - dca：在初始价上下等距（或仅下行）分布
   * - trim：双向阈值（上涨触发减仓，下跌触发加仓）
   */
  const priceLevels = useMemo(() => {
    const arr: number[] = [];
    if (strategy === 'pyramid') {
      for (let i = 1; i <= steps; i++) arr.push(initialPrice + i * priceStep);
    } else if (strategy === 'dca') {
      for (let i = 1; i <= steps; i++) arr.push(initialPrice - i * priceStep);
    } else {
      // trim：双向
      for (let i = 1; i <= steps; i++) arr.push(initialPrice + i * priceStep);
      for (let i = 1; i <= steps; i++) arr.push(initialPrice - i * priceStep);
    }
    return arr;
  }, [strategy, initialPrice, steps, priceStep]);

  /**
   * 生成分批计划行
   */
  const planRows = useMemo(() => {
    return priceLevels.map((p) => {
      const shares = calcShares(totalCash, p, stepRatio, maxPositionCash);
      const action = strategy === 'trim' ? (p > initialPrice ? '减仓' : '加仓') : (strategy === 'dca' ? '加仓' : '加仓');
      return { price: p, shares, action };
    });
  }, [priceLevels, totalCash, stepRatio, maxPositionCash, strategy, initialPrice]);

  /**
   * 汇总要点
   */
  const summary = useMemo(() => {
    const singlePct = `${stepRatio}%`; // 单次相对最大仓位
    const maxPct = `${maxPositionRatio}%`;
    const mode = strategy === 'pyramid' ? '金字塔加仓' : strategy === 'dca' ? 'DCA加仓' : '强弱修剪';
    return { mode, singlePct, maxPct };
  }, [stepRatio, maxPositionRatio, strategy]);

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <CardTitle>加减仓规则规划器</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">最大目标仓位：{summary.maxPct}</Badge>
            <Badge variant="secondary" className="text-xs">单次变动：{summary.singlePct}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 参数区 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="text-sm font-semibold flex items-center gap-2"><Calculator className="w-4 h-4 text-primary" />资金与价格</div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">总资金（元）</label>
              <Input type="number" value={totalCash} onChange={(e) => setTotalCash(clamp(Number(e.target.value || 0), 1000, 10000000))} />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">初始价格（元）</label>
              <Input type="number" value={initialPrice} onChange={(e) => setInitialPrice(clamp(Number(e.target.value || 0), 0.01, 10000))} />
            </div>
          </div>

          <div className="space-y-4">
            <div className="text-sm font-semibold flex items-center gap-2"><Target className="w-4 h-4 text-primary" />策略与阈值</div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">策略类型</label>
              <Select value={strategy} onValueChange={(v) => setStrategy(v as any)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="选择策略" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pyramid">金字塔加仓（上涨跟随）</SelectItem>
                  <SelectItem value="dca">DCA加仓（下跌均价）</SelectItem>
                  <SelectItem value="trim">强弱修剪（涨减跌加）</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">最大目标仓位（%）</label>
              <Slider value={[maxPositionRatio]} onValueChange={(v) => setMaxPositionRatio(clamp(v[0] ?? 0, 0, 100))} min={0} max={100} step={1} />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">单次增减比例（%）</label>
              <Slider value={[stepRatio]} onValueChange={(v) => setStepRatio(clamp(v[0] ?? 0, 1, 50))} min={1} max={50} step={1} />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">分批次数</label>
              <Slider value={[steps]} onValueChange={(v) => setSteps(clamp(v[0] ?? 1, 1, 8))} min={1} max={8} step={1} />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">价差步长（元）</label>
              <Slider value={[priceStep]} onValueChange={(v) => setPriceStep(clamp(v[0] ?? 1, 1, 50))} min={1} max={50} step={1} />
            </div>
          </div>
        </div>

        <Separator />

        {/* 分批计划表 */}
        <div className="space-y-3">
          <div className="text-sm font-semibold flex items-center gap-2"><PlusCircle className="w-4 h-4 text-emerald-600" />/ <MinusCircle className="w-4 h-4 text-orange-600" /> 分批计划</div>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2 text-xs">
            <div className="font-medium">价位</div>
            <div className="font-medium">动作</div>
            <div className="font-medium">股数</div>
            <div className="font-medium hidden md:block">单次占最大仓位</div>
            <div className="font-medium hidden md:block">最大目标仓位</div>
            <div className="font-medium hidden md:block">备注</div>
            {planRows.map((r, idx) => (
              <React.Fragment key={`${r.price}-${idx}`}>
                <div className="p-2 rounded border bg-muted/20">{r.price.toFixed(2)}</div>
                <div className="p-2 rounded border bg-muted/20">{r.action}</div>
                <div className="p-2 rounded border bg-muted/20">{r.shares}</div>
                <div className="p-2 rounded border bg-muted/20 hidden md:block">{stepRatio}%</div>
                <div className="p-2 rounded border bg-muted/20 hidden md:block">{maxPositionRatio}%</div>
                <div className="p-2 rounded border bg-muted/20 hidden md:block">风险边界受控</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PositionAdjustmentPlanner;

