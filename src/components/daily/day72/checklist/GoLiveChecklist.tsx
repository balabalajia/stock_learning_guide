/**
 * 实盘检查清单组件
 *
 * 目的：
 * - 提供“开盘前 / 盘中执行 / 收盘后”三阶段的勾选清单
 * - 强化风险与纪律的可视化表达，便于快速复核与执行
 *
 * Props：无（组件内部管理勾选状态）
 * 返回值：JSX.Element
 */
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { ClipboardList, ShieldCheck, Target } from 'lucide-react';

type ChecklistItem = { label: string; checked: boolean };

/**
 * GoLiveChecklist 主组件
 */
export const GoLiveChecklist: React.FC = () => {
  const [before, setBefore] = useState<ChecklistItem[]>([
    { label: '确认风控阈值（单笔/当日亏损上限）', checked: false },
    { label: '检查账户与资金状态（可用/冻结/限制）', checked: false },
    { label: '复核当日计划与不操作条件（否决规则）', checked: false },
  ]);
  const [during, setDuring] = useState<ChecklistItem[]>([
    { label: '执行入场确认（信号/二次确认/仓位）', checked: false },
    { label: '实时记录异常波动与决策理由', checked: false },
    { label: '遵守止损与撤退原则（不加仓救火）', checked: false },
  ]);
  const [after, setAfter] = useState<ChecklistItem[]>([
    { label: '记录盈亏与当日关键事件', checked: false },
    { label: '总结错误与改进行动（细化到规则）', checked: false },
    { label: '更新策略参数或过滤条件', checked: false },
  ]);

  const toggleItem = (list: ChecklistItem[], setList: (v: ChecklistItem[]) => void, idx: number) => {
    setList(list.map((item, i) => (i === idx ? { ...item, checked: !item.checked } : item)));
  };

  const completion = (list: ChecklistItem[]): number => {
    if (list.length === 0) return 0;
    const done = list.filter((i) => i.checked).length;
    return Math.round((done / list.length) * 100);
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          实盘检查清单
          <Badge variant="outline" className="ml-2 text-xs">开盘前 / 盘中 / 收盘后</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 开盘前 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">开盘前（风险与计划）</span>
            </div>
            <Badge variant="secondary" className="text-xs">完成度 {completion(before)}%</Badge>
          </div>
          <div className="space-y-2">
            {before.map((item, idx) => (
              <label key={item.label} className="flex items-center gap-2 text-sm">
                <Checkbox checked={item.checked} onCheckedChange={() => toggleItem(before, setBefore, idx)} />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <Separator />

        {/* 盘中执行 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">盘中（执行纪律）</span>
            </div>
            <Badge variant="secondary" className="text-xs">完成度 {completion(during)}%</Badge>
          </div>
          <div className="space-y-2">
            {during.map((item, idx) => (
              <label key={item.label} className="flex items-center gap-2 text-sm">
                <Checkbox checked={item.checked} onCheckedChange={() => toggleItem(during, setDuring, idx)} />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <Separator />

        {/* 收盘后 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">收盘后（记录与改进）</span>
            </div>
            <Badge variant="secondary" className="text-xs">完成度 {completion(after)}%</Badge>
          </div>
          <div className="space-y-2">
            {after.map((item, idx) => (
              <label key={item.label} className="flex items-center gap-2 text-sm">
                <Checkbox checked={item.checked} onCheckedChange={() => toggleItem(after, setAfter, idx)} />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

