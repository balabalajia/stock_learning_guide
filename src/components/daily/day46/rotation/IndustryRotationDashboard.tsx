import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { LayoutDashboard, TrendingUp, BarChart3, Activity, Timer } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * 行业轮动仪表盘组件（第46天）
 * 
 * 创建日期：2025-11-13
 * 组件目标：
 * - 将“盈利周期、估值分位、资金面”三个线索量化为0-100分，形成轮动强度评估
 * - 可视化各维度分值与综合分，并给出示意性的轮动顺序提示
 * 
 * 交互与算法说明：
 * - 用户通过滑杆输入三个维度分值，组件计算加权综合分（默认权重：盈利0.45、估值0.30、资金0.25）
 * - 提供简单的顺序建议：当综合分较高时，提示成长→制造→上游→防御的示意顺序，仅作学习参考
 * 
 * 返回值：
 * - JSX.Element 仪表盘卡片
 */
export const IndustryRotationDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState({
    profitabilityCycle: 65, // 盈利周期强度
    valuationPercentile: 40, // 估值分位（低分位更优，可反向映射为分）
    capitalFlow: 55 // 资金面强度（成交/换手/增量资金）
  });

  /**
   * 更新指标值
   * @param key 指标键
   * @param value 新分值（0-100）
   * @returns void
   */
  const update = (key: keyof typeof metrics, value: number[]) => {
    setMetrics(prev => ({ ...prev, [key]: value[0] }));
  };

  /**
   * 计算综合分（权重可按需调整）
   * @returns 综合评分（0-100）
   */
  const totalScore = useMemo(() => {
    const { profitabilityCycle, valuationPercentile, capitalFlow } = metrics;
    // 估值分位假设：越低越好，此处直接使用分值，实际可做反向映射
    const score = profitabilityCycle * 0.45 + valuationPercentile * 0.30 + capitalFlow * 0.25;
    return Math.round(score);
  }, [metrics]);

  /**
   * 根据分值返回色块样式
   * @param value 分值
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
   * 渲染单项指标行
   * @param label 指标名称
   * @param key 指标键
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
        <Slider value={[value]} onValueChange={(v) => update(key, v)} min={0} max={100} step={1} />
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
            <LayoutDashboard className="w-5 h-5 text-primary" />
            <CardTitle>行业轮动仪表盘</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">综合分：{totalScore}</Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span className="text-sm">盈利周期</span>
            </div>
            <Progress value={metrics.profitabilityCycle} className="h-2" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-600" />
              <span className="text-sm">估值分位</span>
            </div>
            <Progress value={metrics.valuationPercentile} className="h-2" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600" />
              <span className="text-sm">资金面</span>
            </div>
            <Progress value={metrics.capitalFlow} className="h-2" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-4">
            <div className="text-sm font-semibold">盈利与估值</div>
            {renderRow('盈利周期强度评分', 'profitabilityCycle', <TrendingUp className="w-4 h-4 text-primary" />)}
            {renderRow('估值分位评分（低更优）', 'valuationPercentile', <BarChart3 className="w-4 h-4 text-primary" />)}
          </div>

          <div className="space-y-4">
            <div className="text-sm font-semibold">资金面</div>
            {renderRow('成交/换手/增量资金评分', 'capitalFlow', <Activity className="w-4 h-4 text-primary" />)}
          </div>

          <div className="space-y-4">
            <div className="text-sm font-semibold">顺序提示</div>
            <div className="text-xs text-muted-foreground space-y-2">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4" />
                <span>示意顺序：可选消费/券商 → 制造与出口 → 上游资源 → 防御与高分红</span>
              </div>
              <p>仅作学习参考，实际受宏观与行业差异影响，需结合基本面与估值判断。</p>
            </div>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="font-medium mb-1">总结</div>
            <p className="text-muted-foreground">综合三维信号形成轮动强度评估，避免只看新闻或单一维度。</p>
          </div>
          <div>
            <div className="font-medium mb-1">对比</div>
            <p className="text-muted-foreground">通过色块强度比较各维度，识别当前主导线索。</p>
          </div>
          <div>
            <div className="font-medium mb-1">提示</div>
            <p className="text-muted-foreground">分值为启发式评分，请结合行业盈利与估值位置做判断。</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

