/**
 * 文件概述（2025-11-14）
 *
 * 第二阶段总结仪表盘（PhaseSummaryDashboard）：
 * - 将第48天的核心内容（技术分析、基本面分析、复盘框架、实战准备）以分区卡片进行可视化总结
 * - 提供直观的分值与提示，帮助用户快速建立综合分析思维
 * - 遵循项目设计与开发规范，统一使用通用UI组件与样式体系
 */
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { TrendingUp, BarChart3, ClipboardList, ShieldCheck } from 'lucide-react';

/**
 * 仪表盘分区数据结构
 *
 * @property title 分区标题
 * @property icon  分区图标组件
 * @property score 分区评分（0-100），用于进度条可视化
 * @property items 关键要点条目
 */
interface SectionData {
  title: string;
  icon: React.ElementType;
  score: number;
  items: { label: string; hint?: string }[];
}

/**
 * 生成标准化分区卡片
 *
 * @param section 分区数据
 * @returns JSX.Element 分区卡片
 */
function SectionCard({ section }: { section: SectionData }): JSX.Element {
  const Icon = section.icon;
  return (
    <Card className="shadow-elegant border-border/60 bg-gradient-subtle">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-md bg-accent-light/20">
            <Icon className="h-4 w-4 text-accent" />
          </div>
          <CardTitle className="text-base">{section.title}</CardTitle>
          <Badge variant="outline" className="ml-auto text-xs">阶段评分</Badge>
        </div>
        <div className="mt-2">
          <Progress value={section.score} className="h-2" />
          <div className="mt-1 text-xs text-muted-foreground">综合掌握度：{section.score}%</div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {section.items.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/70 mt-2" />
            <div className="text-sm">
              <span className="font-medium text-foreground/90">{item.label}</span>
              {item.hint && (
                <span className="ml-2 text-muted-foreground">{item.hint}</span>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

/**
 * 第二阶段总结仪表盘主体组件
 *
 * 组件职责：
 * - 聚合并展示四个核心分区的可视化总结
 * - 保持布局与样式的一致性与信息密度的平衡
 *
 * @returns JSX.Element 第二阶段总结仪表盘
 */
export default function PhaseSummaryDashboard(): JSX.Element {
  const sections: SectionData[] = [
    {
      title: '技术分析要点',
      icon: TrendingUp,
      score: 85,
      items: [
        { label: '趋势与均线：20/60日均线、多头排列与支撑' },
        { label: '形态与量能：箱体突破需放量、量价背离警惕' },
        { label: '指标协同：MACD/RSI/KDJ同向更可靠，周期结合' }
      ]
    },
    {
      title: '基本面分析要点',
      icon: BarChart3,
      score: 88,
      items: [
        { label: '三表一致性：现金流匹配利润，增长同步' },
        { label: '估值与盈利：PE/PB与ROE联动，PEG<1更优' },
        { label: '杜邦分解：净利率/周转率优于单纯杠杆' }
      ]
    },
    {
      title: '选股练习复盘',
      icon: ClipboardList,
      score: 80,
      items: [
        { label: '定量维度：ROE/PE/PB/现金质量达标检查' },
        { label: '对比维度：同业横向与历史纵向结合' },
        { label: '决策一致性：避免情绪化与标准漂移' }
      ]
    },
    {
      title: '实战准备清单',
      icon: ShieldCheck,
      score: 90,
      items: [
        { label: '止盈止损：固定/趋势/目标三类策略' },
        { label: '建仓与仓位：分批与集中度控制' },
        { label: '记录与复盘：模板+周期安排形成闭环' }
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {sections.map((section, idx) => (
        <SectionCard key={idx} section={section} />
      ))}
      <div className="md:col-span-2">
        <Card className="border-border/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">综合建议</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>
                结合技术与基本面双维度，优先选择处于成长期或稳定成熟期的行业龙头，
                在估值合理区间内分批建仓，并以记录与复盘形成纪律化闭环。
              </p>
              <Separator className="my-2" />
              <p>执行要点：明确止损、计划化交易、避免追涨杀跌与过度交易。</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

