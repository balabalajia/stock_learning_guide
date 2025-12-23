import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Calculator, LineChart } from 'lucide-react';

/**
 * OpportunityCostCalculator
 * 
 * 功能：
 * - 量化估算“持有现金的机会成本”，提升直觉：机会成本 = 现金金额 × 市场收益率
 * - 支持场景切换（低/中/高），用于快速对比不同市场情境下的损失规模
 * 
 * 输入参数：无（内部维护状态）
 * 返回值：JSX.Element（机会成本估算器卡片）
 */
export const OpportunityCostCalculator: React.FC = () => {
  const [cash, setCash] = useState<number>(200000);
  const [returnRate, setReturnRate] = useState<number>(10);
  const [scenario, setScenario] = useState<'low' | 'mid' | 'high'>('mid');

  /**
   * 计算机会成本金额
   * @returns 金额（元）
   */
  const cost = useMemo(() => Math.round(cash * (returnRate / 100)), [cash, returnRate]);

  /**
   * 场景预设收益率
   */
  const presetRate = useMemo(() => (scenario === 'low' ? 5 : scenario === 'mid' ? 10 : 20), [scenario]);

  /**
   * 快速应用场景预设
   */
  const applyPreset = (rate: number): void => {
    setReturnRate(rate);
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-primary" />
            <CardTitle>机会成本估算器</CardTitle>
          </div>
          <Badge variant="outline" className="text-xs">场景：{scenario === 'low' ? '低' : scenario === 'mid' ? '中' : '高'}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 输入区 */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between"><span className="text-sm">现金金额（元）</span><Badge variant="outline" className="text-xs">{cash.toLocaleString()}</Badge></div>
              <Slider value={[cash]} onValueChange={(v) => setCash(Math.max(0, v[0] ?? 0))} min={0} max={2000000} step={20000} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between"><span className="text-sm">市场收益率（%）</span><Badge variant="outline" className="text-xs">{returnRate}%</Badge></div>
              <Slider value={[returnRate]} onValueChange={(v) => setReturnRate(Math.max(0, Math.min(100, v[0] ?? 0)))} min={0} max={50} step={1} />
            </div>
            <div className="flex items-center gap-2">
              {(['low', 'mid', 'high'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => { setScenario(s); applyPreset(presetRate); }}
                  className={`px-3 py-1.5 rounded-md border text-sm transition-colors ${scenario === s ? 'bg-primary/10 border-primary text-primary' : 'bg-transparent hover:bg-muted border-border text-foreground'}`}
                >
                  {s === 'low' ? '低情景(5%)' : s === 'mid' ? '中情景(10%)' : '高情景(20%)'}
                </button>
              ))}
            </div>
          </div>

          {/* 结果与解释 */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-medium"><LineChart className="w-4 h-4 text-primary" />结果</div>
            <div className="rounded-md border p-3">
              <div className="text-sm">机会成本 ≈ <span className="font-semibold">{cost.toLocaleString()}</span> 元</div>
              <div className="text-xs text-muted-foreground mt-1">计算公式：现金金额 × 市场收益率</div>
            </div>
            <Separator />
            <div className="text-sm space-y-1">
              <div className="font-medium">解释</div>
              <p className="text-muted-foreground">机会成本并非绝对负面，它与“风险缓冲/灵活性”形成权衡。请结合环境判断和个人流动性需求进行综合决策。</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default OpportunityCostCalculator;
