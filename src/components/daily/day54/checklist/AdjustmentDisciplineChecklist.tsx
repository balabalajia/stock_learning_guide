import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { ListChecks, AlertTriangle, CheckCircle } from 'lucide-react';

/**
 * 仓位调整阈值与纪律清单（AdjustmentDisciplineChecklist）
 * 
 * 功能：
 * - 定义目标仓位与调整阈值，勾选触发条件（估值/情绪/宏观/个股）
 * - 形成结构化的“是否满足调整”的结论提示，提高执行纪律
 * 
 * 参数：无
 * 返回：JSX.Element 仓位调整纪律清单视图
 */
export const AdjustmentDisciplineChecklist: React.FC = () => {
  const [target, setTarget] = useState<number>(60); // 目标股票仓位
  const [threshold, setThreshold] = useState<number>(10); // 调整阈值（±10%）
  const [checks, setChecks] = useState<Record<string, boolean>>({
    valuation: false,
    sentiment: false,
    macro: false,
    stockRisk: false,
    recordReady: true,
    stopRule: true
  });

  const canAdjust = useMemo(() => {
    const triggers = ['valuation', 'sentiment', 'macro'].filter((k) => checks[k]);
    const disciplineOk = checks.recordReady && checks.stopRule;
    return triggers.length >= 2 && disciplineOk; // 至少两项触发且纪律就绪
  }, [checks]);

  const toggle = (key: string) => setChecks((s) => ({ ...s, [key]: !s[key] }));

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecks className="w-5 h-5 text-primary" />
          仓位调整纪律清单
          <Badge variant="outline" className="ml-2">阈值与触发</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">设置目标仓位与调整阈值，勾选触发条件，生成是否调整的结论提示</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 目标与阈值 */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">目标股票仓位</span>
              <Badge variant="outline" className="font-mono">{target}%</Badge>
            </div>
            <Slider value={[target]} onValueChange={(v) => setTarget(v[0] ?? 60)} min={10} max={90} step={1} />
          </div>
          <div className="p-4 border rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">调整阈值 (±%)</span>
              <Badge variant="outline" className="font-mono">{threshold}%</Badge>
            </div>
            <Slider value={[threshold]} onValueChange={(v) => setThreshold(v[0] ?? 10)} min={5} max={30} step={1} />
          </div>
        </div>

        <Separator />

        {/* 触发条件 */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 border rounded-lg">
            <h4 className="font-medium mb-3">市场层面触发</h4>
            <div className="space-y-3 text-sm">
              <label className="flex items-center gap-2">
                <Checkbox checked={checks.valuation} onCheckedChange={() => toggle('valuation')} />
                主要指数估值处于低/高位分位
              </label>
              <label className="flex items-center gap-2">
                <Checkbox checked={checks.sentiment} onCheckedChange={() => toggle('sentiment')} />
                情绪指标极冷/过热（成交量/融资余额）
              </label>
              <label className="flex items-center gap-2">
                <Checkbox checked={checks.macro} onCheckedChange={() => toggle('macro')} />
                宏观政策与流动性方向明确变化
              </label>
            </div>
          </div>
          <div className="p-4 border rounded-lg">
            <h4 className="font-medium mb-3">个股层面触发</h4>
            <div className="space-y-3 text-sm">
              <label className="flex items-center gap-2">
                <Checkbox checked={checks.stockRisk} onCheckedChange={() => toggle('stockRisk')} />
                重要标的估值过高/基本面恶化/趋势破坏
              </label>
              <label className="flex items-center gap-2">
                <Checkbox checked={checks.recordReady} onCheckedChange={() => toggle('recordReady')} />
                已准备好记录与复盘（日志模板）
              </label>
              <label className="flex items-center gap-2">
                <Checkbox checked={checks.stopRule} onCheckedChange={() => toggle('stopRule')} />
                止损/减仓规则明确且将执行
              </label>
            </div>
          </div>
        </div>

        <Separator />

        {/* 结论提示 */}
        <div className={`p-4 rounded-lg border ${canAdjust ? 'border-green-300 bg-green-50' : 'border-amber-300 bg-amber-50'}`}>
          <div className="flex items-center gap-2">
            {canAdjust ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            )}
            <span className="font-medium">{canAdjust ? '满足仓位调整条件' : '暂不满足调整条件'}</span>
            <Badge variant="outline" className="ml-auto">目标 {target}% / 阈值 ±{threshold}%</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {canAdjust
              ? '至少两项市场触发成立且纪律就绪，允许按阈值执行分批加/减仓。'
              : '触发项不足或纪律未就绪，建议先完善记录与规则，避免情绪化操作。'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

