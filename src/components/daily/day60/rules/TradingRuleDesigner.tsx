import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Settings, CheckSquare, Ban, ListChecks } from 'lucide-react';

/**
 * 交易规则设计器（TradingRuleDesigner）
 *
 * 功能说明：
 * - 以“基础/信号/确认/否决”四层结构，引导用户配置买入与卖出规则
 * - 集成仓位与现金管理关键参数，实时生成概要摘要与提示徽章
 * - 使用滑块、输入框和按钮，提供直观的交互体验
 *
 * @returns JSX.Element 规则设计交互卡片
 */
export const TradingRuleDesigner: React.FC = () => {
  const [industryScore, setIndustryScore] = useState<number>(70);
  const [roeYears, setRoeYears] = useState<number>(2);
  const [maConfirm, setMaConfirm] = useState<boolean>(true);
  const [volBreakout, setVolBreakout] = useState<boolean>(true);
  const [denyEvent, setDenyEvent] = useState<boolean>(true);

  const [targetTakeProfit, setTargetTakeProfit] = useState<number>(20);
  const [trailStopPct, setTrailStopPct] = useState<number>(10);
  const [maxPositionPerStock, setMaxPositionPerStock] = useState<number>(15);
  const [cashReserve, setCashReserve] = useState<number>(25);

  /**
   * 生成摘要徽章与规则概览
   */
  const summary = useMemo(() => {
    const badges: string[] = [];
    if (industryScore >= 70) badges.push('行业评分≥70');
    if (roeYears >= 2) badges.push(`ROE连续≥${roeYears}年`);
    if (maConfirm) badges.push('均线确认');
    if (volBreakout) badges.push('放量突破');
    if (denyEvent) badges.push('一票否决开启');
    badges.push(`止盈${targetTakeProfit}%`);
    badges.push(`回撤止盈${trailStopPct}%`);
    badges.push(`单票≤${maxPositionPerStock}%`);
    badges.push(`现金储备${cashReserve}%`);
    return badges;
  }, [industryScore, roeYears, maConfirm, volBreakout, denyEvent, targetTakeProfit, trailStopPct, maxPositionPerStock, cashReserve]);

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          交易规则设计器
          <Badge variant="outline" className="ml-2">结构化配置</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">基础/信号/确认/否决四层结构 + 仓位与现金管理参数，一键生成概要</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 买入规则 */}
        <div className="p-4 border rounded-lg space-y-4">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-primary" />
            <span className="font-medium">买入规则（四层）</span>
          </div>

          {/* 基础层 */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm">行业评分阈值</span>
              <span className="font-mono text-sm">{industryScore}</span>
            </div>
            <Slider value={[industryScore]} min={0} max={100} step={1} onValueChange={(v) => setIndustryScore(v[0] ?? 70)} />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted-foreground">ROE连续年数（≥）</label>
              <Input type="number" value={roeYears} onChange={(e) => setRoeYears(Number(e.target.value) || 0)} />
            </div>
            <div className="flex items-center gap-2">
              <input id="deny" type="checkbox" checked={denyEvent} onChange={(e) => setDenyEvent(e.target.checked)} />
              <label htmlFor="deny" className="text-sm">否决层（一票否决：重大负面/异常）</label>
            </div>
          </div>

          {/* 信号层与确认层 */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <input id="ma" type="checkbox" checked={maConfirm} onChange={(e) => setMaConfirm(e.target.checked)} />
              <label htmlFor="ma" className="text-sm">均线金叉确认（5/20日）</label>
            </div>
            <div className="flex items-center gap-2">
              <input id="vol" type="checkbox" checked={volBreakout} onChange={(e) => setVolBreakout(e.target.checked)} />
              <label htmlFor="vol" className="text-sm">放量突破箱体上沿</label>
            </div>
          </div>
        </div>

        {/* 卖出/仓位/现金 */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">卖出与止盈/止损</span>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm">目标止盈（%）</span>
                <span className="font-mono text-sm">{targetTakeProfit}</span>
              </div>
              <Slider value={[targetTakeProfit]} min={5} max={60} step={1} onValueChange={(v) => setTargetTakeProfit(v[0] ?? 20)} />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm">移动止盈回撤（%）</span>
                <span className="font-mono text-sm">{trailStopPct}</span>
              </div>
              <Slider value={[trailStopPct]} min={5} max={25} step={1} onValueChange={(v) => setTrailStopPct(v[0] ?? 10)} />
            </div>
          </div>

          <div className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center gap-2">
              <Ban className="w-4 h-4 text-destructive" />
              <span className="font-medium">仓位与现金管理</span>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">单票最大仓位（%）</label>
              <Input type="number" value={maxPositionPerStock} onChange={(e) => setMaxPositionPerStock(Number(e.target.value) || 0)} />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <span className="text-sm">现金储备目标（%）</span>
                <span className="font-mono text-sm">{cashReserve}</span>
              </div>
              <Slider value={[cashReserve]} min={10} max={50} step={1} onValueChange={(v) => setCashReserve(v[0] ?? 25)} />
            </div>
          </div>
        </div>

        <Separator />

        {/* 摘要与徽章 */}
        <div className="p-4 border rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-medium">规则摘要</span>
            <Badge variant="outline">自动生成</Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            {summary.map((s, i) => (
              <Badge key={i} variant={i % 3 === 0 ? 'default' : 'outline'}>{s}</Badge>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="secondary" onClick={() => window.alert('已应用当前规则到个人草稿（示例）')}>应用到草稿</Button>
            <Button onClick={() => window.alert('已复制规则摘要（示例）')}>复制摘要</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

