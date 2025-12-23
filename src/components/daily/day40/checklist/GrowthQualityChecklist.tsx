/**
 * 增长与利润质量核对清单组件
 *
 * 组件目标：
 * - 将文档中的“增长/质量评估要点”转为可勾选的检查清单
 * - 用户根据公司情况逐条勾选，得到一个简单的质量评分与建议
 */
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ClipboardCheck } from 'lucide-react';

/**
 * 清单条目结构
 */
interface ChecklistItem {
  id: string;
  label: string;
  weight: number; // 权重
}

/**
 * 默认清单条目（可根据文档扩展）
 */
const defaultItems: ChecklistItem[] = [
  { id: 'growth_consistency', label: '营收连续增长（≥3年）', weight: 1.2 },
  { id: 'gross_margin_stable', label: '毛利率稳定或提升', weight: 1.0 },
  { id: 'net_margin_reasonable', label: '净利率合理（同业中位数±）', weight: 1.0 },
  { id: 'fee_structure_fit', label: '费用结构与行业属性匹配', weight: 0.8 },
  { id: 'non_recurring_low', label: '非经常性损益占比低', weight: 1.0 },
  { id: 'cash_flow_support', label: '经营现金流与利润匹配', weight: 1.2 },
  { id: 'inventory_health', label: '存货/应收占比与周转健康', weight: 0.8 },
];

/**
 * GrowthQualityChecklist 主组件
 * 将Day40的要点转化为便于执行的检查清单，并输出评分
 */
export const GrowthQualityChecklist: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const score = useMemo(() => {
    const total = defaultItems.reduce((sum, i) => sum + i.weight, 0);
    const got = defaultItems.reduce((sum, i) => sum + (checked[i.id] ? i.weight : 0), 0);
    const pct = total > 0 ? (got / total) : 0;
    return Math.round(pct * 100);
  }, [checked]);

  const level = useMemo(() => {
    if (score >= 80) return { text: '优秀', color: 'bg-green-600' };
    if (score >= 60) return { text: '良好', color: 'bg-yellow-600' };
    return { text: '需关注', color: 'bg-red-600' };
  }, [score]);

  const toggle = (id: string, value: boolean) => {
    setChecked(prev => ({ ...prev, [id]: value }));
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5" /> 增长与利润质量核对清单
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 评分头部 */}
        <div className="flex items-center gap-3">
          <Badge variant="secondary">质量评分：{score}</Badge>
          <span className={`text-xs px-2 py-1 rounded text-white ${level.color}`}>{level.text}</span>
        </div>

        {/* 清单列表 */}
        <div className="space-y-3">
          {defaultItems.map((item) => (
            <div key={item.id} className="flex items-center gap-3 border p-3 rounded-md">
              <Checkbox
                id={item.id}
                checked={Boolean(checked[item.id])}
                onCheckedChange={(v) => toggle(item.id, Boolean(v))}
              />
              <Label htmlFor={item.id} className="cursor-pointer">
                {item.label}
              </Label>
              <span className="ml-auto text-xs text-muted-foreground">权重：{item.weight}</span>
            </div>
          ))}
        </div>

        {/* 建议说明 */}
        <div className="p-4 rounded-lg bg-muted">
          <div className="font-medium mb-2">使用建议</div>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>评分为“需关注”时，优先复核：现金流匹配、非经常性损益、周转指标是否异常。</li>
            <li>结合Day41（现金流）与Day42（关键比率）一起综合判断盈利质量。</li>
            <li>分行业设定不同阈值与期望，避免跨行业生硬比较导致误判。</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};