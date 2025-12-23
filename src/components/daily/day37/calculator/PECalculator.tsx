/**
 * PE计算器组件
 * 
 * 功能说明：
 * - 计算静态PE（基于上一年度每股收益）
 * - 计算动态PE（基于预期年度每股收益）
 * - 计算TTM PE（基于最近12个月每股收益）
 * - 提供详细的计算过程和结果解释
 * 
 * 教学目标：
 * - 理解不同PE指标的计算方法
 * - 掌握PE指标的实际应用
 * - 学会选择合适的PE指标进行分析
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, TrendingUp, BarChart3, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * PE计算结果接口
 */
interface PEResult {
  staticPE: number;
  dynamicPE: number;
  ttmPE: number;
  isValid: boolean;
  analysis: string;
}

/**
 * 季度收益数据接口
 */
interface QuarterlyEarnings {
  q1: number;
  q2: number;
  q3: number;
  q4: number;
}

/**
 * PE计算器主组件
 */
export const PECalculator: React.FC = () => {
  // 基础数据状态
  const [stockPrice, setStockPrice] = useState<string>('');
  const [lastYearEPS, setLastYearEPS] = useState<string>('');
  const [expectedEPS, setExpectedEPS] = useState<string>('');
  
  // TTM季度数据状态
  const [quarterlyEarnings, setQuarterlyEarnings] = useState<QuarterlyEarnings>({
    q1: 0,
    q2: 0,
    q3: 0,
    q4: 0
  });

  // 计算结果状态
  const [result, setResult] = useState<PEResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('calculator');

  /**
   * 计算PE指标
   * 根据输入的数据计算各种PE指标
   */
  const calculatePE = useCallback(() => {
    const price = parseFloat(stockPrice);
    const lastEPS = parseFloat(lastYearEPS);
    const futureEPS = parseFloat(expectedEPS);
    const ttmEPS = quarterlyEarnings.q1 + quarterlyEarnings.q2 + 
                   quarterlyEarnings.q3 + quarterlyEarnings.q4;

    // 数据验证
    if (isNaN(price) || price <= 0) {
      alert('请输入有效的股票价格');
      return;
    }

    if (isNaN(lastEPS) || lastEPS <= 0) {
      alert('请输入有效的上年度每股收益');
      return;
    }

    if (isNaN(futureEPS) || futureEPS <= 0) {
      alert('请输入有效的预期每股收益');
      return;
    }

    if (ttmEPS <= 0) {
      alert('请输入有效的季度收益数据');
      return;
    }

    // 计算各种PE
    const staticPE = price / lastEPS;
    const dynamicPE = price / futureEPS;
    const ttmPEValue = price / ttmEPS;

    // 生成分析结果
    const analysis = generateAnalysis(staticPE, dynamicPE, ttmPEValue, price, lastEPS, futureEPS, ttmEPS);

    setResult({
      staticPE,
      dynamicPE,
      ttmPE: ttmPEValue,
      isValid: true,
      analysis
    });

    setActiveTab('results');
  }, [stockPrice, lastYearEPS, expectedEPS, quarterlyEarnings]);

  /**
   * 生成PE分析结果
   */
  const generateAnalysis = (
    staticPE: number,
    dynamicPE: number,
    ttmPE: number,
    price: number,
    lastEPS: number,
    futureEPS: number,
    ttmEPS: number
  ): string => {
    const growthRate = ((futureEPS - lastEPS) / lastEPS * 100).toFixed(1);
    const ttmGrowthRate = ((ttmEPS - lastEPS) / lastEPS * 100).toFixed(1);

    return `
基于当前股价 ${price.toFixed(2)} 元的PE分析：

📊 PE计算结果：
• 静态PE：${staticPE.toFixed(2)}倍（基于上年度EPS ${lastEPS.toFixed(2)}元）
• 动态PE：${dynamicPE.toFixed(2)}倍（基于预期EPS ${futureEPS.toFixed(2)}元）
• TTM PE：${ttmPE.toFixed(2)}倍（基于TTM EPS ${ttmEPS.toFixed(2)}元）

📈 成长性分析：
• 预期增长率：${growthRate}%
• TTM增长率：${ttmGrowthRate}%

💡 指标解读：
${staticPE < dynamicPE ? 
  '• 动态PE低于静态PE，表明公司盈利预期向好' : 
  '• 动态PE高于静态PE，表明公司盈利预期下滑'}
${ttmPE < staticPE ? 
  '• TTM PE低于静态PE，表明最近12个月盈利改善' : 
  '• TTM PE高于静态PE，表明最近12个月盈利下滑'}

🎯 投资建议：
${Math.min(staticPE, dynamicPE, ttmPE) < 15 ? 
  '• PE水平相对较低，可能存在投资机会' : 
  '• PE水平相对较高，需谨慎评估投资价值'}
    `.trim();
  };

  /**
   * 重置所有数据
   */
  const resetCalculator = () => {
    setStockPrice('');
    setLastYearEPS('');
    setExpectedEPS('');
    setQuarterlyEarnings({ q1: 0, q2: 0, q3: 0, q4: 0 });
    setResult(null);
    setActiveTab('calculator');
  };

  /**
   * 更新季度收益数据
   */
  const updateQuarterlyEarnings = (quarter: keyof QuarterlyEarnings, value: string) => {
    const numValue = parseFloat(value) || 0;
    setQuarterlyEarnings(prev => ({
      ...prev,
      [quarter]: numValue
    }));
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          PE计算器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          计算静态PE、动态PE、TTM PE，理解不同PE指标的含义和应用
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
              {/* 基础数据输入 */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  基础数据
                </h3>
                
                <div className="space-y-2">
                  <Label htmlFor="stockPrice">当前股价（元）</Label>
                  <Input
                    id="stockPrice"
                    type="number"
                    step="0.01"
                    placeholder="请输入当前股价"
                    value={stockPrice}
                    onChange={(e) => setStockPrice(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastYearEPS">上年度每股收益（元）</Label>
                  <Input
                    id="lastYearEPS"
                    type="number"
                    step="0.01"
                    placeholder="请输入上年度EPS"
                    value={lastYearEPS}
                    onChange={(e) => setLastYearEPS(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expectedEPS">预期年度每股收益（元）</Label>
                  <Input
                    id="expectedEPS"
                    type="number"
                    step="0.01"
                    placeholder="请输入预期EPS"
                    value={expectedEPS}
                    onChange={(e) => setExpectedEPS(e.target.value)}
                  />
                </div>
              </div>

              {/* TTM季度数据输入 */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  TTM季度数据
                </h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="q1">Q1每股收益（元）</Label>
                    <Input
                      id="q1"
                      type="number"
                      step="0.01"
                      placeholder="Q1 EPS"
                      value={quarterlyEarnings.q1 || ''}
                      onChange={(e) => updateQuarterlyEarnings('q1', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="q2">Q2每股收益（元）</Label>
                    <Input
                      id="q2"
                      type="number"
                      step="0.01"
                      placeholder="Q2 EPS"
                      value={quarterlyEarnings.q2 || ''}
                      onChange={(e) => updateQuarterlyEarnings('q2', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="q3">Q3每股收益（元）</Label>
                    <Input
                      id="q3"
                      type="number"
                      step="0.01"
                      placeholder="Q3 EPS"
                      value={quarterlyEarnings.q3 || ''}
                      onChange={(e) => updateQuarterlyEarnings('q3', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="q4">Q4每股收益（元）</Label>
                    <Input
                      id="q4"
                      type="number"
                      step="0.01"
                      placeholder="Q4 EPS"
                      value={quarterlyEarnings.q4 || ''}
                      onChange={(e) => updateQuarterlyEarnings('q4', e.target.value)}
                    />
                  </div>
                </div>

                <div className="text-sm text-muted-foreground">
                  TTM EPS = {(quarterlyEarnings.q1 + quarterlyEarnings.q2 + 
                             quarterlyEarnings.q3 + quarterlyEarnings.q4).toFixed(2)} 元
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button onClick={calculatePE} className="flex-1">
                <Calculator className="h-4 w-4 mr-2" />
                计算PE指标
              </Button>
              <Button variant="outline" onClick={resetCalculator}>
                重置
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {result && (
              <div className="space-y-6">
                {/* PE结果展示 */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {result.staticPE.toFixed(2)}倍
                        </div>
                        <div className="text-sm text-muted-foreground">静态PE</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          基于上年度收益
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {result.dynamicPE.toFixed(2)}倍
                        </div>
                        <div className="text-sm text-muted-foreground">动态PE</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          基于预期收益
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {result.ttmPE.toFixed(2)}倍
                        </div>
                        <div className="text-sm text-muted-foreground">TTM PE</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          基于TTM收益
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* 详细分析 */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">详细分析</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="whitespace-pre-wrap text-sm leading-relaxed">
                      {result.analysis}
                    </pre>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="guide" className="space-y-6">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5" />
                    PE指标说明
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-blue-600">静态PE</h4>
                    <p className="text-sm text-muted-foreground">
                      基于上一年度每股收益计算，数据稳定可靠，适合成熟企业分析
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      计算公式：当前股价 ÷ 上年度每股收益
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-green-600">动态PE</h4>
                    <p className="text-sm text-muted-foreground">
                      基于预期年度每股收益计算，具有前瞻性，但存在预测不确定性
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      计算公式：当前股价 ÷ 预期年度每股收益
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-purple-600">TTM PE</h4>
                    <p className="text-sm text-muted-foreground">
                      基于最近12个月每股收益计算，数据最新且真实，消除季节性波动
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      计算公式：当前股价 ÷ 最近4个季度每股收益之和
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>使用建议</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm space-y-2">
                    <p>• <strong>成熟企业</strong>：重点关注静态PE和TTM PE</p>
                    <p>• <strong>成长企业</strong>：重点关注动态PE和PEG指标</p>
                    <p>• <strong>周期企业</strong>：避免在周期高点使用PE估值</p>
                    <p>• <strong>亏损企业</strong>：PE指标失效，需使用其他估值方法</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};