import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ShieldCheck, AlertTriangle } from 'lucide-react';

/**
 * 风险控制清单（RiskControlChecklist）
 *
 * 功能说明：
 * - 将 Day60 文档中的风险控制要点转化为可勾选的执行清单
 * - 实时计算“就绪度评分”，并用进度条+徽章进行可视化
 * - 强化执行环节的纪律与反馈，便于日常自检
 *
 * @returns JSX.Element 风险控制清单卡片
 */
export const RiskControlChecklist: React.FC = () => {
  const [checks, setChecks] = useState<Record<string, boolean>>({
    limitPerStock: false,
    environmentAligned: false,
    stopLossDefined: true,
    positionTiered: false,
    recordTemplateReady: true,
    monthlyReviewScheduled: false
  });

  const done = useMemo(() => Object.values(checks).filter(Boolean).length, [checks]);
  const total = Object.keys(checks).length;
  const score = Math.round((done / total) * 100);

  const toggle = (k: string) => setChecks((s) => ({ ...s, [k]: !s[k] }));

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" />
          风险控制执行清单
          <Badge variant="outline" className="ml-2">就绪度评分</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">单票限制 × 环境匹配 × 止损明确 × 分层持仓 × 记录与复盘 × 例会</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 就绪度评分 */}
        <div className="p-4 border rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">就绪度评分</span>
            <Badge variant={score >= 70 ? 'default' : 'outline'}>{score}%</Badge>
          </div>
          <Progress value={score} className="h-2" />
        </div>

        {/* 勾选清单 */}
        <div className="grid md:grid-cols-2 gap-4">
          {Object.entries(checks).map(([k, v]) => (
            <label key={k} className="flex items-center gap-2 p-3 border rounded-md">
              <input type="checkbox" checked={v} onChange={() => toggle(k)} />
              <span className="text-sm">
                {k === 'limitPerStock' && '单票上限≤15%（核心/一般/试探分层）'}
                {k === 'environmentAligned' && '整体仓位与当前市场环境匹配'}
                {k === 'stopLossDefined' && '技术/比例/时间止损已明确并可执行'}
                {k === 'positionTiered' && '持仓分层与行业集中度规则已设定'}
                {k === 'recordTemplateReady' && '交易记录模板已准备并可复用'}
                {k === 'monthlyReviewScheduled' && '每月复盘会议已安排并执行'}
              </span>
              {!v && <AlertTriangle className="ml-auto w-4 h-4 text-destructive" />}
            </label>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

