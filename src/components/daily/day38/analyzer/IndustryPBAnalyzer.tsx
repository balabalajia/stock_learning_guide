/**
 * 行业PB对比分析器组件
 * 
 * 功能说明：
 * - 对比不同行业的PB水平和特点
 * - 分析个股相对于行业平均水平的估值
 * - 提供行业轮动和投资建议
 * - 展示各行业PB的历史波动范围
 * 
 * 教学目标：
 * - 理解不同行业PB水平的差异原因
 * - 掌握相对估值分析方法
 * - 学会行业对比分析技巧
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, TrendingUp, Target, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * 行业数据接口
 */
interface IndustryData {
  name: string;
  averagePB: number;
  minPB: number;
  maxPB: number;
  characteristics: string[];
  suitability: 'high' | 'medium' | 'low';
  riskLevel: 'low' | 'medium' | 'high';
  description: string;
}

/**
 * 分析结果接口
 */
interface AnalysisResult {
  stockPB: number;
  industryAverage: number;
  relativePB: number;
  position: 'undervalued' | 'fair' | 'overvalued';
  recommendation: string;
  riskAssessment: string;
}

/**
 * 行业PB数据
 */
const industryData: IndustryData[] = [
  {
    name: '银行',
    averagePB: 0.9,
    minPB: 0.7,
    maxPB: 1.5,
    characteristics: ['资产以金融资产为主', '净资产质量高', '流动性强', 'PB是核心估值指标'],
    suitability: 'high',
    riskLevel: 'low',
    description: '银行业资产主要为金融资产，账面价值接近市场价值，PB指标适用性最高'
  },
  {
    name: '房地产',
    averagePB: 1.2,
    minPB: 0.8,
    maxPB: 2.5,
    characteristics: ['土地房产为主要资产', '资产价值相对稳定', '受政策影响大', '存在隐含价值'],
    suitability: 'high',
    riskLevel: 'medium',
    description: '房地产业固定资产占比高，PB能较好反映资产价值，但需关注政策风险'
  },
  {
    name: '保险',
    averagePB: 1.5,
    minPB: 1.0,
    maxPB: 2.5,
    characteristics: ['金融投资为主', '内含价值重要', '长期负债特征', '资本要求高'],
    suitability: 'high',
    riskLevel: 'medium',
    description: '保险业资产以金融投资为主，PB与内含价值结合使用效果更好'
  },
  {
    name: '公用事业',
    averagePB: 1.8,
    minPB: 1.2,
    maxPB: 2.5,
    characteristics: ['固定资产占比高', '现金流稳定', '资产价值稳定', '垄断性强'],
    suitability: 'high',
    riskLevel: 'low',
    description: '公用事业固定资产多，资产价值稳定，PB指标参考价值较高'
  },
  {
    name: '制造业',
    averagePB: 2.5,
    minPB: 1.5,
    maxPB: 4.0,
    characteristics: ['固定资产较多', '技术更新影响', '周期性明显', '需结合ROE'],
    suitability: 'medium',
    riskLevel: 'medium',
    description: '制造业固定资产多但需关注折旧和技术更新，PB需结合盈利能力分析'
  },
  {
    name: '零售业',
    averagePB: 3.0,
    minPB: 2.0,
    maxPB: 5.0,
    characteristics: ['存货和固定资产并重', '资产周转重要', '品牌价值难量化', '竞争激烈'],
    suitability: 'medium',
    riskLevel: 'medium',
    description: '零售业存货和固定资产并重，PB需结合资产周转效率分析'
  },
  {
    name: '科技',
    averagePB: 4.0,
    minPB: 2.0,
    maxPB: 8.0,
    characteristics: ['轻资产运营', '人力资本重要', '无形资产难量化', '成长性强'],
    suitability: 'low',
    riskLevel: 'high',
    description: '科技行业轻资产运营，无形资产价值难以准确计量，PB参考意义有限'
  },
  {
    name: '医药',
    averagePB: 5.0,
    minPB: 3.0,
    maxPB: 10.0,
    characteristics: ['研发投入大', '专利价值高', '轻资产特征', '监管严格'],
    suitability: 'low',
    riskLevel: 'high',
    description: '医药行业研发投入大但不计入资产，专利价值难以评估，PB局限性较大'
  }
];

/**
 * 行业PB对比分析器主组件
 */
export const IndustryPBAnalyzer: React.FC = () => {
  const [selectedIndustry, setSelectedIndustry] = useState<string>('银行');
  const [stockPB, setStockPB] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('comparison');

  /**
   * 分析个股相对估值
   */
  const analyzeRelativeValuation = useCallback(() => {
    const pb = parseFloat(stockPB);
    
    if (isNaN(pb) || pb <= 0) {
      alert('请输入有效的股票PB值');
      return;
    }

    const industry = industryData.find(item => item.name === selectedIndustry);
    if (!industry) return;

    const relativePB = pb / industry.averagePB;
    let position: 'undervalued' | 'fair' | 'overvalued';
    let recommendation = '';
    let riskAssessment = '';

    if (relativePB < 0.8) {
      position = 'undervalued';
      recommendation = '相对低估，可能存在投资机会，建议深入分析基本面';
      riskAssessment = '估值风险较低，但需关注低估原因';
    } else if (relativePB <= 1.2) {
      position = 'fair';
      recommendation = '估值相对合理，可结合其他指标进行投资决策';
      riskAssessment = '估值风险适中，符合行业平均水平';
    } else {
      position = 'overvalued';
      recommendation = '相对高估，投资需谨慎，关注是否有超额收益支撑';
      riskAssessment = '估值风险较高，需要优秀的基本面支撑';
    }

    setAnalysisResult({
      stockPB: pb,
      industryAverage: industry.averagePB,
      relativePB,
      position,
      recommendation,
      riskAssessment
    });
  }, [stockPB, selectedIndustry]);

  /**
   * 获取行业数据
   */
  const getIndustryInfo = (industryName: string) => {
    return industryData.find(item => item.name === industryName);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          行业PB对比分析器
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="comparison">行业对比</TabsTrigger>
            <TabsTrigger value="analysis">个股分析</TabsTrigger>
          </TabsList>

          <TabsContent value="comparison" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 行业PB对比图表 */}
              <div className="space-y-4">
                <h4 className="font-semibold">各行业PB水平对比</h4>
                <div className="space-y-3">
                  {industryData.map((industry) => (
                    <div key={industry.name} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{industry.name}</span>
                        <span className="text-sm text-muted-foreground">
                          {industry.averagePB.toFixed(1)}倍
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={cn(
                            "h-2 rounded-full",
                            industry.suitability === 'high' && "bg-green-500",
                            industry.suitability === 'medium' && "bg-yellow-500",
                            industry.suitability === 'low' && "bg-red-500"
                          )}
                          style={{ width: `${Math.min(industry.averagePB / 8 * 100, 100)}%` }}
                        />
                      </div>
                      <div className="text-xs text-muted-foreground">
                        范围：{industry.minPB.toFixed(1)} - {industry.maxPB.toFixed(1)}倍
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 行业详细信息 */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="industry-select">选择行业查看详情</Label>
                  <select
                    id="industry-select"
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={selectedIndustry}
                    onChange={(e) => setSelectedIndustry(e.target.value)}
                  >
                    {industryData.map(industry => (
                      <option key={industry.name} value={industry.name}>
                        {industry.name}
                      </option>
                    ))}
                  </select>
                </div>

                {(() => {
                  const industry = getIndustryInfo(selectedIndustry);
                  if (!industry) return null;

                  return (
                    <div className="p-4 bg-muted rounded-lg space-y-3">
                      <h5 className="font-semibold">{industry.name}行业特点</h5>
                      <p className="text-sm text-muted-foreground">{industry.description}</p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <Target className="h-4 w-4" />
                          <span className="text-sm font-medium">PB适用性：</span>
                          <span className={cn(
                            "text-sm px-2 py-1 rounded",
                            industry.suitability === 'high' && "bg-green-100 text-green-800",
                            industry.suitability === 'medium' && "bg-yellow-100 text-yellow-800",
                            industry.suitability === 'low' && "bg-red-100 text-red-800"
                          )}>
                            {industry.suitability === 'high' ? '高' : 
                             industry.suitability === 'medium' ? '中' : '低'}
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4" />
                          <span className="text-sm font-medium">风险水平：</span>
                          <span className={cn(
                            "text-sm px-2 py-1 rounded",
                            industry.riskLevel === 'low' && "bg-green-100 text-green-800",
                            industry.riskLevel === 'medium' && "bg-yellow-100 text-yellow-800",
                            industry.riskLevel === 'high' && "bg-red-100 text-red-800"
                          )}>
                            {industry.riskLevel === 'low' ? '低' : 
                             industry.riskLevel === 'medium' ? '中' : '高'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-sm font-medium">主要特征：</span>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {industry.characteristics.map((char, index) => (
                            <li key={index} className="flex items-start gap-1">
                              <span>•</span>
                              <span>{char}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock-pb">个股PB值</Label>
                <Input
                  id="stock-pb"
                  type="number"
                  placeholder="如：1.25"
                  value={stockPB}
                  onChange={(e) => setStockPB(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="industry-analysis">所属行业</Label>
                <select
                  id="industry-analysis"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={selectedIndustry}
                  onChange={(e) => setSelectedIndustry(e.target.value)}
                >
                  {industryData.map(industry => (
                    <option key={industry.name} value={industry.name}>
                      {industry.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button onClick={analyzeRelativeValuation} className="w-full">
              <TrendingUp className="h-4 w-4 mr-2" />
              分析相对估值
            </Button>

            {analysisResult && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-background rounded border">
                    <div className="text-2xl font-bold text-primary">
                      {analysisResult.stockPB.toFixed(2)}倍
                    </div>
                    <div className="text-muted-foreground">个股PB</div>
                  </div>
                  <div className="text-center p-3 bg-background rounded border">
                    <div className="text-2xl font-bold">
                      {analysisResult.industryAverage.toFixed(2)}倍
                    </div>
                    <div className="text-muted-foreground">行业平均</div>
                  </div>
                  <div className="text-center p-3 bg-background rounded border">
                    <div className={cn(
                      "text-2xl font-bold",
                      analysisResult.position === 'undervalued' && "text-green-600",
                      analysisResult.position === 'fair' && "text-blue-600",
                      analysisResult.position === 'overvalued' && "text-red-600"
                    )}>
                      {analysisResult.relativePB.toFixed(2)}倍
                    </div>
                    <div className="text-muted-foreground">相对PB</div>
                  </div>
                </div>

                <div className={cn(
                  "p-4 rounded-lg border-l-4",
                  analysisResult.position === 'undervalued' && "bg-green-50 border-green-500",
                  analysisResult.position === 'fair' && "bg-blue-50 border-blue-500",
                  analysisResult.position === 'overvalued' && "bg-red-50 border-red-500"
                )}>
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    估值分析
                  </h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>估值水平：</strong>
                      {analysisResult.position === 'undervalued' && '相对低估'}
                      {analysisResult.position === 'fair' && '估值合理'}
                      {analysisResult.position === 'overvalued' && '相对高估'}
                    </p>
                    <p><strong>投资建议：</strong>{analysisResult.recommendation}</p>
                    <p><strong>风险评估：</strong>{analysisResult.riskAssessment}</p>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};