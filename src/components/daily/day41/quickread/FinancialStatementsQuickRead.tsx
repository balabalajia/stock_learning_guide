import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Layers, LineChart, Wallet } from 'lucide-react';

/**
 * 财务三表速读组件
 * 提供资产负债表、利润表、现金流量表的结构化速读视图
 * 通过标签页快速切换不同报表的关键关注点
 *
 * @returns JSX.Element 三表速读可视化卡片
 */
export const FinancialStatementsQuickRead: React.FC = () => {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" /> 三表速读框架
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="balance" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="balance" className="flex items-center gap-2">
              <Layers className="h-4 w-4" /> 资产负债表
            </TabsTrigger>
            <TabsTrigger value="income" className="flex items-center gap-2">
              <LineChart className="h-4 w-4" /> 利润表
            </TabsTrigger>
            <TabsTrigger value="cash" className="flex items-center gap-2">
              <Wallet className="h-4 w-4" /> 现金流量表
            </TabsTrigger>
          </TabsList>

          <TabsContent value="balance" className="space-y-4">
            <div className="p-4 rounded-lg border">
              <div className="font-medium mb-2">结构与安全性</div>
              <ul className="list-disc pl-6 text-sm space-y-1">
                <li>基本关系：资产 = 负债 + 所有者权益</li>
                <li>关键科目：货币资金、应收账款、存货、在建工程、长期借款、应付账款、预收款项、少数股东权益</li>
                <li>流动性：流动资产/流动负债是否充足（流动比率、速动比率）</li>
                <li>杠杆水平：资产负债率、长期负债占比</li>
                <li>质量变化：应收账款与存货异常增长可能是风险信号</li>
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="income" className="space-y-4">
            <div className="p-4 rounded-lg border">
              <div className="font-medium mb-2">增长与盈利质量</div>
              <ul className="list-disc pl-6 text-sm space-y-1">
                <li>核心指标：营业收入、毛利率、期间费用率、营业利润、净利润、净利率</li>
                <li>剔除影响：非经常性损益应与主营盈利分开评估</li>
                <li>观察方式：同比/环比变化，毛利率与费用率的协同变化</li>
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="cash" className="space-y-4">
            <div className="p-4 rounded-lg border">
              <div className="font-medium mb-2">真实现金能力</div>
              <ul className="list-disc pl-6 text-sm space-y-1">
                <li>三大现金流：经营、投资、筹资</li>
                <li>匹配检验：经营现金流净额是否与净利润匹配</li>
                <li>稳定性：连续正的经营现金流优于依赖筹资现金维持</li>
                <li>自由现金流：经营现金流净额 - 资本开支（购建固定资产等）</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
