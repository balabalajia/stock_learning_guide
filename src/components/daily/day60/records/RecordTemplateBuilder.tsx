import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ClipboardList, FileText, Copy } from 'lucide-react';

/**
 * 交易记录模板构建器（RecordTemplateBuilder）
 *
 * 功能说明：
 * - 基于 Day60 文档的“六大类 × 核心字段”设计，提供结构化记录模板
 * - 支持一键复制示例模板，便于用户落地执行与复盘
 * - 用分组卡片与徽章呈现字段分类，使内容更直观
 *
 * @returns JSX.Element 记录模板卡片
 */
export const RecordTemplateBuilder: React.FC = () => {
  const template = `【交易日志】\n日期：2025-01-01\n标的：示例股票（000001）\n操作：买入\n价格：10.00元\n数量：100股\n金额：1,000元\n\n【买入理由】\n1. 基本面：业绩同比+15%\n2. 技术面：突破60日均线\n3. 资金面：板块资金净流入\n\n【风险评估】\n1. 行业政策风险：中性\n2. 估值水平：行业分位60%\n3. 技术风险：短期涨幅较大\n\n【预期目标】\n目标价：11.50（+15%）\n止损价：9.20（-8%）\n持有周期：30天\n\n【执行评估】\n决策质量：\n执行质量：\n结果分析：\n经验总结：`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(template);
      window.alert('已复制记录模板到剪贴板');
    } catch {
      window.alert('复制失败，请手动选择文本复制');
    }
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-primary" />
          交易记录模板
          <Badge variant="outline" className="ml-2">六大类别</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">基本信息 × 交易信息 × 策略信息 × 预期信息 × 结果信息 × 复盘信息</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 字段分组展示 */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">基本信息</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>日期、标的代码、名称、所属行业</li>
              <li>唯一交易ID（可选）</li>
            </ul>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">交易信息</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>操作类型（买/卖）、价格、数量、金额</li>
              <li>仓位占比与集中度提醒</li>
            </ul>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">策略信息</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>买/卖理由、触发信号、否决项检查结果</li>
              <li>环境/板块/资金配合简述</li>
            </ul>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">预期信息</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>目标价、止损价、持有周期、预期收益</li>
              <li>关键假设与风险提示</li>
            </ul>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">结果信息</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>实际卖出价/止损价、持有天数、实际收益</li>
              <li>滑点、执行质量记录</li>
            </ul>
          </div>
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">复盘信息</span>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>决策质量评分、改进建议、经验总结</li>
              <li>版本迭代与变更要点</li>
            </ul>
          </div>
        </div>

        {/* 模板与复制按钮 */}
        <div className="p-4 border rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Copy className="w-4 h-4 text-primary" />
            <span className="font-medium">一键复制模板</span>
            <Badge variant="outline" className="ml-2">便于落地</Badge>
          </div>
          <pre className="text-xs p-3 bg-muted rounded-md overflow-x-auto whitespace-pre-wrap">{template}</pre>
          <div className="mt-3">
            <Button onClick={handleCopy}>复制到剪贴板</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

