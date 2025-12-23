import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { GitCompare } from 'lucide-react';

/**
 * 建仓策略对比看板
 * 
 * 对比金字塔、倒金字塔与等额三种建仓方法在同一市场场景下的平均成本与收益表现。
 * 提供场景输入（各批次价格与总资金），输出各策略的平均成本、期末市值与收益率。
 */
export const StrategyComparisonBoard: React.FC = () => {
  const [budget, setBudget] = useState<string>('100000');
  const [p1, setP1] = useState<string>('21');
  const [p2, setP2] = useState<string>('23');
  const [p3, setP3] = useState<string>('25');
  const [finalPrice, setFinalPrice] = useState<string>('30');

  /**
   * 计算某策略下的平均成本与收益
   * 
   * @param weights 权重数组（长度3）
   * @returns 结果对象
   */
  const compute = (weights: number[]) => {
    const b = Number(budget);
    const prices = [Number(p1), Number(p2), Number(p3)];
    const end = Number(finalPrice);
    if (![b, ...prices, end].every((v) => isFinite(v) && v > 0)) return null;
    let shares = 0;
    let amount = 0;
    for (let i = 0; i < 3; i++) {
      const money = Math.round(b * weights[i]);
      const s = Math.floor(money / prices[i]);
      shares += s;
      amount += s * prices[i];
    }
    const avgCost = shares > 0 ? Math.round((amount / shares) * 100) / 100 : 0;
    const value = Math.round(shares * end * 100) / 100;
    const gain = shares > 0 ? Math.round(((value - amount) / amount) * 1000) / 10 : 0;
    return { shares, amount, avgCost, value, gain };
  };

  const equal = useMemo(() => compute([1 / 3, 1 / 3, 1 / 3]), [budget, p1, p2, p3, finalPrice]);
  const pyramid = useMemo(() => compute([3 / 9, 3 / 9, 3 / 9].map((_, i, arr) => (arr.length - i) / (arr.length * (arr.length + 1) / 2))), [budget, p1, p2, p3, finalPrice]);
  const inverted = useMemo(() => compute([1, 2, 3].map((v) => v / 6)), [budget, p1, p2, p3, finalPrice]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitCompare className="h-5 w-5" /> 建仓策略对比看板
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="space-y-2">
            <Label>总资金（元）</Label>
            <Input value={budget} onChange={(e) => setBudget(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>第1批价格</Label>
            <Input value={p1} onChange={(e) => setP1(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>第2批价格</Label>
            <Input value={p2} onChange={(e) => setP2(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>第3批价格</Label>
            <Input value={p3} onChange={(e) => setP3(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>期末价格</Label>
            <Input value={finalPrice} onChange={(e) => setFinalPrice(e.target.value)} />
          </div>
        </div>

        <Separator />

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>策略</TableHead>
              <TableHead>权重分配</TableHead>
              <TableHead>平均成本</TableHead>
              <TableHead>期末市值</TableHead>
              <TableHead>收益率</TableHead>
              <TableHead>结论</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>等额</TableCell>
              <TableCell>33% / 33% / 33%</TableCell>
              <TableCell><Badge variant={equal ? 'default' : 'secondary'}>{equal?.avgCost ?? '参数不合法'}</Badge></TableCell>
              <TableCell>{equal?.value ?? '-'}</TableCell>
              <TableCell>{equal ? `${equal.gain}%` : '-'}</TableCell>
              <TableCell>平衡风险与执行难度，适合震荡市与定投</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>金字塔</TableCell>
              <TableCell>高→低（递减）</TableCell>
              <TableCell><Badge variant={pyramid ? 'default' : 'secondary'}>{pyramid?.avgCost ?? '参数不合法'}</Badge></TableCell>
              <TableCell>{pyramid?.value ?? '-'}</TableCell>
              <TableCell>{pyramid ? `${pyramid.gain}%` : '-'}</TableCell>
              <TableCell>趋势确认后递减加仓，风险较低，可能落后收益</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>倒金字塔</TableCell>
              <TableCell>低→高（递增）</TableCell>
              <TableCell><Badge variant={inverted ? 'default' : 'secondary'}>{inverted?.avgCost ?? '参数不合法'}</Badge></TableCell>
              <TableCell>{inverted?.value ?? '-'}</TableCell>
              <TableCell>{inverted ? `${inverted.gain}%` : '-'}</TableCell>
              <TableCell>左侧布局成本低，需更强底部判断与心态</TableCell>
            </TableRow>
          </TableBody>
        </Table>

        <div className="text-xs text-muted-foreground">
          解释：成本越低、收益率越高并不意味着该策略总是更好，需与市场环境和个人心理承受力匹配。
        </div>
      </CardContent>
    </Card>
  );
};

export default StrategyComparisonBoard;

