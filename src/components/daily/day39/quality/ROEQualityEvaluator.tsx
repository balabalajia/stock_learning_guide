/**
 * ROE质量评估器组件
 * 
 * 功能说明：
 * - 从盈利可持续性、现金流匹配度、非经常性损益占比、负债结构等维度评估ROE质量
 * - 输出评分、等级与风险提示
 * - 提供改进建议，辅助投资决策
 * 
 * 教学目标：
 * - 理解“高ROE不等于高质量”
 * - 学会从现金流与可持续性角度评估盈利质量
 * - 识别一次性因素与高杠杆带来的风险
 */
import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

/**
 * 质量评估结果接口
 */
interface QualityResult {
  score: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D';
  risks: string[];
  advice: string;
}

/**
 * ROE质量评估器主组件
 */
export const ROEQualityEvaluator: React.FC = () => {
  // 输入：各维度指标
  const [roePercent, setRoePercent] = useState<string>(''); // ROE（%）
  const [cashRoePercent, setCashRoePercent] = useState<string>(''); // 现金ROE（经营性现金流/净资产，%）
  const [nonRecurringRatio, setNonRecurringRatio] = useState<string>(''); // 非经常性损益占比（%）
  const [debtRatio, setDebtRatio] = useState<string>(''); // 资产负债率（%）
  const [profitStability, setProfitStability] = useState<string>(''); // 盈利稳定性指数（0-100，越高越稳定）

  const [result, setResult] = useState<QualityResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('evaluator');

  /**
   * 执行质量评估
   */
  const evaluate = useCallback(() => {
    const roe = parseFloat(roePercent);
    const cashRoe = parseFloat(cashRoePercent);
    const nonRecurring = parseFloat(nonRecurringRatio);
    const debt = parseFloat(debtRatio);
    const stability = parseFloat(profitStability);

    // 基本校验
    if ([roe, cashRoe, nonRecurring, debt, stability].some(v => isNaN(v))) {
      alert('请完整填写所有评估指标');
      return;
    }

    // 评分模型（简化版）：
    // 现金匹配度权重35%，盈利稳定性权重30%，非经常性损益权重20%，负债结构权重15%
    const cashScore = Math.max(0, Math.min(100, (cashRoe / roe) * 100)); // 现金ROE与ROE的匹配度
    const stabilityScore = Math.max(0, Math.min(100, stability));
    const nonRecurringScore = Math.max(0, Math.min(100, 100 - nonRecurring)); // 占比越低越好
    const debtScore = Math.max(0, Math.min(100, 100 - Math.max(0, debt - 50) * 2)); // 超过50%扣分

    const score = cashScore * 0.35 + stabilityScore * 0.30 + nonRecurringScore * 0.20 + debtScore * 0.15;

    // 等级判断
    const grade: QualityResult['grade'] = score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 55 ? 'C' : 'D';

    // 风险提示
    const risks: string[] = [];
    if (cashRoe < roe * 0.6) risks.push('现金流匹配度较弱，盈利质量存疑');
    if (nonRecurring > 20) risks.push('非经常性损益占比偏高，需剔除一次性因素');
    if (debt > 60) risks.push('负债率较高，财务风险需关注');
    if (stability < 60) risks.push('盈利稳定性较差，波动性较高');

    // 建议
    const advice = generateAdvice(grade);

    setResult({ score: Number(score.toFixed(1)), grade, risks, advice });
    setActiveTab('results');
  }, [roePercent, cashRoePercent, nonRecurringRatio, debtRatio, profitStability]);

  /**
   * 生成建议
   */
  const generateAdvice = (grade: QualityResult['grade']): string => {
    switch (grade) {
      case 'A':
        return '盈利质量优秀，现金匹配度高、稳定性好，可重点关注并在合理估值区间积极配置。';
      case 'B':
        return '盈利质量较好，建议结合行业对比与估值水平进行配置，关注现金流与负债结构。';
      case 'C':
        return '盈利质量一般，建议谨慎参与，等待改善信号（现金流提升、一次性因素下降）。';
      case 'D':
        return '盈利质量较差，建议回避或仅做观察，除非出现明确的改善催化与估值显著低估。';
      default:
        return '请结合企业经营情况与行业周期，综合评估。';
    }
  };

  /**
   * 重置
   */
  const reset = () => {
    setRoePercent('');
    setCashRoePercent('');
    setNonRecurringRatio('');
    setDebtRatio('');
    setProfitStability('');
    setResult(null);
    setActiveTab('evaluator');
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          ROE质量评估器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          从现金流、可持续性与负债结构等维度评估ROE质量与风险
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="evaluator">指标输入</TabsTrigger>
            <TabsTrigger value="results" disabled={!result}>评估结果</TabsTrigger>
            <TabsTrigger value="guide">评估指南</TabsTrigger>
          </TabsList>

          <TabsContent value="evaluator" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="roePercent">ROE（%）</Label>
                <Input id="roePercent" type="number" placeholder="如：15" value={roePercent} onChange={(e) => setRoePercent(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cashRoePercent">现金ROE（%）</Label>
                <Input id="cashRoePercent" type="number" placeholder="如：10" value={cashRoePercent} onChange={(e) => setCashRoePercent(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nonRecurringRatio">非经常性损益占比（%）</Label>
                <Input id="nonRecurringRatio" type="number" placeholder="如：15" value={nonRecurringRatio} onChange={(e) => setNonRecurringRatio(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="debtRatio">资产负债率（%）</Label>
                <Input id="debtRatio" type="number" placeholder="如：55" value={debtRatio} onChange={(e) => setDebtRatio(e.target.value)} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="profitStability">盈利稳定性指数（0-100）</Label>
                <Input id="profitStability" type="number" placeholder="如：70" value={profitStability} onChange={(e) => setProfitStability(e.target.value)} />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={evaluate} className="flex-1">
                开始评估
              </Button>
              <Button variant="outline" onClick={reset}>重置</Button>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            {result && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">综合评分</span>
                    <div className="text-xl font-semibold">{result.score}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">质量等级</span>
                    <div className="text-xl font-semibold text-primary">{result.grade}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">风险提示</span>
                    <div className="text-sm">{result.risks.length > 0 ? result.risks.join('；') : '暂无明显风险'}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" /> 投资建议
                  </h3>
                  <p className="text-sm">{result.advice}</p>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="guide" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">评估指南</h3>
              <ul className="list-disc pl-5 text-sm space-y-1">
                <li>现金ROE与ROE的匹配度越高，盈利质量越好</li>
                <li>非经常性损益占比越低，越能体现可持续盈利能力</li>
                <li>负债水平过高会放大财务风险，需关注权益乘数与偿债能力</li>
                <li>盈利稳定性可通过多年ROE波动、毛利率/费用率稳定性综合评估</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};