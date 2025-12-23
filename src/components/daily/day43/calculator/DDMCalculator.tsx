import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Wallet } from 'lucide-react';

/**
 * 股利贴现模型（DDM）计算器
 * 根据下一年股利(D1)、要求收益率(r)与股利增长率(g)计算内在价值
 *
 * @returns {JSX.Element} DDM估值计算器卡片
 */
export const DDMCalculator: React.FC = () => {
  const [d1, setD1] = useState<string>('2');
  const [r, setR] = useState<string>('10'); // %
  const [g, setG] = useState<string>('5'); // %

  const result = useMemo(() => {
    const d1Num = parseFloat(d1);
    const rNum = parseFloat(r) / 100;
    const gNum = parseFloat(g) / 100;
    if (!isFinite(d1Num) || !isFinite(rNum) || !isFinite(gNum) || rNum <= gNum || rNum <= 0) {
      return null;
    }
    const value = d1Num / (rNum - gNum);
    return Math.round(value * 100) / 100;
  }, [d1, r, g]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" /> 股利贴现模型（DDM）
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="d1">下一年预期股利 D1（元/股）</Label>
            <Input id="d1" value={d1} onChange={(e) => setD1(e.target.value)} placeholder="如：2" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="r">要求收益率 r（%）</Label>
            <Input id="r" value={r} onChange={(e) => setR(e.target.value)} placeholder="如：10" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="g">股利增长率 g（%）</Label>
            <Input id="g" value={g} onChange={(e) => setG(e.target.value)} placeholder="如：5" />
          </div>
        </div>

        <Separator />

        <div className="p-4 rounded-lg border bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium mb-1">内在价值（元/股）</div>
              <div className="text-sm text-muted-foreground">公式：V = D1 ÷ (r - g)</div>
            </div>
            <Badge variant={result ? 'default' : 'secondary'}>{result ?? '参数不合法'}</Badge>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          适用前提：稳定分红历史，增长率小于要求收益率；常用于成熟企业估值。
        </div>
      </CardContent>
    </Card>
  );
};