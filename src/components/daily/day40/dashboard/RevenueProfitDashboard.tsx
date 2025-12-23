/**
 * 营收与利润结构仪表盘组件
 *
 * 组件目标：
 * - 用可视化的方式呈现营收→毛利→营业利润→净利润的层级关系
 * - 支持输入本期/上期营收与利润，实时计算同比/环比增长率
 * - 提供毛利率、净利率、费用率（销售/管理/研发/财务）的快照视图
 *
 * 教学效果：
 * - 将文档中抽象的概念转化为直观的层级和比例，让学习者快速建立“利润从何而来”的心智模型
 */
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, Calculator, TrendingUp, Percent, Layers } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * 将数字安全转换为浮点数
 * @param v 输入字符串
 * @returns number 有效数字或0
 */
function toNumber(v: string): number {
  const n = parseFloat(v);
  return isNaN(n) ? 0 : n;
}

/**
 * 计算增长率（百分比数值）
 * @param current 本期数值
 * @param prev 上期数值
 * @returns number 百分比（如 12.5 表示 12.5%）
 */
function growthRate(current: number, prev: number): number {
  if (prev === 0) return 0;
  return ((current - prev) / prev) * 100;
}

/**
 * 计算安全百分比（0-100）
 * @param ratio 0-1 的比例
 */
function pct(ratio: number): number {
  if (!isFinite(ratio)) return 0;
  return Math.max(0, Math.min(100, ratio * 100));
}

/**
 * RevenueProfitDashboard 主组件
 * 展示层级关系与快照指标，并支持同比/环比计算
 */
export const RevenueProfitDashboard: React.FC = () => {
  const [revenueCurrent, setRevenueCurrent] = useState<string>('110'); // 本期营收（亿元示例）
  const [revenuePrev, setRevenuePrev] = useState<string>('95'); // 上期营收
  const [grossCost, setGrossCost] = useState<string>('60'); // 营业成本（亿元）
  const [sellingExp, setSellingExp] = useState<string>('12'); // 销售费用
  const [adminExp, setAdminExp] = useState<string>('8'); // 管理费用
  const [rdExp, setRdExp] = useState<string>('6'); // 研发费用
  const [finExp, setFinExp] = useState<string>('2'); // 财务费用
  const [tax, setTax] = useState<string>('5'); // 所得税

  // 计算链路：营收 -> 毛利润 -> 营业利润 -> 净利润
  const numbers = useMemo(() => {
    const rev = toNumber(revenueCurrent);
    const cost = toNumber(grossCost);
    const sell = toNumber(sellingExp);
    const admin = toNumber(adminExp);
    const rd = toNumber(rdExp);
    const fin = toNumber(finExp);
    const taxNum = toNumber(tax);

    const grossProfit = Math.max(0, rev - cost);
    const operatingProfit = Math.max(0, grossProfit - sell - admin - rd - fin);
    const netProfit = Math.max(0, operatingProfit - taxNum);

    const grossMargin = rev > 0 ? (grossProfit / rev) : 0;
    const netMargin = rev > 0 ? (netProfit / rev) : 0;

    const revenueYoY = growthRate(rev, toNumber(revenuePrev));

    return {
      rev,
      grossProfit,
      operatingProfit,
      netProfit,
      grossMargin,
      netMargin,
      revenueYoY,
      fees: {
        sell,
        admin,
        rd,
        fin,
      }
    };
  }, [revenueCurrent, revenuePrev, grossCost, sellingExp, adminExp, rdExp, finExp, tax]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LayoutDashboard className="h-5 w-5" />
          营收与利润结构仪表盘
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 输入区 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>本期营收（亿元）</Label>
            <Input value={revenueCurrent} onChange={(e) => setRevenueCurrent(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>上期营收（亿元）</Label>
            <Input value={revenuePrev} onChange={(e) => setRevenuePrev(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>营业成本（亿元）</Label>
            <Input value={grossCost} onChange={(e) => setGrossCost(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>销售费用（亿元）</Label>
            <Input value={sellingExp} onChange={(e) => setSellingExp(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>管理费用（亿元）</Label>
            <Input value={adminExp} onChange={(e) => setAdminExp(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>研发费用（亿元）</Label>
            <Input value={rdExp} onChange={(e) => setRdExp(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>财务费用（亿元）</Label>
            <Input value={finExp} onChange={(e) => setFinExp(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>所得税（亿元）</Label>
            <Input value={tax} onChange={(e) => setTax(e.target.value)} />
          </div>
        </div>

        {/* 层级关系与快照 */}
        <Tabs defaultValue="structure" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="structure" className="flex items-center gap-2">
              <Layers className="h-4 w-4" /> 层级关系
            </TabsTrigger>
            <TabsTrigger value="margins" className="flex items-center gap-2">
              <Percent className="h-4 w-4" /> 利润率快照
            </TabsTrigger>
            <TabsTrigger value="growth" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" /> 增长率
            </TabsTrigger>
          </TabsList>

          {/* 层级关系 */}
          <TabsContent value="structure" className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">营业收入</span>
                <Badge variant="secondary">{numbers.rev.toFixed(1)} 亿元</Badge>
              </div>
              <Progress value={100} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">毛利润 = 营业收入 - 营业成本</span>
                <Badge>{numbers.grossProfit.toFixed(1)} 亿元</Badge>
              </div>
              <Progress value={pct(numbers.grossProfit / (numbers.rev || 1))} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">营业利润 = 毛利润 - 期间费用（销/管/研/财）</span>
                <Badge>{numbers.operatingProfit.toFixed(1)} 亿元</Badge>
              </div>
              <Progress value={pct(numbers.operatingProfit / (numbers.rev || 1))} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">净利润 = 利润总额 - 所得税</span>
                <Badge>{numbers.netProfit.toFixed(1)} 亿元</Badge>
              </div>
              <Progress value={pct(numbers.netProfit / (numbers.rev || 1))} className="h-2" />
            </div>
          </TabsContent>

          {/* 利润率快照 */}
          <TabsContent value="margins" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <Percent className="h-4 w-4" /> 毛利率
                </div>
                <div className="text-2xl font-bold">{(numbers.grossMargin * 100).toFixed(1)}%</div>
                <div className="text-xs text-muted-foreground mt-1">高毛利行业参考：软件/医药/奢侈品（&gt;50%）</div>
              </div>
              <div className="p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <Percent className="h-4 w-4" /> 净利率
                </div>
                <div className="text-2xl font-bold">{(numbers.netMargin * 100).toFixed(1)}%</div>
                <div className="text-xs text-muted-foreground mt-1">高净利率参考：白酒/软件/医药（&gt;15%）</div>
              </div>
              <div className="p-4 rounded-lg border space-y-2">
                <div className="flex items-center gap-2">
                  <Calculator className="h-4 w-4" /> 费用率快照
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex justify-between"><span>销售费率</span><span>{((numbers.fees.sell / (numbers.rev || 1)) * 100).toFixed(1)}%</span></div>
                  <div className="flex justify-between"><span>管理费率</span><span>{((numbers.fees.admin / (numbers.rev || 1)) * 100).toFixed(1)}%</span></div>
                  <div className="flex justify-between"><span>研发费率</span><span>{((numbers.fees.rd / (numbers.rev || 1)) * 100).toFixed(1)}%</span></div>
                  <div className="flex justify-between"><span>财务费率</span><span>{((numbers.fees.fin / (numbers.rev || 1)) * 100).toFixed(1)}%</span></div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* 增长率视图 */}
          <TabsContent value="growth" className="space-y-4">
            <div className="p-4 rounded-lg border">
              <div className="flex items-center gap-2 mb-2"><TrendingUp className="h-4 w-4" /> 同比增长率</div>
              <div className={cn('text-2xl font-bold', numbers.revenueYoY >= 10 ? 'text-green-600' : numbers.revenueYoY >= 0 ? 'text-yellow-600' : 'text-red-600')}>
                {numbers.revenueYoY.toFixed(1)}%
              </div>
              <div className="text-xs text-muted-foreground mt-1">参考分档：高增长（&gt;20%）/ 中等（10-20%）/ 低增长（5-10%）/ 负增长（&lt;0%）</div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};