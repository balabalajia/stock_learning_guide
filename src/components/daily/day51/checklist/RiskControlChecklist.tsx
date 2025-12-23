import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { ListChecks, ShieldCheck, AlertTriangle } from 'lucide-react';

/**
 * 概述：
 * 加减仓的风险控制与纪律清单，以勾选的方式评估就绪度，并输出分数与提醒徽章。
 * 以更直观的样式呈现“总结与对比”的结论（已就绪项 vs 待完善项）。
 */

/**
 * 计算就绪度分数的纯函数
 * @param checks - 勾选状态数组
 */
function readinessScore(checks: boolean[]): number {
  const total = checks.length || 1;
  const done = checks.filter(Boolean).length;
  return Math.round((done / total) * 100);
}

/**
 * RiskControlChecklist
 *
 * 目的：
 * - 标准化风险与纪律的检查项，输出“就绪度”分数与提醒标签。
 *
 * 返回值：
 * - JSX.Element：清单卡片
 */
export const RiskControlChecklist: React.FC = () => {
  const [checks, setChecks] = useState<boolean[]>([false, false, false, false, false, false]);

  const score = useMemo(() => readinessScore(checks), [checks]);
  const badge = useMemo(() => {
    if (score >= 85) return { text: '纪律良好', className: 'bg-emerald-600/15 text-emerald-700 border-emerald-500/30' };
    if (score >= 65) return { text: '基本就绪', className: 'bg-cyan-600/15 text-cyan-700 border-cyan-500/30' };
    if (score >= 45) return { text: '需完善', className: 'bg-yellow-600/15 text-yellow-700 border-yellow-500/30' };
    return { text: '风险较高', className: 'bg-orange-600/15 text-orange-700 border-orange-500/30' };
  }, [score]);

  /**
   * 切换某项勾选状态
   */
  const toggle = (idx: number) => setChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)));

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-primary" />
            <CardTitle>风险控制与纪律清单</CardTitle>
          </div>
          <Badge variant="outline" className={`text-xs border ${badge.className}`}>就绪度：{score} · {badge.text}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="text-sm font-semibold flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600" />风险边界</div>
            {/* 阈值与上限 */}
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={checks[0]} onCheckedChange={() => toggle(0)} />
              <span>设定最大仓位上限与单次增减比例，并已在规划器中验证</span>
            </label>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={checks[1]} onCheckedChange={() => toggle(1)} />
              <span>设定连亏保护（如两次失败后暂停加仓/减仓）</span>
            </label>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={checks[2]} onCheckedChange={() => toggle(2)} />
              <span>设定资金安全阈值（现金占比下限，避免全仓暴露）</span>
            </label>
          </div>

          <div className="space-y-3">
            <div className="text-sm font-semibold flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-orange-600" />执行与复盘</div>
            {/* 执行与复盘 */}
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={checks[3]} onCheckedChange={() => toggle(3)} />
              <span>执行记录模板已准备（含价位、股数、原因、情绪）</span>
            </label>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={checks[4]} onCheckedChange={() => toggle(4)} />
              <span>每次操作有“出场条件”与“否定条件”的事前定义</span>
            </label>
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={checks[5]} onCheckedChange={() => toggle(5)} />
              <span>复盘清单已建立（对比计划与实际，优化下一次加减仓）</span>
            </label>
          </div>
        </div>

        <Separator />

        <div className="text-xs text-muted-foreground">
          总结：加减仓的目标是“体验与风险的平衡”，而非单一最低成本；请结合对比看板与模拟器综合评估。
        </div>
      </CardContent>
    </Card>
  );
};

export default RiskControlChecklist;

