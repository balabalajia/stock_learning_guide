/**
 * 杜邦分析器组件
 * 
 * 功能说明：
 * - 通过杜邦分析法分解ROE：ROE = 净利率 × 总资产周转率 × 权益乘数
 * - 提供各因子敏感性分析，帮助识别提升ROE的主要驱动项
 * - 输出综合评价与改进建议
 * 
 * 教学目标：
 * - 掌握杜邦分析法的核心公式与含义
 * - 能够区分利润率、周转效率与杠杆对ROE的不同影响
 * - 学会结合企业实际情况制定改进方案
 */
import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Target, BarChart3, Calculator, Info } from 'lucide-react';

/**
 * 杜邦分析结果接口
 */
interface DuPontResult {
  netMargin: number; // 净利率（%）
  assetTurnover: number; // 总资产周转率（次）
  equityMultiplier: number; // 权益乘数（倍）
  roePercent: number; // ROE（%）
  dominantFactor: 'margin' | 'turnover' | 'leverage'; // 主要驱动因子
  evaluation: string; // 评价结论
  suggestion: string; // 改进建议
}

/**
 * 杜邦分析主组件
 */
export const DuPontAnalyzer: React.FC = () => {
  const [netMargin, setNetMargin] = useState<string>('');
  const [assetTurnover, setAssetTurnover] = useState<string>('');
  const [equityMultiplier, setEquityMultiplier] = useState<string>('');
  const [result, setResult] = useState<DuPontResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('analyzer');

  /**
   * 执行杜邦分析
   */
  const analyze = useCallback(() => {
    const margin = parseFloat(netMargin); // 百分比
    const turnover = parseFloat(assetTurnover);
    const leverage = parseFloat(equityMultiplier);

    if (isNaN(margin) || margin <= 0) {
      alert('请输入有效的净利率（%）');
      return;
    }
    if (isNaN(turnover) || turnover <= 0) {
      alert('请输入有效的总资产周转率（次）');
      return;
    }
    if (isNaN(leverage) || leverage <= 0) {
      alert('请输入有效的权益乘数（倍）');
      return;
    }

    // ROE = 净利率 × 总资产周转率 × 权益乘数
    const roePercent = (margin / 100) * turnover * leverage * 100;

    // 识别主要驱动因子：对三个因子的数值进行标准化比较
    const normalized = [margin / 20, turnover / 1, leverage / 2];
    const maxIndex = normalized.indexOf(Math.max(...normalized));
    const dominantFactor = (['margin', 'turnover', 'leverage'] as const)[maxIndex];

    const evaluation = generateEvaluation(roePercent, dominantFactor);
    const suggestion = generateSuggestion(dominantFactor);

    setResult({
      netMargin: margin,
      assetTurnover: turnover,
      equityMultiplier: leverage,
      roePercent,
      dominantFactor,
      evaluation,
      suggestion,
    });

    setActiveTab('results');
  }, [netMargin, assetTurnover, equityMultiplier]);

  /**
   * 生成评价结论
   */
  const generateEvaluation = (roe: number, factor: DuPontResult['dominantFactor']): string => {
    const level = roe >= 20 ? '极佳' : roe >= 15 ? '优秀' : roe >= 10 ? '良好' : roe >= 5 ? '一般' : '较弱';
    const factorText = factor === 'margin' ? '盈利能力（净利率）' : factor === 'turnover' ? '营运效率（周转率）' : '杠杆运用（权益乘数）';
    return `当前ROE为${roe.toFixed(2)}%，综合水平：${level}。主要驱动因子：${factorText}。`;
  };

  /**
   * 生成改进建议
   */
  const generateSuggestion = (factor: DuPontResult['dominantFactor']): string => {
    switch (factor) {
      case 'margin':
        return '重点提升盈利能力：优化产品结构、提高毛利率、控制费用率。';
      case 'turnover':
        return '重点提升周转效率：加快存货周转、提升产能利用率与销售效率。';
      case 'leverage':
        return '适度运用杠杆：优化负债结构，控制财务风险，避免过度负债。';
      default:
        return '综合评估三项因子，制定平衡的提升策略。';
    }
  };

  /**
   * 重置
   */
  const reset = () => {
    setNetMargin('');
    setAssetTurnover('');
    setEquityMultiplier('');
    setResult(null);
    setActiveTab('analyzer');
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          杜邦分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          ROE = 净利率 × 总资产周转率 × 权益乘数（杜邦分析法）
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="analyzer">数据输入</TabsTrigger>
            <TabsTrigger value="results" disabled={!result}>分析结果</TabsTrigger>
            <TabsTrigger value="guide">使用指南</TabsTrigger>
          </TabsList>

          <TabsContent value="analyzer" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="netMargin">净利率（%）</Label>
                <Input
                  id="netMargin"
                  type="number"
                  placeholder="如：12"
                  value={netMargin}
                  onChange={(e) => setNetMargin(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assetTurnover">总资产周转率（次）</Label>
                <Input
                  id="assetTurnover"
                  type="number"
                  placeholder="如：0.8"
                  value={assetTurnover}
                  onChange={(e) => setAssetTurnover(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="equityMultiplier">权益乘数（倍）</Label>
                <Input
                  id="equityMultiplier"
                  type="number"
                  placeholder="如：1.8"
                  value={equityMultiplier}
                  onChange={(e) => setEquityMultiplier(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={analyze} className="flex-1">
                <Calculator className="h-4 w-4 mr-2" />
                执行分析
              </Button>
              <Button variant="outline" onClick={reset}>重置</Button>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            {result && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">净利率</span>
                    <div className="text-xl font-semibold">{result.netMargin.toFixed(2)}%</div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">总资产周转率</span>
                    <div className="text-xl font-semibold">{result.assetTurnover.toFixed(2)} 次</div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">权益乘数</span>
                    <div className="text-xl font-semibold">{result.equityMultiplier.toFixed(2)} 倍</div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">ROE</span>
                    <div className="text-xl font-semibold text-primary">{result.roePercent.toFixed(2)}%</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" /> 结果评价
                  </h3>
                  <p className="text-sm">{result.evaluation}</p>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Info className="h-4 w-4" /> 改进建议
                  </h3>
                  <p className="text-sm">{result.suggestion}</p>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="guide" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">杜邦分析法说明</h3>
              <ul className="list-disc pl-5 text-sm space-y-1">
                <li>净利率反映盈利能力；总资产周转率反映营运效率；权益乘数反映杠杆程度</li>
                <li>三者共同决定ROE，应避免单一因子驱动带来的偏差与风险</li>
                <li>关注因子间平衡：在提高杠杆的同时需控制财务风险</li>
                <li>建议结合行业标杆进行对比，识别提升空间与路径</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};