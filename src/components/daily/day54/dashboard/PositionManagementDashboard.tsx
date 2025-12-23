import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Gauge, Wallet, LineChart, BarChart3 } from 'lucide-react';

/**
 * 仓位管理仪表盘组件（PositionManagementDashboard）
 * 
 * 功能：
 * - 根据风险偏好与调节权重，计算并展示“股票/现金”的推荐总体仓位比例
 * - 结合“估值/情绪/宏观”三因素，生成简短建议标签
 * - 用进度条+徽章可视化，提供直观的总结/对比视图
 * 
 * 参数：无（内部模拟因子权重与建议文案）
 * 返回：JSX.Element 仓位管理仪表盘视图
 */
export const PositionManagementDashboard: React.FC = () => {
  const [riskPreference, setRiskPreference] = useState<number>(50); // 0-100：保守→进取
  const [valuationWeight, setValuationWeight] = useState<number>(40); // 估值权重
  const [sentimentWeight, setSentimentWeight] = useState<number>(30); // 情绪权重
  const [macroWeight, setMacroWeight] = useState<number>(30); // 宏观权重

  /**
   * 根据风险偏好与三因素权重，计算推荐股票/现金比例
   * 简化模型：股票比例 = 基准(50%) + 风险(±20%) + 因子(±15%)
   * 其中因子综合值 = 估值(低估→正向) + 情绪(极冷→正向) + 宏观(宽松→正向)
   */
  const { stockRatio, cashRatio, tags } = useMemo(() => {
    const base = 50;
    const riskAdj = (riskPreference - 50) * 0.4; // -20% ~ +20%

    // 假定：估值低→更愿意提高仓位；情绪低迷→更愿意提高仓位；宏观宽松→更愿意提高仓位
    const factorScore = (valuationWeight * 0.05) + (sentimentWeight * 0.04) + (macroWeight * 0.05); // 0~7.0
    const factorAdj = Math.min(15, Math.max(-15, factorScore - 7)); // 约束至 -15% ~ +8%

    const stock = Math.max(10, Math.min(90, Math.round(base + riskAdj + factorAdj)));
    const cash = 100 - stock;

    const tagList: Array<{ label: string; variant?: 'default' | 'outline' }> = [];
    if (stock >= 70) tagList.push({ label: '进取配置', variant: 'default' });
    else if (stock <= 40) tagList.push({ label: '保守配置', variant: 'outline' });
    else tagList.push({ label: '平衡配置', variant: 'outline' });

    if (valuationWeight >= 60) tagList.push({ label: '估值低位', variant: 'default' });
    if (sentimentWeight >= 60) tagList.push({ label: '情绪偏冷', variant: 'outline' });
    if (macroWeight >= 60) tagList.push({ label: '宏观宽松', variant: 'outline' });

    return { stockRatio: stock, cashRatio: cash, tags: tagList };
  }, [riskPreference, valuationWeight, sentimentWeight, macroWeight]);

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gauge className="w-5 h-5 text-primary" />
          仓位管理仪表盘
          <Badge variant="outline" className="ml-2">总体仓位建议</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">根据风险偏好与三大因素，生成股票/现金推荐占比与提示标签</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* 推荐总体仓位 */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Wallet className="w-4 h-4 text-primary" />
              <span className="font-medium">推荐总体仓位</span>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">股票</span>
                <span className="font-mono font-semibold">{stockRatio}%</span>
              </div>
              <Progress value={stockRatio} className="h-2" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">现金</span>
                <span className="font-mono font-semibold">{cashRatio}%</span>
              </div>
              <Progress value={cashRatio} className="h-2" />
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.map((t, i) => (
                  <Badge key={i} variant={t.variant || 'outline'}>{t.label}</Badge>
                ))}
              </div>
            </div>
          </div>

          {/* 因素权重调节 */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <LineChart className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">影响因素权重</span>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">风险偏好</span>
                  <span className="font-mono text-sm">{riskPreference}</span>
                </div>
                <Slider value={[riskPreference]} onValueChange={(v) => setRiskPreference(v[0] ?? 50)} min={0} max={100} step={1} />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">估值权重</span>
                  <span className="font-mono text-sm">{valuationWeight}</span>
                </div>
                <Slider value={[valuationWeight]} onValueChange={(v) => setValuationWeight(v[0] ?? 40)} min={0} max={100} step={1} />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">情绪权重</span>
                  <span className="font-mono text-sm">{sentimentWeight}</span>
                </div>
                <Slider value={[sentimentWeight]} onValueChange={(v) => setSentimentWeight(v[0] ?? 30)} min={0} max={100} step={1} />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">宏观权重</span>
                  <span className="font-mono text-sm">{macroWeight}</span>
                </div>
                <Slider value={[macroWeight]} onValueChange={(v) => setMacroWeight(v[0] ?? 30)} min={0} max={100} step={1} />
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* 学习提示 */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              <span className="font-medium">估值与仓位</span>
            </div>
            <p className="text-sm text-muted-foreground">主要指数估值处于历史低位时，整体仓位倾向更高；反之则降低。</p>
          </div>
          <div className="p-4 rounded-lg border">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-accent" />
              <span className="font-medium">情绪与仓位</span>
            </div>
            <p className="text-sm text-muted-foreground">成交量与融资余额反映资金意愿，极冷情绪下适当提升仓位但保持纪律。</p>
          </div>
          <div className="p-4 rounded-lg border">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-green-600" />
              <span className="font-medium">宏观与仓位</span>
            </div>
            <p className="text-sm text-muted-foreground">宽松的货币政策与改善的宏观数据通常支持更高的股票仓位。</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
