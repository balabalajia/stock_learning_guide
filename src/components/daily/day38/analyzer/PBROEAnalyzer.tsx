/**
 * PB-ROE关系分析器组件
 * 
 * 功能说明：
 * - 分析PB与ROE的匹配关系
 * - 计算理论PB值并与实际PB对比
 * - 识别戴维斯双击投资机会
 * - 提供基于PB-ROE模型的投资建议
 * 
 * 教学目标：
 * - 理解PB与ROE的理论关系
 * - 掌握戴维斯双击模型的应用
 * - 学会识别优质资产的估值机会
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Target, TrendingUp, Calculator, Info, Star, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * PB-ROE分析结果接口
 */
interface PBROEAnalysisResult {
  actualPB: number;
  theoreticalPB: number;
  roe: number;
  pe: number;
  pbDeviation: number;
  investmentGrade: 'excellent' | 'good' | 'fair' | 'poor';
  davisOpportunity: boolean;
  recommendation: string;
  riskAssessment: string;
  expectedReturn: string;
}

/**
 * 投资案例接口
 */
interface InvestmentCase {
  name: string;
  actualPB: number;
  roe: number;
  pe: number;
  theoreticalPB: number;
  result: string;
  lesson: string;
}

/**
 * 经典投资案例数据
 */
const investmentCases: InvestmentCase[] = [
  {
    name: '优质银行股（案例A）',
    actualPB: 1.1,
    roe: 15,
    pe: 8,
    theoreticalPB: 1.2,
    result: '低估8.3%，后续上涨25%',
    lesson: '高ROE支撑合理PB，低估时是良好买点'
  },
  {
    name: '传统制造业（案例B）',
    actualPB: 1.5,
    roe: 8,
    pe: 12,
    theoreticalPB: 0.96,
    result: '高估56%，后续下跌30%',
    lesson: '低ROE难以支撑高PB，估值风险较大'
  },
  {
    name: '成长型科技股（案例C）',
    actualPB: 3.0,
    roe: 20,
    pe: 15,
    theoreticalPB: 3.0,
    result: '估值合理，稳步上涨40%',
    lesson: '高ROE可以支撑高PB，关键是持续性'
  },
  {
    name: '困境反转股（案例D）',
    actualPB: 0.8,
    roe: 5,
    pe: 16,
    theoreticalPB: 0.8,
    result: 'ROE改善至12%，PB升至1.4倍',
    lesson: '戴维斯双击：ROE改善带动PB提升'
  }
];

/**
 * PB-ROE关系分析器主组件
 */
export const PBROEAnalyzer: React.FC = () => {
  const [actualPB, setActualPB] = useState<string>('');
  const [roe, setROE] = useState<string>('');
  const [pe, setPE] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<PBROEAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('analyzer');

  /**
   * 分析PB-ROE关系
   */
  const analyzePBROE = useCallback(() => {
    const pb = parseFloat(actualPB);
    const roeValue = parseFloat(roe) / 100; // 转换为小数
    const peValue = parseFloat(pe);

    // 数据验证
    if (isNaN(pb) || pb <= 0) {
      alert('请输入有效的实际PB值');
      return;
    }

    if (isNaN(roeValue) || roeValue <= 0) {
      alert('请输入有效的ROE值');
      return;
    }

    if (isNaN(peValue) || peValue <= 0) {
      alert('请输入有效的PE值');
      return;
    }

    // 计算理论PB = ROE × PE
    const theoreticalPB = roeValue * peValue;
    const pbDeviation = (pb - theoreticalPB) / theoreticalPB * 100;

    // 评估投资等级
    let investmentGrade: 'excellent' | 'good' | 'fair' | 'poor';
    let davisOpportunity = false;
    let recommendation = '';
    let riskAssessment = '';
    let expectedReturn = '';

    // 综合评估逻辑
    if (roeValue >= 0.15 && pbDeviation <= -10) {
      investmentGrade = 'excellent';
      davisOpportunity = true;
      recommendation = '优质资产+低估值，强烈推荐买入，预期获得戴维斯双击收益';
      riskAssessment = '风险极低，安全边际充足';
      expectedReturn = '预期年化收益15-25%';
    } else if (roeValue >= 0.12 && pbDeviation <= 0) {
      investmentGrade = 'good';
      davisOpportunity = pbDeviation <= -5;
      recommendation = '优质资产，估值合理或略低估，建议买入';
      riskAssessment = '风险较低，基本面支撑强';
      expectedReturn = '预期年化收益10-18%';
    } else if (roeValue >= 0.08 && pbDeviation <= 20) {
      investmentGrade = 'fair';
      recommendation = '资产质量一般，估值基本合理，可适量配置';
      riskAssessment = '风险适中，需关注ROE变化';
      expectedReturn = '预期年化收益5-12%';
    } else {
      investmentGrade = 'poor';
      recommendation = '资产质量较差或估值过高，不建议投资';
      riskAssessment = '风险较高，可能面临估值回归压力';
      expectedReturn = '预期收益有限或亏损风险';
    }

    setAnalysisResult({
      actualPB: pb,
      theoreticalPB,
      roe: roeValue * 100,
      pe: peValue,
      pbDeviation,
      investmentGrade,
      davisOpportunity,
      recommendation,
      riskAssessment,
      expectedReturn
    });
  }, [actualPB, roe, pe]);

  /**
   * 重置分析器
   */
  const resetAnalyzer = () => {
    setActualPB('');
    setROE('');
    setPE('');
    setAnalysisResult(null);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          PB-ROE关系分析器
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="analyzer">关系分析</TabsTrigger>
            <TabsTrigger value="theory">理论基础</TabsTrigger>
            <TabsTrigger value="cases">经典案例</TabsTrigger>
          </TabsList>

          <TabsContent value="analyzer" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="actual-pb">实际PB（倍）</Label>
                <Input
                  id="actual-pb"
                  type="number"
                  placeholder="如：1.25"
                  value={actualPB}
                  onChange={(e) => setActualPB(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roe-input">ROE（%）</Label>
                <Input
                  id="roe-input"
                  type="number"
                  placeholder="如：15"
                  value={roe}
                  onChange={(e) => setROE(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pe-input">PE（倍）</Label>
                <Input
                  id="pe-input"
                  type="number"
                  placeholder="如：10"
                  value={pe}
                  onChange={(e) => setPE(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={analyzePBROE} className="flex-1">
                <Calculator className="h-4 w-4 mr-2" />
                分析PB-ROE关系
              </Button>
              <Button variant="outline" onClick={resetAnalyzer}>
                重置
              </Button>
            </div>

            {analysisResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-background rounded border">
                    <div className="text-xl font-bold text-primary">
                      {analysisResult.actualPB.toFixed(2)}倍
                    </div>
                    <div className="text-muted-foreground">实际PB</div>
                  </div>
                  <div className="text-center p-3 bg-background rounded border">
                    <div className="text-xl font-bold">
                      {analysisResult.theoreticalPB.toFixed(2)}倍
                    </div>
                    <div className="text-muted-foreground">理论PB</div>
                  </div>
                  <div className="text-center p-3 bg-background rounded border">
                    <div className={cn(
                      "text-xl font-bold",
                      analysisResult.pbDeviation > 0 ? "text-red-600" : "text-green-600"
                    )}>
                      {analysisResult.pbDeviation > 0 ? '+' : ''}{analysisResult.pbDeviation.toFixed(1)}%
                    </div>
                    <div className="text-muted-foreground">偏离度</div>
                  </div>
                  <div className="text-center p-3 bg-background rounded border">
                    <div className={cn(
                      "text-xl font-bold",
                      analysisResult.investmentGrade === 'excellent' && "text-green-600",
                      analysisResult.investmentGrade === 'good' && "text-blue-600",
                      analysisResult.investmentGrade === 'fair' && "text-yellow-600",
                      analysisResult.investmentGrade === 'poor' && "text-red-600"
                    )}>
                      {analysisResult.investmentGrade === 'excellent' && '优秀'}
                      {analysisResult.investmentGrade === 'good' && '良好'}
                      {analysisResult.investmentGrade === 'fair' && '一般'}
                      {analysisResult.investmentGrade === 'poor' && '较差'}
                    </div>
                    <div className="text-muted-foreground">投资等级</div>
                  </div>
                </div>

                {analysisResult.davisOpportunity && (
                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Star className="h-5 w-5 text-yellow-600" />
                      <h4 className="font-semibold text-yellow-800">戴维斯双击机会</h4>
                    </div>
                    <p className="text-sm text-yellow-700">
                      该股票具备戴维斯双击特征：高ROE + 低估值，如果ROE能够维持或改善，
                      有望获得盈利增长和估值修复的双重收益。
                    </p>
                  </div>
                )}

                <div className={cn(
                  "p-4 rounded-lg border-l-4",
                  analysisResult.investmentGrade === 'excellent' && "bg-green-50 border-green-500",
                  analysisResult.investmentGrade === 'good' && "bg-blue-50 border-blue-500",
                  analysisResult.investmentGrade === 'fair' && "bg-yellow-50 border-yellow-500",
                  analysisResult.investmentGrade === 'poor' && "bg-red-50 border-red-500"
                )}>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    分析结果
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>计算公式：</strong>理论PB = ROE × PE = {analysisResult.roe}% × {analysisResult.pe} = {analysisResult.theoreticalPB.toFixed(2)}倍</p>
                    <p><strong>投资建议：</strong>{analysisResult.recommendation}</p>
                    <p><strong>风险评估：</strong>{analysisResult.riskAssessment}</p>
                    <p><strong>收益预期：</strong>{analysisResult.expectedReturn}</p>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="theory" className="space-y-4">
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold mb-3">戴维斯双击理论</h4>
                <div className="space-y-3 text-sm">
                  <p><strong>核心公式：</strong>PB = PE × ROE</p>
                  <p><strong>推导过程：</strong></p>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>PE = 股价 ÷ 每股收益</li>
                    <li>ROE = 每股收益 ÷ 每股净资产</li>
                    <li>PB = 股价 ÷ 每股净资产</li>
                    <li>因此：PB = PE × ROE</li>
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h5 className="font-semibold mb-2 text-green-800">高ROE的价值</h5>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>• 资产使用效率高</li>
                    <li>• 盈利能力强</li>
                    <li>• 可以支撑较高PB</li>
                    <li>• 投资者愿意支付溢价</li>
                  </ul>
                </div>

                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h5 className="font-semibold mb-2 text-yellow-800">戴维斯双击条件</h5>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• ROE稳定或改善</li>
                    <li>• 当前PB处于低位</li>
                    <li>• 基本面向好</li>
                    <li>• 市场认知度提升</li>
                  </ul>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <h5 className="font-semibold mb-2">投资策略建议</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium mb-1">选股标准：</p>
                    <ul className="space-y-1">
                      <li>• ROE &gt; 10%（优质资产）</li>
                      <li>• PB &lt; 历史平均值</li>
                      <li>• 负债率适中</li>
                      <li>• 行业前景良好</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium mb-1">风险控制：</p>
                    <ul className="space-y-1">
                      <li>• 关注ROE的可持续性</li>
                      <li>• 分析低PB的原因</li>
                      <li>• 设置止损位</li>
                      <li>• 分散投资</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="cases" className="space-y-4">
            <div className="space-y-4">
              <h4 className="font-semibold">经典投资案例分析</h4>
              {investmentCases.map((case_, index) => (
                <div key={index} className="p-4 border rounded-lg space-y-3">
                  <h5 className="font-semibold">{case_.name}</h5>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">实际PB：</span>
                      <span className="font-medium">{case_.actualPB}倍</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">ROE：</span>
                      <span className="font-medium">{case_.roe}%</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">PE：</span>
                      <span className="font-medium">{case_.pe}倍</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">理论PB：</span>
                      <span className="font-medium">{case_.theoreticalPB}倍</span>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm">
                    <p><strong>投资结果：</strong>{case_.result}</p>
                    <p><strong>经验教训：</strong>{case_.lesson}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div className="space-y-2">
                  <h5 className="font-semibold text-orange-800">重要提醒</h5>
                  <div className="text-sm text-orange-700 space-y-1">
                    <p>• PB-ROE模型是估值工具，不是投资决策的唯一依据</p>
                    <p>• ROE的可持续性比绝对数值更重要</p>
                    <p>• 需要结合行业特点和公司基本面分析</p>
                    <p>• 市场情绪和流动性也会影响估值</p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};