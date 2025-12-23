import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ListChecks } from 'lucide-react';

/**
 * 风险与体验平衡清单
 * 
 * 汇总分批建仓中的风险控制与投资体验要点，提供可勾选的执行清单，
 * 强化“计划-执行-记录-评估”的纪律化流程。
 */
export const RiskExperienceBalance: React.FC = () => {
  const items = [
    { id: 'limit-single', label: '单次建仓不超过计划仓位的30%' },
    { id: 'stop-loss', label: '为每批次设定明确止损位（如买入价下方8%-12%）' },
    { id: 'max-exposure', label: '控制总仓位上限（单只股票不超过总资产15%）' },
    { id: 'reserve-cash', label: '预留10%-20%应急资金应对极端波动' },
    { id: 'written-plan', label: '建仓前完成书面化计划，明确触发与中止条件' },
    { id: 'strict-exec', label: '严格按计划执行，避免临时决策与频繁调整' },
    { id: 'recording', label: '记录每批次的时间、价格、数量与理由' },
    { id: 'periodic-review', label: '每批次后评估策略有效性并记录结论' },
    { id: 'emotion-log', label: '记录情绪变化，避免“满仓踏空/满仓套牢”的极端体验' }
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecks className="h-5 w-5" /> 风险与体验平衡清单
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center space-x-2">
            <Checkbox id={item.id} />
            <Label htmlFor={item.id}>{item.label}</Label>
          </div>
        ))}
        <div className="text-xs text-muted-foreground">
          提示：将清单执行情况纳入复盘记录，形成个人的分批建仓改进闭环。
        </div>
      </CardContent>
    </Card>
  );
};

export default RiskExperienceBalance;

