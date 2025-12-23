/**
 * 盈利能力行业对比组件
 *
 * 组件目标：
 * - 对比多个行业或公司在毛利率/净利率/费用率上的差异
 * - 帮助学习者形成“同业比较”的分析习惯
 *
 * 交互：
 * - 可增删公司条目、输入各项指标，实时显示对比条形图与结论摘要
 */
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BarChart2 } from 'lucide-react';

/**
 * 公司对比条目结构
 */
interface CompanyRow {
  id: string;
  name: string;
  revenue: number; // 营收（亿元）
  grossProfit: number; // 毛利润（亿元）
  netProfit: number; // 净利润（亿元）
  sellingExp: number; // 销售费用（亿元）
  adminExp: number; // 管理费用（亿元）
  rdExp: number; // 研发费用（亿元）
}

/**
 * 简单ID生成器
 */
function uid() {
  return Math.random().toString(36).slice(2, 10);
}

/**
 * ProfitabilityComparison 主组件
 * 展示行业/公司盈利能力的横向对比
 */
export const ProfitabilityComparison: React.FC = () => {
  const [rows, setRows] = useState<CompanyRow[]>([
    { id: uid(), name: 'A-消费', revenue: 120, grossProfit: 60, netProfit: 18, sellingExp: 12, adminExp: 8, rdExp: 4 },
    { id: uid(), name: 'B-软件', revenue: 90, grossProfit: 54, netProfit: 20, sellingExp: 10, adminExp: 6, rdExp: 12 },
    { id: uid(), name: 'C-制造', revenue: 150, grossProfit: 30, netProfit: 6, sellingExp: 6, adminExp: 10, rdExp: 8 },
  ]);

  const metrics = useMemo(() => {
    return rows.map(r => {
      const grossMargin = r.revenue > 0 ? r.grossProfit / r.revenue : 0;
      const netMargin = r.revenue > 0 ? r.netProfit / r.revenue : 0;
      const feeRate = r.revenue > 0 ? (r.sellingExp + r.adminExp + r.rdExp) / r.revenue : 0;
      return { id: r.id, name: r.name, grossMargin, netMargin, feeRate };
    });
  }, [rows]);

  const addRow = () => {
    setRows(prev => ([...prev, { id: uid(), name: '新公司', revenue: 100, grossProfit: 40, netProfit: 10, sellingExp: 10, adminExp: 6, rdExp: 6 }]));
  };

  const updateRow = (id: string, patch: Partial<CompanyRow>) => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, ...patch } : r));
  };

  const removeRow = (id: string) => {
    setRows(prev => prev.filter(r => r.id !== id));
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart2 className="h-5 w-5" /> 盈利能力行业对比
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 输入区 */}
        <ScrollArea className="w-full">
          <div className="space-y-4">
            {rows.map(r => (
              <div key={r.id} className="grid grid-cols-1 lg:grid-cols-7 gap-2 border p-3 rounded-md">
                <div className="space-y-2">
                  <Label>名称</Label>
                  <Input value={r.name} onChange={(e) => updateRow(r.id, { name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>营收</Label>
                  <Input type="number" value={r.revenue} onChange={(e) => updateRow(r.id, { revenue: parseFloat(e.target.value || '0') })} />
                </div>
                <div className="space-y-2">
                  <Label>毛利润</Label>
                  <Input type="number" value={r.grossProfit} onChange={(e) => updateRow(r.id, { grossProfit: parseFloat(e.target.value || '0') })} />
                </div>
                <div className="space-y-2">
                  <Label>净利润</Label>
                  <Input type="number" value={r.netProfit} onChange={(e) => updateRow(r.id, { netProfit: parseFloat(e.target.value || '0') })} />
                </div>
                <div className="space-y-2">
                  <Label>销售费</Label>
                  <Input type="number" value={r.sellingExp} onChange={(e) => updateRow(r.id, { sellingExp: parseFloat(e.target.value || '0') })} />
                </div>
                <div className="space-y-2">
                  <Label>管理费</Label>
                  <Input type="number" value={r.adminExp} onChange={(e) => updateRow(r.id, { adminExp: parseFloat(e.target.value || '0') })} />
                </div>
                <div className="space-y-2">
                  <Label>研发费</Label>
                  <Input type="number" value={r.rdExp} onChange={(e) => updateRow(r.id, { rdExp: parseFloat(e.target.value || '0') })} />
                </div>
                <div className="flex items-end gap-2">
                  <Button variant="secondary" onClick={() => removeRow(r.id)}>移除</Button>
                </div>
              </div>
            ))}
            <Button onClick={addRow}>新增公司</Button>
          </div>
        </ScrollArea>

        {/* 对比条形图（纯CSS简易实现，避免引入额外图表库） */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {['grossMargin', 'netMargin', 'feeRate'].map((key) => (
              <div key={key} className="p-4 rounded-lg border">
                <div className="font-medium mb-2">
                  {key === 'grossMargin' ? '毛利率对比' : key === 'netMargin' ? '净利率对比' : '费用率对比'}
                </div>
                <div className="space-y-2">
                  {metrics.map(m => (
                    <div key={m.id} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>{m.name}</span>
                        <span>{(m[key as keyof typeof m] as number * 100).toFixed(1)}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded">
                        <div className="h-2 rounded bg-primary" style={{ width: `${(m[key as keyof typeof m] as number) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 结论摘要 */}
        <div className="p-4 rounded-lg bg-muted">
          <div className="font-medium mb-2">分析摘要</div>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>毛利率越高，说明产品/服务的定价能力或成本控制更优（结合行业属性判断合理性）。</li>
            <li>净利率受期间费用与税负影响较大，需结合费用率与税率综合评估。</li>
            <li>费用率结构不同，背后反映战略选择：高研发（软件/医药）、高销售（快消）、高管理（重资产治理）。</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};