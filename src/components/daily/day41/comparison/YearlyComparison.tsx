import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Input } from '@/components/ui/input';

type RowKey = 'revenue' | 'grossMargin' | 'expenseRatio' | 'netProfit' | 'ocf' | 'netLiability';

type DataRow = {
  key: RowKey;
  label: string;
  suffix?: string;
};

const rows: DataRow[] = [
  { key: 'revenue', label: '营业收入', suffix: '万元' },
  { key: 'grossMargin', label: '毛利率', suffix: '%' },
  { key: 'expenseRatio', label: '期间费用率', suffix: '%' },
  { key: 'netProfit', label: '净利润', suffix: '万元' },
  { key: 'ocf', label: '经营现金流净额', suffix: '万元' },
  { key: 'netLiability', label: '净负债', suffix: '万元' }
];

type YearData = Record<RowKey, number>;

const initialY1: YearData = {
  revenue: 100000,
  grossMargin: 35,
  expenseRatio: 18,
  netProfit: 10000,
  ocf: 12000,
  netLiability: 20000
};

const initialY2: YearData = {
  revenue: 120000,
  grossMargin: 36,
  expenseRatio: 17,
  netProfit: 15000,
  ocf: 16000,
  netLiability: 18000
};

/**
 * 两年关键指标对比组件
 * 通过输入两年的核心数据，计算同比变化并给出总结
 * 指标包含收入、毛利率、费用率、净利润、经营现金与净负债
 *
 * @returns JSX.Element 年度对比可视化卡片
 */
export const YearlyComparison: React.FC = () => {
  const [y1, setY1] = useState<YearData>(initialY1);
  const [y2, setY2] = useState<YearData>(initialY2);

  const yoy = useMemo(() => {
    /**
     * 计算同比变化百分比
     * 当基数为0时返回0避免异常
     *
     * @param k 指标键
     * @returns number 同比百分比
     */
    return (k: RowKey) => {
      const a = y1[k];
      const b = y2[k];
      if (a === 0) return 0;
      return Number((((b - a) / Math.abs(a)) * 100).toFixed(1));
    };
  }, [y1, y2]);

  const summary = useMemo(() => {
    /**
     * 汇总判断结论
     * 收入与盈利协同、现金匹配与杠杆变化构成核心结论
     */
    const revenueUp = y2.revenue > y1.revenue;
    const gmUp = y2.grossMargin > y1.grossMargin;
    const expDown = y2.expenseRatio < y1.expenseRatio;
    const profitUp = y2.netProfit > y1.netProfit;
    const cashOk = y2.ocf >= y2.netProfit * 0.9;
    const leverageDown = y2.netLiability <= y1.netLiability;
    const good = revenueUp && gmUp && expDown && profitUp && cashOk && leverageDown;
    return { good, cashOk, leverageDown };
  }, [y1, y2]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>两年关键指标对比</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>指标</TableHead>
                <TableHead>年份A</TableHead>
                <TableHead>年份B</TableHead>
                <TableHead>同比变化</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => {
                const change = yoy(r.key);
                const up = change >= 0;
                return (
                  <TableRow key={r.key}>
                    <TableCell className="whitespace-nowrap">{r.label}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={y1[r.key]}
                          onChange={(e) => setY1((prev) => ({ ...prev, [r.key]: Number(e.target.value) }))}
                        />
                        {r.suffix && <span className="text-xs text-muted-foreground">{r.suffix}</span>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={y2[r.key]}
                          onChange={(e) => setY2((prev) => ({ ...prev, [r.key]: Number(e.target.value) }))}
                        />
                        {r.suffix && <span className="text-xs text-muted-foreground">{r.suffix}</span>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={up ? 'default' : 'destructive'} className="flex items-center gap-1">
                        {up ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                        {change}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        <div className="p-4 rounded-lg border space-y-2">
          <div className="font-medium">快速结论</div>
          <div className="text-sm text-muted-foreground">
            {summary.good
              ? '收入与盈利协同增长，现金质量良好，杠杆下降，整体改善明显。'
              : '存在指标不一致或现金/杠杆约束，请进一步结合业务与报表附注核查。'}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant={summary.cashOk ? 'default' : 'destructive'}>
              现金匹配 {summary.cashOk ? '良好' : '偏弱'}
            </Badge>
            <Badge variant={summary.leverageDown ? 'default' : 'secondary'}>
              杠杆 {summary.leverageDown ? '下降' : '上升'}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
