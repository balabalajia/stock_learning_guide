import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { TrendingUp, Activity, Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * 成长因子矩阵组件
 * 展示成长性、盈利能力、运营效率三大维度的关键指标，并根据用户输入的数值进行可视化评分。
 * 通过色块强度和分数条，帮助用户快速形成“总结/对比”的直观认知。
 *
 * 交互说明：
 * - 每个指标均可通过滑杆设置0-100的分值（可把实际百分比或评分映射到0-100）
 * - 顶部显示各维度综合得分与总分
 *
 * 返回值：
 * - JSX.Element 渲染后的成长因子矩阵卡片
 */
export const GrowthFactorMatrix: React.FC = () => {
  const [metrics, setMetrics] = useState({
    // 成长性
    revenueCAGR: 70,
    epsCAGR: 65,
    rAndDIntensity: 55,
    // 盈利能力
    grossMargin: 60,
    operatingMargin: 58,
    roeTrend: 62,
    // 运营效率
    assetTurnover: 50,
    cashConversion: 48,
    inventoryTurnover: 52
  });

  /**
   * 更新某个指标的分值
   * @param key 指标键名
   * @param value 新的分值（0-100）
   * @returns void
   */
  const updateMetric = (key: keyof typeof metrics, value: number[]) => {
    setMetrics(prev => ({ ...prev, [key]: value[0] }));
  };

  /**
   * 计算单个维度的平均分
   * @param keys 指标键数组
   * @returns 维度平均分（0-100）
   */
  const calcAverage = (keys: (keyof typeof metrics)[]) => {
    const sum = keys.reduce((acc, k) => acc + metrics[k], 0);
    return Math.round(sum / keys.length);
  };

  const growthScore = useMemo(() => calcAverage(['revenueCAGR', 'epsCAGR', 'rAndDIntensity']), [metrics]);
  const profitabilityScore = useMemo(() => calcAverage(['grossMargin', 'operatingMargin', 'roeTrend']), [metrics]);
  const efficiencyScore = useMemo(() => calcAverage(['assetTurnover', 'cashConversion', 'inventoryTurnover']), [metrics]);
  const totalScore = useMemo(() => Math.round((growthScore + profitabilityScore + efficiencyScore) / 3), [growthScore, profitabilityScore, efficiencyScore]);

  /**
   * 根据分值返回色块样式类名
   * 采用渐变强度，以便快速对比
   * @param value 分值（0-100）
   * @returns Tailwind 类名
   */
  const cellClass = (value: number) => {
    if (value >= 80) return 'bg-green-600/20 border-green-500/40';
    if (value >= 60) return 'bg-green-500/15 border-green-400/40';
    if (value >= 40) return 'bg-yellow-500/15 border-yellow-400/40';
    if (value >= 20) return 'bg-orange-500/15 border-orange-400/40';
    return 'bg-red-500/15 border-red-400/40';
  };

  /**
   * 渲染单个指标行（标题 + 滑杆 + 分值块）
   * @param label 指标显示名称
   * @param key 指标键名
   * @param icon 图标
   * @returns JSX.Element
   */
  const renderRow = (label: string, key: keyof typeof metrics, icon?: React.ReactNode) => {
    const value = metrics[key];
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon}
            <span className="text-sm font-medium">{label}</span>
          </div>
          <Badge variant="outline" className="text-xs">{value}</Badge>
        </div>
        <Slider value={[value]} onValueChange={(v) => updateMetric(key, v)} min={0} max={100} step={1} />
        <div className={cn('rounded-md border p-2 text-xs', cellClass(value))}>
          分值强度可视化（{value}/100）
        </div>
      </div>
    );
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <CardTitle>成长因子矩阵</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">综合得分：{totalScore}</Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <span className="text-sm">成长性</span>
            </div>
            <Progress value={growthScore} className="h-2" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-cyan-600" />
              <span className="text-sm">盈利能力</span>
            </div>
            <Progress value={profitabilityScore} className="h-2" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-indigo-600" />
              <span className="text-sm">运营效率</span>
            </div>
            <Progress value={efficiencyScore} className="h-2" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div className="text-sm font-semibold">成长性</div>
            {renderRow('营收CAGR（3-5年）', 'revenueCAGR', <TrendingUp className="w-4 h-4 text-primary" />)}
            {renderRow('EPS CAGR（3-5年）', 'epsCAGR', <TrendingUp className="w-4 h-4 text-primary" />)}
            {renderRow('研发占比（R&D/营收）', 'rAndDIntensity', <Activity className="w-4 h-4 text-primary" />)}
          </div>

          <div className="space-y-4">
            <div className="text-sm font-semibold">盈利能力</div>
            {renderRow('毛利率', 'grossMargin', <Activity className="w-4 h-4 text-cyan-600" />)}
            {renderRow('经营利润率', 'operatingMargin', <Activity className="w-4 h-4 text-cyan-600" />)}
            {renderRow('ROE趋势评分', 'roeTrend', <TrendingUp className="w-4 h-4 text-cyan-600" />)}
          </div>

          <div className="space-y-4">
            <div className="text-sm font-semibold">运营效率</div>
            {renderRow('资产周转率得分', 'assetTurnover', <Gauge className="w-4 h-4 text-indigo-600" />)}
            {renderRow('现金转换周期得分', 'cashConversion', <Gauge className="w-4 h-4 text-indigo-600" />)}
            {renderRow('存货周转率得分', 'inventoryTurnover', <Gauge className="w-4 h-4 text-indigo-600" />)}
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="font-medium mb-1">总结</div>
            <p className="text-muted-foreground">综合三维度评分，形成对成长股“质与量”的直观判断。</p>
          </div>
          <div>
            <div className="font-medium mb-1">对比</div>
            <p className="text-muted-foreground">通过色块强度快速比较指标强弱，辅助择优。</p>
          </div>
          <div>
            <div className="font-medium mb-1">提示</div>
            <p className="text-muted-foreground">分值仅为启发式评分，需结合行业景气与周期判断。</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};