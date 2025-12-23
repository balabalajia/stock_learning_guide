import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { BarChart3 } from 'lucide-react';

/**
 * 相对估值工具
 * 提供PE、PB与PEG三种相对估值快速估算，便于对比合理价值区间
 *
 * @returns {JSX.Element} 相对估值工具卡片
 */
export const RelativeValuationTool: React.FC = () => {
  const [eps, setEps] = useState<string>('3'); // 每股收益
  const [pe, setPe] = useState<string>('15');
  const [navps, setNavps] = useState<string>('20'); // 每股净资产
  const [pb, setPb] = useState<string>('1.5');
  const [growth, setGrowth] = useState<string>('15'); // % for PEG

  const peValue = useMemo(() => {
    const e = parseFloat(eps);
    const p = parseFloat(pe);
    if (!isFinite(e) || !isFinite(p) || e < 0 || p <= 0) return null;
    return Math.round(e * p * 100) / 100;
  }, [eps, pe]);

  const pbValue = useMemo(() => {
    const n = parseFloat(navps);
    const p = parseFloat(pb);
    if (!isFinite(n) || !isFinite(p) || n < 0 || p <= 0) return null;
    return Math.round(n * p * 100) / 100;
  }, [navps, pb]);

  const pegValue = useMemo(() => {
    const e = parseFloat(eps);
    const g = parseFloat(growth) / 100;
    if (!isFinite(e) || !isFinite(g) || e < 0 || g <= 0) return null;
    const fairPe = Math.round(g * 100) / 100 / 0.01; // 合理PE≈增长率（%）
    const fair = Math.round(e * fairPe * 100) / 100;
    return { fairPe, fair };
  }, [eps, growth]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" /> 相对估值工具（PE / PB / PEG）
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="eps">每股收益 EPS（元）</Label>
            <Input id="eps" value={eps} onChange={(e) => setEps(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pe">合理PE倍数</Label>
            <Input id="pe" value={pe} onChange={(e) => setPe(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="navps">每股净资产（元）</Label>
            <Input id="navps" value={navps} onChange={(e) => setNavps(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pb">合理PB倍数</Label>
            <Input id="pb" value={pb} onChange={(e) => setPb(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="growth">净利润增长率（%）</Label>
            <Input id="growth" value={growth} onChange={(e) => setGrowth(e.target.value)} />
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border bg-muted/30">
            <div className="text-sm text-muted-foreground">PE估值（元/股）</div>
            <div className="flex items-center justify-between">
              <div className="font-medium">EPS × PE</div>
              <Badge variant={peValue ? 'default' : 'secondary'}>{peValue ?? '参数不合法'}</Badge>
            </div>
          </div>
          <div className="p-4 rounded-lg border bg-muted/30">
            <div className="text-sm text-muted-foreground">PB估值（元/股）</div>
            <div className="flex items-center justify-between">
              <div className="font-medium">NAVPS × PB</div>
              <Badge variant={pbValue ? 'default' : 'secondary'}>{pbValue ?? '参数不合法'}</Badge>
            </div>
          </div>
          <div className="p-4 rounded-lg border bg-muted/30">
            <div className="text-sm text-muted-foreground">PEG估值（元/股）</div>
            <div className="flex items-center justify-between">
              <div className="font-medium">EPS × 合理PE（≈增长率%）</div>
              <Badge variant={pegValue ? 'default' : 'secondary'}>
                {pegValue ? `${pegValue.fair}（PE≈${Math.round(pegValue.fairPe)}）` : '参数不合法'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          提示：相对估值需选择合适可比公司并结合历史区间；PEG更适合成长性明确的企业。
        </div>
      </CardContent>
    </Card>
  );
};