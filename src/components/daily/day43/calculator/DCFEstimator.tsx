import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator } from 'lucide-react';

/**
 * 自由现金流折现（DCF）估值估算器
 * 支持输入未来若干年自由现金流、贴现率与终值增长率，计算企业价值近似值
 *
 * @returns {JSX.Element} DCF估值计算器卡片
 */
export const DCFEstimator: React.FC = () => {
  const [fcfs, setFcfs] = useState<string>('5,5.5,6,6.3,6.6'); // 亿元
  const [discountRate, setDiscountRate] = useState<string>('10'); // %
  const [terminalGrowth, setTerminalGrowth] = useState<string>('3'); // %

  const { pvSum, terminalValuePV, totalValue } = useMemo(() => {
    const r = parseFloat(discountRate) / 100;
    const g = parseFloat(terminalGrowth) / 100;
    const list = fcfs
      .split(',')
      .map((s) => parseFloat(s.trim()))
      .filter((n) => isFinite(n) && n >= 0);
    if (!isFinite(r) || r <= 0 || r <= g || list.length === 0) {
      return { pvSum: null as number | null, terminalValuePV: null as number | null, totalValue: null as number | null };
    }
    const pv = list.reduce((acc, f, idx) => acc + f / Math.pow(1 + r, idx + 1), 0);
    const last = list[list.length - 1];
    const tv = (last * (1 + g)) / (r - g);
    const tvpv = tv / Math.pow(1 + r, list.length);
    const total = Math.round((pv + tvpv) * 100) / 100;
    return { pvSum: Math.round(pv * 100) / 100, terminalValuePV: Math.round(tvpv * 100) / 100, totalValue: total };
  }, [fcfs, discountRate, terminalGrowth]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" /> DCF估值估算器
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="fcf">未来自由现金流（亿元，逗号分隔）</Label>
            <Input id="fcf" value={fcfs} onChange={(e) => setFcfs(e.target.value)} placeholder="如：5,5.5,6,6.3,6.6" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="r">贴现率 r（%）</Label>
            <Input id="r" value={discountRate} onChange={(e) => setDiscountRate(e.target.value)} placeholder="如：10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="g">终值增长率 g（%）</Label>
            <Input id="g" value={terminalGrowth} onChange={(e) => setTerminalGrowth(e.target.value)} placeholder="如：3" />
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border bg-muted/30">
            <div className="text-sm text-muted-foreground">现金流现值合计</div>
            <div className="flex items-center justify-between">
              <div className="font-medium">亿元</div>
              <Badge variant={pvSum ? 'default' : 'secondary'}>{pvSum ?? '参数不合法'}</Badge>
            </div>
          </div>
          <div className="p-4 rounded-lg border bg-muted/30">
            <div className="text-sm text-muted-foreground">终值现值</div>
            <div className="flex items-center justify-between">
              <div className="font-medium">亿元</div>
              <Badge variant={terminalValuePV ? 'default' : 'secondary'}>{terminalValuePV ?? '参数不合法'}</Badge>
            </div>
          </div>
          <div className="p-4 rounded-lg border bg-muted/30">
            <div className="text-sm text-muted-foreground">企业价值估算</div>
            <div className="flex items-center justify-between">
              <div className="font-medium">亿元</div>
              <Badge variant={totalValue ? 'default' : 'secondary'}>{totalValue ?? '参数不合法'}</Badge>
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          说明：未考虑净负债与股本换算，企业价值仅用于方法演示；实际估值需结合净负债与股本计算每股价值。
        </div>
      </CardContent>
    </Card>
  );
};