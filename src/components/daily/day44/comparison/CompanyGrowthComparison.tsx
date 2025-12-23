import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { TrendingUp, ArrowLeftRight } from 'lucide-react';

interface CompanyMetrics {
  name: string;
  revenueGrowth: number; // 0-100 映射分
  epsGrowth: number; // 0-100 映射分
  roe: number; // 0-100 映射分
  margin: number; // 0-100 映射分
}

/**
 * 公司成长性对比卡片
 * 提供两个公司的关键成长指标输入，并计算综合评分，突出显示更优者。
 *
 * 指标说明：
 * - 营收增长、EPS增长：建议将真实百分比线性映射到0-100分
 * - ROE、利润率：可将数值映射或使用评分体系
 *
 * 返回值：
 * - JSX.Element 对比卡片
 */
export const CompanyGrowthComparison: React.FC = () => {
  const [left, setLeft] = useState<CompanyMetrics>({
    name: '公司A',
    revenueGrowth: 70,
    epsGrowth: 68,
    roe: 60,
    margin: 58
  });
  const [right, setRight] = useState<CompanyMetrics>({
    name: '公司B',
    revenueGrowth: 62,
    epsGrowth: 65,
    roe: 64,
    margin: 55
  });

  /**
   * 计算综合评分（可调权重）
   * @param m 公司指标
   * @returns 综合分
   */
  const score = (m: CompanyMetrics) => Math.round((m.revenueGrowth * 0.3 + m.epsGrowth * 0.3 + m.roe * 0.25 + m.margin * 0.15));

  const leftScore = useMemo(() => score(left), [left]);
  const rightScore = useMemo(() => score(right), [right]);
  const winner = leftScore === rightScore ? '平局' : leftScore > rightScore ? left.name : right.name;

  const update = (side: 'left' | 'right', key: keyof CompanyMetrics, value: number | string) => {
    if (side === 'left') {
      setLeft(prev => ({ ...prev, [key]: value } as CompanyMetrics));
    } else {
      setRight(prev => ({ ...prev, [key]: value } as CompanyMetrics));
    }
  };

  const renderMetric = (label: string, side: 'left' | 'right', key: keyof CompanyMetrics) => {
    const val = side === 'left' ? left[key] : right[key];
    const num = typeof val === 'number' ? val : 0;
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm">{label}</span>
          <Badge variant="outline" className="text-xs">{num}</Badge>
        </div>
        <Slider value={[num]} min={0} max={100} step={1} onValueChange={(v) => update(side, key, v[0])} />
      </div>
    );
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center gap-2">
          <ArrowLeftRight className="w-5 h-5 text-primary" />
          <CardTitle>公司成长性对比</CardTitle>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">输入指标并直观看到两家公司在成长性上的差异与优势。</div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <Input value={left.name} onChange={(e) => update('left', 'name', e.target.value)} placeholder="公司名称" />
            {renderMetric('营收增长评分', 'left', 'revenueGrowth')}
            {renderMetric('EPS增长评分', 'left', 'epsGrowth')}
            {renderMetric('ROE评分', 'left', 'roe')}
            {renderMetric('利润率评分', 'left', 'margin')}
            <div className="flex items-center justify-between mt-2">
              <Badge variant="secondary">综合得分</Badge>
              <Badge variant="outline" className="text-xs">{leftScore}</Badge>
            </div>
          </div>

          <div className="space-y-3">
            <Input value={right.name} onChange={(e) => update('right', 'name', e.target.value)} placeholder="公司名称" />
            {renderMetric('营收增长评分', 'right', 'revenueGrowth')}
            {renderMetric('EPS增长评分', 'right', 'epsGrowth')}
            {renderMetric('ROE评分', 'right', 'roe')}
            {renderMetric('利润率评分', 'right', 'margin')}
            <div className="flex items-center justify-between mt-2">
              <Badge variant="secondary">综合得分</Badge>
              <Badge variant="outline" className="text-xs">{rightScore}</Badge>
            </div>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-sm">更优者</span>
          </div>
          <Badge variant="secondary" className="text-xs">{winner}</Badge>
        </div>
        <div className="text-xs text-muted-foreground">评分仅作为学习参考，实际投资需结合行业周期与公司质地。</div>
      </CardContent>
    </Card>
  );
};