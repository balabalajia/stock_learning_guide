import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Scale, ListChecks } from 'lucide-react';

/**
 * 价值投资选股标准对比组件
 * 展示定量筛选标准与定性评估标准的并列对比，帮助用户形成系统化认知
 *
 * @returns {JSX.Element} 标准对比可视化卡片
 */
export const ValueCriteriaComparison: React.FC = () => {
  const quantitative = [
    { label: '静态PE', value: '< 15倍（成熟行业）' },
    { label: '动态PE', value: '< 20倍（成长行业）' },
    { label: 'PEG', value: '< 1' },
    { label: 'PB', value: '< 2倍（一般）/ < 1.5倍（严格）' },
    { label: '股息收益率', value: '> 3%，分红稳定' },
    { label: 'ROE', value: '> 15%（连续3年）' },
    { label: '资产负债率', value: '< 50%' },
    { label: '营收增长率', value: '> 10%（近3年平均）' },
    { label: '净利润增长率', value: '> 15%' }
  ];

  const qualitative = [
    { label: '商业模式', value: '简单清晰、现金流强、轻资产优先' },
    { label: '竞争优势', value: '护城河明显，品牌/技术/规模优势' },
    { label: '管理层', value: '诚信可靠，战略清晰，资本配置优秀' },
    { label: '行业前景', value: '空间大、格局稳、政策友好、变革风险小' }
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scale className="h-5 w-5" /> 选股标准对比
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <div className="font-medium">定量筛选标准</div>
              <Badge variant="secondary">阈值</Badge>
            </div>
            <Separator className="mb-3" />
            <ul className="space-y-2 text-sm">
              {quantitative.map((q) => (
                <li key={q.label} className="flex items-center justify-between">
                  <span className="text-muted-foreground">{q.label}</span>
                  <span className="font-medium">{q.value}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-lg border">
            <div className="flex items-center justify-between mb-2">
              <div className="font-medium">定性评估标准</div>
              <Badge variant="outline">框架</Badge>
            </div>
            <Separator className="mb-3" />
            <ul className="space-y-3 text-sm">
              {qualitative.map((q) => (
                <li key={q.label} className="space-y-1">
                  <div className="text-muted-foreground">{q.label}</div>
                  <div className="font-medium">{q.value}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 rounded-lg border bg-muted/30">
          <div className="flex items-center gap-2 font-medium mb-2">
            <ListChecks className="h-4 w-4" /> 使用建议
          </div>
          <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
            <li>先定量筛选形成候选池，再进行定性筛选</li>
            <li>综合考虑行业差异与周期位置，避免机械套用阈值</li>
            <li>与历史估值区间和同业水平进行对标</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};