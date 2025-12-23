import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Layers, Target, ShieldCheck } from 'lucide-react';

/**
 * 风险分层持仓矩阵（PositionTierMatrix）
 * 
 * 功能：
 * - 将持仓分为三级（核心/增强/试探），支持按风险偏好调节比例
 * - 提供“单票上限/行业集中度”提示，帮助形成纪律化的仓位结构
 * - 以卡片+徽章+分栏展示，形成直观对比视图
 * 
 * 参数：无
 * 返回：JSX.Element 风险分层持仓矩阵视图
 */
export const PositionTierMatrix: React.FC = () => {
  const [riskPreference, setRiskPreference] = useState<number>(50); // 0-100：保守→进取

  /** 计算三级持仓比例（示意模型） */
  const tiers = useMemo(() => {
    // 保守：核心高、试探低；进取反之
    const core = Math.round(40 + (50 - riskPreference) * 0.2); // 30-50
    const enhance = Math.round(35 + (riskPreference - 50) * 0.1); // 30-40
    let probe = 100 - core - enhance; // 10-30
    if (probe < 10) probe = 10;
    return { core, enhance, probe };
  }, [riskPreference]);

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary" />
          风险分层持仓矩阵
          <Badge variant="outline" className="ml-2">结构化持仓</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">核心/增强/试探三级持仓比例，随风险偏好调整形成纪律化结构</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-3 gap-4">
          {/* 核心仓位 */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span className="font-medium">核心仓位</span>
              <Badge variant="outline" className="ml-auto font-mono">{tiers.core}%</Badge>
            </div>
            <p className="text-sm text-muted-foreground">企业质地优、确定性高、长期持有的标的；纪律：减少频繁操作。</p>
            <ul className="mt-2 text-xs text-muted-foreground space-y-1">
              <li>• 单票上限：20%-30%</li>
              <li>• 行业集中度：单一行业≤30%</li>
            </ul>
          </div>

          {/* 增强仓位 */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-primary" />
              <span className="font-medium">增强仓位</span>
              <Badge variant="outline" className="ml-auto font-mono">{tiers.enhance}%</Badge>
            </div>
            <p className="text-sm text-muted-foreground">成长明确、趋势良好的标的；纪律：趋势破坏/估值过高时减仓。</p>
            <ul className="mt-2 text-xs text-muted-foreground space-y-1">
              <li>• 以技术面与基本面共振为主</li>
              <li>• 分批入场/退出，避免追涨杀跌</li>
            </ul>
          </div>

          {/* 试探仓位 */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-accent" />
              <span className="font-medium">试探仓位</span>
              <Badge variant="outline" className="ml-auto font-mono">{tiers.probe}%</Badge>
            </div>
            <p className="text-sm text-muted-foreground">新主题/新逻辑探索；纪律：明确退出条件，避免扩大损失。</p>
            <ul className="mt-2 text-xs text-muted-foreground space-y-1">
              <li>• 设置止损：10%-15%</li>
              <li>• 主题退潮/分化期及时撤退</li>
            </ul>
          </div>
        </div>

        <Separator />

        {/* 风险偏好调节 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">风险偏好</span>
            <span className="font-mono text-sm">{riskPreference}</span>
          </div>
          <Slider value={[riskPreference]} onValueChange={(v) => setRiskPreference(v[0] ?? 50)} min={0} max={100} step={1} />
        </div>
      </CardContent>
    </Card>
  );
};

