/**
 * 文件概述（2025-11-14）
 *
 * 交易纪律检查清单（DisciplineChecklist）：
 * - 将止损/止盈、仓位管理、执行纪律与负面清单结构化为可勾选项
 * - 动态计算就绪度分数，给出简单提示，强化纪律化执行
 */
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ShieldCheck, ListChecks } from 'lucide-react';

/**
 * 单个检查项
 *
 * @property label 描述
 * @property checked 是否勾选
 */
interface Item {
  label: string;
  checked: boolean;
}

/**
 * 分组结构
 *
 * @property title 分组标题
 * @property items 检查项列表
 */
interface Group {
  title: string;
  items: Item[];
}

/**
 * 计算就绪度分数（勾选占比）
 *
 * @param groups 分组列表
 * @returns 0-100 分数
 */
function computeReadiness(groups: Group[]): number {
  const total = groups.reduce((acc, g) => acc + g.items.length, 0);
  const checked = groups.reduce((acc, g) => acc + g.items.filter(i => i.checked).length, 0);
  return total === 0 ? 0 : Math.round((checked / total) * 100);
}

/**
 * 交易纪律检查清单主组件
 *
 * @returns JSX.Element 检查清单
 */
export default function DisciplineChecklist(): JSX.Element {
  const [groups, setGroups] = useState<Group[]>([
    {
      title: '止损/止盈规则',
      items: [
        { label: '固定百分比止损已设定（8%-10%）', checked: false },
        { label: '支撑位止损规则明确', checked: false },
        { label: '分批止盈策略制定', checked: false }
      ]
    },
    {
      title: '仓位管理',
      items: [
        { label: '单只仓位上限（≤20%-30%）', checked: false },
        { label: '行业集中度控制（≤30%）', checked: false },
        { label: '整体仓位随环境动态控制', checked: false }
      ]
    },
    {
      title: '执行纪律',
      items: [
        { label: '使用条件单或预设执行方案', checked: false },
        { label: '明确“不能做”的负面清单', checked: false },
        { label: '计划化交易，避免临时决策', checked: false }
      ]
    }
  ]);

  const readiness = useMemo(() => computeReadiness(groups), [groups]);

  const toggle = (gi: number, ii: number) => {
    setGroups(prev => {
      const copy = [...prev];
      copy[gi] = {
        ...copy[gi],
        items: copy[gi].items.map((it, idx) => idx === ii ? { ...it, checked: !it.checked } : it)
      };
      return copy;
    });
  };

  return (
    <Card className="shadow-elegant border-border/60">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-accent" />
          <CardTitle className="text-base">交易纪律检查清单</CardTitle>
          <Badge variant="outline" className="ml-auto text-xs">就绪度</Badge>
        </div>
        <div className="mt-2">
          <Progress value={readiness} className="h-2" />
          <div className="mt-1 text-xs text-muted-foreground">当前纪律就绪度：{readiness}%</div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {groups.map((g, gi) => (
            <Card key={gi} className="border-border/40">
              <CardHeader className="py-3">
                <div className="flex items-center gap-2">
                  <ListChecks className="h-4 w-4 text-primary" />
                  <CardTitle className="text-sm">{g.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {g.items.map((it, ii) => (
                  <div key={ii} className="flex items-center gap-2">
                    <Checkbox checked={it.checked} onCheckedChange={() => toggle(gi, ii)} />
                    <span className="text-sm text-foreground/90">{it.label}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        <Separator className="my-4" />

        <div className="text-sm text-muted-foreground">
          提示：纪律就绪度≥80%再进入实战；遇到连续偏离计划的情况应暂停交易并复盘记录。
        </div>
      </CardContent>
    </Card>
  );
}

