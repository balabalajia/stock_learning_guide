/**
 * 文件概述（2025-11-14）
 *
 * 投资计划生成器（PlanBuilder）：
 * - 引导式表单收集关键字段，生成结构化的计划文本
 * - 支持复制输出，便于记录体系与执行纪律落地
 */
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { FileText } from 'lucide-react';

/**
 * 计划字段
 *
 * @property symbol 标的
 * @property logic 投资逻辑
 * @property buildPlan 建仓计划
 * @property target 目标价
 * @property stop 止损位
 * @property horizon 持有期限
 * @property risk 风险评估
 */
interface PlanFields {
  symbol: string;
  logic: string;
  buildPlan: string;
  target: string;
  stop: string;
  horizon: string;
  risk: string;
}

/**
 * 生成结构化计划文本
 *
 * @param f 计划字段
 * @returns 文本
 */
function generatePlan(f: PlanFields): string {
  return [
    '投资计划：',
    `- 标的：${f.symbol}`,
    `- 投资逻辑：${f.logic}`,
    `- 建仓计划：${f.buildPlan}`,
    `- 目标价：${f.target}`,
    `- 止损位：${f.stop}`,
    `- 持有期限：${f.horizon}`,
    `- 风险评估：${f.risk}`
  ].join('\n');
}

/**
 * 投资计划生成器主组件
 *
 * @returns JSX.Element 计划生成器
 */
export default function PlanBuilder(): JSX.Element {
  const [fields, setFields] = useState<PlanFields>({
    symbol: '消费龙头A',
    logic: 'ROE高且稳定，现金质量优秀，估值处合理区间',
    buildPlan: '三段式建仓（30%/30%/40%），重要均线附近加仓',
    target: '目标涨幅25%，结合三年复合增长率与PE',
    stop: '固定止损8%，跌破60日均线且3日不收复清仓',
    horizon: '6-12个月',
    risk: '需求疲软与竞争加剧风险；保持现金仓位应对调整'
  });

  const output = useMemo(() => generatePlan(fields), [fields]);

  const copy = async () => {
    await navigator.clipboard.writeText(output);
  };

  return (
    <Card className="shadow-elegant border-border/60">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-accent" />
          <CardTitle className="text-base">投资计划生成器</CardTitle>
          <Badge variant="outline" className="ml-auto text-xs">模板输出</Badge>
        </div>
        <div className="mt-1 text-sm text-muted-foreground">
          按模板填写关键字段，生成结构化文本用于记录与执行。
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Input placeholder="标的" value={fields.symbol} onChange={(e) => setFields({ ...fields, symbol: e.target.value })} />
            <Textarea rows={3} placeholder="投资逻辑" value={fields.logic} onChange={(e) => setFields({ ...fields, logic: e.target.value })} />
            <Textarea rows={3} placeholder="建仓计划" value={fields.buildPlan} onChange={(e) => setFields({ ...fields, buildPlan: e.target.value })} />
            <Input placeholder="目标价/目标涨幅" value={fields.target} onChange={(e) => setFields({ ...fields, target: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Input placeholder="止损位" value={fields.stop} onChange={(e) => setFields({ ...fields, stop: e.target.value })} />
            <Input placeholder="持有期限" value={fields.horizon} onChange={(e) => setFields({ ...fields, horizon: e.target.value })} />
            <Textarea rows={4} placeholder="风险评估" value={fields.risk} onChange={(e) => setFields({ ...fields, risk: e.target.value })} />
          </div>
        </div>

        <Separator className="my-4" />

        <div className="space-y-2">
          <div className="text-sm font-medium">计划文本</div>
          <pre className="p-3 bg-muted rounded-md text-sm whitespace-pre-wrap">{output}</pre>
          <div className="flex justify-end">
            <Button variant="secondary" onClick={copy}>复制到剪贴板</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

