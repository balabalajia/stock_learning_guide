/**
 * ROE计算器组件
 * 
 * 功能说明：
 * - 根据净利润与平均净资产计算ROE（净资产收益率）
 * - 支持期初/期末净资产自动计算平均净资产
 * - 提供计算结果的解释与投资建议
 * 
 * 教学目标：
 * - 理解ROE的定义与计算公式
 * - 掌握ROE的判断标准与投资应用
 * - 区分一次性因素与可持续经营对ROE的影响
 */
import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, TrendingUp, Info } from 'lucide-react';

/**
 * 计算结果接口
 */
interface ROEResult {
  averageEquity: number;
  roePercent: number;
  interpretation: string;
  suggestion: string;
}

/**
 * ROE计算器主组件
 */
export const ROECalculator: React.FC = () => {
  // 输入数据
  const [netIncome, setNetIncome] = useState<string>(''); // 归母净利润（元）
  const [beginEquity, setBeginEquity] = useState<string>(''); // 期初净资产（元）
  const [endEquity, setEndEquity] = useState<string>(''); // 期末净资产（元）
  const [manualAverageEquity, setManualAverageEquity] = useState<string>(''); // 手动平均净资产（可选）

  // 结果状态
  const [result, setResult] = useState<ROEResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('calculator');

  /**
   * 计算ROE
   * ROE = 净利润 / 平均净资产
   */
  const calculateROE = useCallback(() => {
    const income = parseFloat(netIncome);
    const begin = parseFloat(beginEquity);
    const end = parseFloat(endEquity);
    const manualAvg = parseFloat(manualAverageEquity);

    if (isNaN(income) || income <= 0) {
      alert('请输入有效的归母净利润（元）');
      return;
    }

    let avgEquity: number | null = null;
    if (!isNaN(manualAvg) && manualAvg > 0) {
      avgEquity = manualAvg;
    } else {
      if (isNaN(begin) || begin <= 0 || isNaN(end) || end <= 0) {
        alert('请输入有效的期初/期末净资产，或直接填写手动平均净资产');
        return;
      }
      avgEquity = (begin + end) / 2;
    }

    if (!avgEquity || avgEquity <= 0) {
      alert('平均净资产无效');
      return;
    }

    const roePercent = (income / avgEquity) * 100; // 转换为百分比

    // 生成解释与建议
    const interpretation = generateInterpretation(roePercent);
    const suggestion = generateSuggestion(roePercent);

    setResult({
      averageEquity: avgEquity,
      roePercent,
      interpretation,
      suggestion,
    });

    setActiveTab('results');
  }, [netIncome, beginEquity, endEquity, manualAverageEquity]);

  /**
   * 生成结果解释
   */
  const generateInterpretation = (roe: number): string => {
    let grade = '';
    if (roe >= 20) grade = '极佳（世界级优秀企业）';
    else if (roe >= 15) grade = '优秀（具备显著竞争优势）';
    else if (roe >= 10) grade = '良好（稳健型企业）';
    else if (roe >= 5) grade = '一般（需关注盈利质量）';
    else grade = '较弱（谨慎评估投资价值）';

    return `
ROE为${roe.toFixed(2)}%，评级：${grade}。
ROE反映股东权益的收益能力，数值越高通常意味着资本使用效率越好。
需要结合盈利质量、负债结构与持续性进行综合判断。`.trim();
  };

  /**
   * 生成投资建议
   */
  const generateSuggestion = (roe: number): string => {
    if (roe >= 15) {
      return '建议在合理估值范围内积极关注与配置，重点考察持续性与现金流匹配情况。';
    }
    if (roe >= 10) {
      return '可适量配置，结合行业对比与盈利质量评估综合判断。';
    }
    if (roe >= 5) {
      return '谨慎参与，关注ROE改善的动力（盈利改善、周转效率提升或杠杆变化）。';
    }
    return '不建议投入，除非有明确的改善催化与安全边际。';
  };

  /**
   * 重置表单
   */
  const resetCalculator = () => {
    setNetIncome('');
    setBeginEquity('');
    setEndEquity('');
    setManualAverageEquity('');
    setResult(null);
    setActiveTab('calculator');
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          ROE计算器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          ROE = 净利润 / 平均净资产，用于衡量股东权益的收益能力
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calculator">数据输入</TabsTrigger>
            <TabsTrigger value="results" disabled={!result}>计算结果</TabsTrigger>
            <TabsTrigger value="guide">使用指南</TabsTrigger>
          </TabsList>

          <TabsContent value="calculator" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 净利润输入 */}
              <div className="space-y-2">
                <Label htmlFor="netIncome">归母净利润（元）</Label>
                <Input
                  id="netIncome"
                  type="number"
                  step="0.01"
                  placeholder="请输入归母净利润"
                  value={netIncome}
                  onChange={(e) => setNetIncome(e.target.value)}
                />
              </div>

              {/* 手动平均净资产（可选） */}
              <div className="space-y-2">
                <Label htmlFor="avgEquity">平均净资产（元，选填）</Label>
                <Input
                  id="avgEquity"
                  type="number"
                  step="0.01"
                  placeholder="如无则留空，系统将用期初/期末均值"
                  value={manualAverageEquity}
                  onChange={(e) => setManualAverageEquity(e.target.value)}
                />
              </div>

              {/* 期初净资产 */}
              <div className="space-y-2">
                <Label htmlFor="beginEquity">期初净资产（元）</Label>
                <Input
                  id="beginEquity"
                  type="number"
                  step="0.01"
                  placeholder="请输入期初净资产"
                  value={beginEquity}
                  onChange={(e) => setBeginEquity(e.target.value)}
                />
              </div>

              {/* 期末净资产 */}
              <div className="space-y-2">
                <Label htmlFor="endEquity">期末净资产（元）</Label>
                <Input
                  id="endEquity"
                  type="number"
                  step="0.01"
                  placeholder="请输入期末净资产"
                  value={endEquity}
                  onChange={(e) => setEndEquity(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={calculateROE} className="flex-1">
                计算ROE
              </Button>
              <Button variant="outline" onClick={resetCalculator}>重置</Button>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            {result && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-muted flex flex-col">
                    <span className="text-sm text-muted-foreground">平均净资产</span>
                    <span className="text-xl font-semibold">{result.averageEquity.toFixed(2)} 元</span>
                  </div>
                  <div className="p-4 rounded-lg bg-muted flex flex-col">
                    <span className="text-sm text-muted-foreground">ROE</span>
                    <span className="text-xl font-semibold text-primary">{result.roePercent.toFixed(2)}%</span>
                  </div>
                  <div className="p-4 rounded-lg bg-muted flex flex-col">
                    <span className="text-sm text-muted-foreground">判断等级</span>
                    <span className="text-xl font-semibold">
                      {result.roePercent >= 20 ? '极佳' : result.roePercent >= 15 ? '优秀' : result.roePercent >= 10 ? '良好' : result.roePercent >= 5 ? '一般' : '较弱'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" /> 结果解读
                  </h3>
                  <p className="text-sm whitespace-pre-line">{result.interpretation}</p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Info className="h-4 w-4" /> 投资建议
                  </h3>
                  <p className="text-sm">{result.suggestion}</p>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="guide" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">使用说明</h3>
              <ul className="list-disc pl-5 text-sm space-y-1">
                <li>ROE用于衡量股东权益收益能力，常用于评估企业盈利质量与资本效率</li>
                <li>如已知平均净资产，可直接填写；否则使用期初/期末净资产的均值</li>
                <li>注意剔除一次性损益对净利润的影响，更能反映可持续经营能力</li>
                <li>应结合ROE的稳定性、现金流与杠杆情况进行综合评估</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};