import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { ListChecks, ClipboardList, RefreshCw, FileText } from 'lucide-react';

/**
 * ExecutionFrameworkChecklist
 * 
 * 功能：
 * - 将文档中的“执行框架”拆解为可勾选的清单：区间、触发、再平衡、记录与复盘
 * - 强调纪律化流程，辅助形成可执行的标准作业
 * 
 * 输入参数：无（内部状态保存勾选）
 * 返回值：JSX.Element（执行框架清单卡片）
 */
export const ExecutionFrameworkChecklist: React.FC = () => {
  const [checks, setChecks] = useState<Record<string, boolean>>({});

  /**
   * 切换勾选状态
   * @param key - 项键
   */
  const toggle = (key: string): void => {
    setChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  /**
   * 渲染清单项
   * @param key - 键
   * @param label - 文案
   * @param icon - 图标
   */
  const Item = ({ keyName, label, icon }: { keyName: string; label: string; icon?: React.ReactNode }) => (
    <div className="flex items-center gap-3 p-2 rounded-md border bg-background">
      <Checkbox checked={!!checks[keyName]} onCheckedChange={() => toggle(keyName)} />
      {icon}
      <span className="text-sm">{label}</span>
    </div>
  );

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-primary" />
            <CardTitle>现金管理执行框架清单</CardTitle>
          </div>
          <Badge variant="outline" className="text-xs">区间 · 触发 · 再平衡 · 记录</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 区间设置 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium"><ClipboardList className="w-4 h-4 text-emerald-600" />区间</div>
          <Item keyName="range-define" label="已根据风险偏好设定基础现金区间（下限/上限）" />
          <Item keyName="range-exception" label="已制定例外处理与恢复机制（时间表/条件）" />
        </div>

        <Separator />

        {/* 触发规则 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium"><RefreshCw className="w-4 h-4 text-cyan-600" />触发</div>
          <Item keyName="trigger-tech" label="技术面触发条件（趋势/超买超卖/量价异常）已设定" />
          <Item keyName="trigger-funda" label="基本面触发条件（宏观/政策/估值极值）已设定" />
          <Item keyName="trigger-event" label="事件驱动触发（系统性/行业/个股事件）已设定" />
        </div>

        <Separator />

        {/* 再平衡 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium"><RefreshCw className="w-4 h-4 text-indigo-600" />再平衡</div>
          <Item keyName="rebalance-regular" label="已设定月度/季度再平衡检查与调整流程" />
          <Item keyName="rebalance-threshold" label="已设定触发式再平衡偏离阈值（如±5%）" />
          <Item keyName="rebalance-execution" label="已设定小/中/大幅偏离的分批执行策略" />
        </div>

        <Separator />

        {/* 记录与复盘 */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium"><FileText className="w-4 h-4 text-orange-600" />记录与复盘</div>
          <Item keyName="record-template" label="已建立标准化记录模板（日期/比例/原因/预期/操作）" />
          <Item keyName="review-weekly" label="已设定周/月/季复盘流程与绩效指标" />
        </div>
      </CardContent>
    </Card>
  );
};

export default ExecutionFrameworkChecklist;
