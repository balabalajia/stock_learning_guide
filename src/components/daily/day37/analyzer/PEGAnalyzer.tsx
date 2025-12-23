/**
 * PEG分析器组件
 * 
 * 功能说明：
 * - 计算PEG指标（PE/Growth Rate）
 * - 分析PE与成长性的匹配度
 * - 提供基于PEG的投资建议
 * - 对比不同股票的PEG水平
 * 
 * 教学目标：
 * - 理解PEG指标的计算和意义
 * - 掌握成长性估值方法
 * - 学会用PEG筛选成长股
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Calculator, Target, Plus, Trash2, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * 股票PEG数据接口
 */
interface StockPEGData {
  id: string;
  name: string;
  pe: number;
  growthRate: number;
  peg: number;
  industry: string;
  marketCap?: number;
}

/**
 * PEG分析结果接口
 */
interface PEGAnalysisResult {
  totalStocks: number;
  averagePEG: number;
  bestPEG: StockPEGData;
  worstPEG: StockPEGData;
  undervaluedStocks: StockPEGData[];
  overvaluedStocks: StockPEGData[];
  recommendations: string[];
}

/**
 * PEG分析器主组件
 */
export const PEGAnalyzer: React.FC = () => {
  // 股票列表状态
  const [stocks, setStocks] = useState<StockPEGData[]>([]);
  
  // 新增股票表单状态
  const [newStock, setNewStock] = useState({
    name: '',
    pe: '',
    growthRate: '',
    industry: ''
  });

  // 分析结果状态
  const [analysisResult, setAnalysisResult] = useState<PEGAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('input');

  /**
   * 添加股票到列表
   */
  const addStock = useCallback(() => {
    const { name, pe, growthRate, industry } = newStock;
    
    if (!name || !pe || !growthRate) {
      alert('请填写完整的股票信息');
      return;
    }

    const peValue = parseFloat(pe);
    const growthValue = parseFloat(growthRate);

    if (isNaN(peValue) || peValue <= 0) {
      alert('请输入有效的PE值');
      return;
    }

    if (isNaN(growthValue) || growthValue <= 0) {
      alert('请输入有效的增长率');
      return;
    }

    const peg = peValue / growthValue;
    const id = Date.now().toString();

    const stockData: StockPEGData = {
      id,
      name,
      pe: peValue,
      growthRate: growthValue,
      peg,
      industry: industry || '未分类'
    };

    setStocks(prev => [...prev, stockData]);
    setNewStock({ name: '', pe: '', growthRate: '', industry: '' });
  }, [newStock]);

  /**
   * 删除股票
   */
  const removeStock = useCallback((id: string) => {
    setStocks(prev => prev.filter(stock => stock.id !== id));
  }, []);

  /**
   * 分析PEG数据
   */
  const analyzePEG = useCallback(() => {
    if (stocks.length === 0) {
      alert('请先添加股票数据');
      return;
    }

    const totalStocks = stocks.length;
    const averagePEG = stocks.reduce((sum, stock) => sum + stock.peg, 0) / totalStocks;
    
    const sortedByPEG = [...stocks].sort((a, b) => a.peg - b.peg);
    const bestPEG = sortedByPEG[0];
    const worstPEG = sortedByPEG[sortedByPEG.length - 1];
    
    const undervaluedStocks = stocks.filter(stock => stock.peg < 1);
    const overvaluedStocks = stocks.filter(stock => stock.peg > 1.5);
    
    const recommendations = generateRecommendations(stocks, averagePEG);

    setAnalysisResult({
      totalStocks,
      averagePEG,
      bestPEG,
      worstPEG,
      undervaluedStocks,
      overvaluedStocks,
      recommendations
    });

    setActiveTab('analysis');
  }, [stocks]);

  /**
   * 生成投资建议
   */
  const generateRecommendations = (
    stockList: StockPEGData[],
    avgPEG: number
  ): string[] => {
    const recommendations: string[] = [];
    
    const excellentStocks = stockList.filter(s => s.peg < 0.8);
    const goodStocks = stockList.filter(s => s.peg >= 0.8 && s.peg < 1);
    const fairStocks = stockList.filter(s => s.peg >= 1 && s.peg < 1.5);
    const expensiveStocks = stockList.filter(s => s.peg >= 1.5);

    if (excellentStocks.length > 0) {
      recommendations.push(`🌟 优秀标的（${excellentStocks.length}只）：PEG < 0.8，具有很好的投资价值`);
    }

    if (goodStocks.length > 0) {
      recommendations.push(`✅ 良好标的（${goodStocks.length}只）：0.8 ≤ PEG < 1，值得关注`);
    }

    if (fairStocks.length > 0) {
      recommendations.push(`⚠️ 一般标的（${fairStocks.length}只）：1 ≤ PEG < 1.5，估值相对合理`);
    }

    if (expensiveStocks.length > 0) {
      recommendations.push(`❌ 高估标的（${expensiveStocks.length}只）：PEG ≥ 1.5，估值偏高`);
    }

    if (avgPEG < 1) {
      recommendations.push('📈 整体组合：平均PEG < 1，组合具有较好的投资价值');
    } else if (avgPEG < 1.5) {
      recommendations.push('📊 整体组合：平均PEG适中，组合估值相对合理');
    } else {
      recommendations.push('📉 整体组合：平均PEG偏高，建议谨慎投资');
    }

    return recommendations;
  };

  /**
   * 获取PEG等级颜色
   */
  const getPEGColor = (peg: number): string => {
    if (peg < 0.8) return 'text-green-600';
    if (peg < 1) return 'text-blue-600';
    if (peg < 1.5) return 'text-orange-600';
    return 'text-red-600';
  };

  /**
   * 获取PEG等级标签
   */
  const getPEGLabel = (peg: number): string => {
    if (peg < 0.8) return '优秀';
    if (peg < 1) return '良好';
    if (peg < 1.5) return '一般';
    return '高估';
  };

  /**
   * 获取PEG等级样式
   */
  const getPEGBadgeStyle = (peg: number): string => {
    if (peg < 0.8) return 'bg-green-100 text-green-800';
    if (peg < 1) return 'bg-blue-100 text-blue-800';
    if (peg < 1.5) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  /**
   * 重置所有数据
   */
  const resetAnalyzer = () => {
    setStocks([]);
    setNewStock({ name: '', pe: '', growthRate: '', industry: '' });
    setAnalysisResult(null);
    setActiveTab('input');
  };

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          PEG分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          计算PEG指标，分析PE与成长性的匹配度，筛选优质成长股
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="input">数据输入</TabsTrigger>
            <TabsTrigger value="stocks">股票列表</TabsTrigger>
            <TabsTrigger value="analysis" disabled={!analysisResult}>分析结果</TabsTrigger>
            <TabsTrigger value="guide">PEG指南</TabsTrigger>
          </TabsList>

          <TabsContent value="input" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  添加股票
                </h3>
                
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="stockName">股票名称</Label>
                    <Input
                      id="stockName"
                      placeholder="请输入股票名称"
                      value={newStock.name}
                      onChange={(e) => setNewStock(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stockPE">PE（倍）</Label>
                    <Input
                      id="stockPE"
                      type="number"
                      step="0.1"
                      placeholder="请输入PE值"
                      value={newStock.pe}
                      onChange={(e) => setNewStock(prev => ({ ...prev, pe: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="growthRate">增长率（%）</Label>
                    <Input
                      id="growthRate"
                      type="number"
                      step="0.1"
                      placeholder="请输入预期增长率"
                      value={newStock.growthRate}
                      onChange={(e) => setNewStock(prev => ({ ...prev, growthRate: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="industry">行业（可选）</Label>
                    <Input
                      id="industry"
                      placeholder="请输入所属行业"
                      value={newStock.industry}
                      onChange={(e) => setNewStock(prev => ({ ...prev, industry: e.target.value }))}
                    />
                  </div>
                </div>

                <Button onClick={addStock} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  添加股票
                </Button>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  PEG计算说明
                </h3>
                
                <Card>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-semibold text-blue-600">PEG公式</h4>
                        <p className="text-sm text-muted-foreground">
                          PEG = PE ÷ 增长率（%）
                        </p>
                      </div>

                      <div>
                        <h4 className="font-semibold text-green-600">判断标准</h4>
                        <div className="text-sm space-y-1">
                          <p>• PEG &lt; 0.8：优秀，低估</p>
                          <p>• 0.8 ≤ PEG &lt; 1：良好，合理</p>
                          <p>• 1 ≤ PEG &lt; 1.5：一般，略高</p>
                          <p>• PEG ≥ 1.5：高估，谨慎</p>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold text-purple-600">使用要点</h4>
                        <div className="text-sm space-y-1">
                          <p>• 适用于成长性企业</p>
                          <p>• 增长率要可持续</p>
                          <p>• 结合行业特点分析</p>
                          <p>• 关注盈利质量</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {stocks.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        已添加 {stocks.length} 只股票
                      </span>
                      <Button variant="outline" size="sm" onClick={analyzePEG}>
                        <BarChart3 className="h-4 w-4 mr-2" />
                        开始分析
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="stocks" className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">股票列表</h3>
              <div className="flex gap-2">
                <Button variant="outline" onClick={resetAnalyzer}>
                  重置
                </Button>
                {stocks.length > 0 && (
                  <Button onClick={analyzePEG}>
                    <BarChart3 className="h-4 w-4 mr-2" />
                    分析PEG
                  </Button>
                )}
              </div>
            </div>

            {stocks.length === 0 ? (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center text-muted-foreground">
                    <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>暂无股票数据，请先添加股票</p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stocks.map((stock) => (
                  <Card key={stock.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold">{stock.name}</h4>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeStock(stock.id)}
                            className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="text-center">
                          <div className={cn("text-2xl font-bold", getPEGColor(stock.peg))}>
                            {stock.peg.toFixed(2)}
                          </div>
                          <div className="text-sm text-muted-foreground">PEG</div>
                          <Badge className={getPEGBadgeStyle(stock.peg)}>
                            {getPEGLabel(stock.peg)}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div className="text-center">
                            <div className="font-semibold">{stock.pe.toFixed(1)}倍</div>
                            <div className="text-muted-foreground">PE</div>
                          </div>
                          <div className="text-center">
                            <div className="font-semibold">{stock.growthRate.toFixed(1)}%</div>
                            <div className="text-muted-foreground">增长率</div>
                          </div>
                        </div>

                        {stock.industry && (
                          <div className="text-center">
                            <Badge variant="outline" className="text-xs">
                              {stock.industry}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6">
            {analysisResult && (
              <div className="space-y-6">
                {/* 分析概览 */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {analysisResult.totalStocks}
                        </div>
                        <div className="text-sm text-muted-foreground">总股票数</div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className={cn("text-2xl font-bold", getPEGColor(analysisResult.averagePEG))}>
                          {analysisResult.averagePEG.toFixed(2)}
                        </div>
                        <div className="text-sm text-muted-foreground">平均PEG</div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {analysisResult.undervaluedStocks.length}
                        </div>
                        <div className="text-sm text-muted-foreground">低估股票</div>
                        <div className="text-xs text-muted-foreground">PEG &lt; 1</div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {analysisResult.overvaluedStocks.length}
                        </div>
                        <div className="text-sm text-muted-foreground">高估股票</div>
                        <div className="text-xs text-muted-foreground">PEG &gt; 1.5</div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* 最佳和最差股票 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-green-600">最佳PEG股票</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>股票名称：</span>
                          <span className="font-medium">{analysisResult.bestPEG.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>PEG：</span>
                          <span className={cn("font-medium", getPEGColor(analysisResult.bestPEG.peg))}>
                            {analysisResult.bestPEG.peg.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>PE：</span>
                          <span className="font-medium">{analysisResult.bestPEG.pe.toFixed(1)}倍</span>
                        </div>
                        <div className="flex justify-between">
                          <span>增长率：</span>
                          <span className="font-medium">{analysisResult.bestPEG.growthRate.toFixed(1)}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-red-600">最差PEG股票</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>股票名称：</span>
                          <span className="font-medium">{analysisResult.worstPEG.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>PEG：</span>
                          <span className={cn("font-medium", getPEGColor(analysisResult.worstPEG.peg))}>
                            {analysisResult.worstPEG.peg.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>PE：</span>
                          <span className="font-medium">{analysisResult.worstPEG.pe.toFixed(1)}倍</span>
                        </div>
                        <div className="flex justify-between">
                          <span>增长率：</span>
                          <span className="font-medium">{analysisResult.worstPEG.growthRate.toFixed(1)}%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* 投资建议 */}
                <Card>
                  <CardHeader>
                    <CardTitle>投资建议</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analysisResult.recommendations.map((recommendation, index) => (
                        <div key={index} className="p-3 bg-muted rounded-lg">
                          <p className="text-sm">{recommendation}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* 分类股票列表 */}
                {analysisResult.undervaluedStocks.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-green-600">低估值股票（PEG &lt; 1）</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {analysisResult.undervaluedStocks.map((stock) => (
                          <div key={stock.id} className="p-3 border rounded-lg">
                            <div className="font-medium">{stock.name}</div>
                            <div className="text-sm text-muted-foreground">
                              PEG: {stock.peg.toFixed(2)} | PE: {stock.pe.toFixed(1)}倍 | 增长率: {stock.growthRate.toFixed(1)}%
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {analysisResult.overvaluedStocks.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-red-600">高估值股票（PEG &gt; 1.5）</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {analysisResult.overvaluedStocks.map((stock) => (
                          <div key={stock.id} className="p-3 border rounded-lg">
                            <div className="font-medium">{stock.name}</div>
                            <div className="text-sm text-muted-foreground">
                              PEG: {stock.peg.toFixed(2)} | PE: {stock.pe.toFixed(1)}倍 | 增长率: {stock.growthRate.toFixed(1)}%
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="guide" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>PEG指标详解</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-blue-600">基本概念</h4>
                    <p className="text-sm text-muted-foreground">
                      PEG（Price/Earnings to Growth）是PE与增长率的比值，用于衡量股票估值与成长性的匹配度
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-green-600">计算公式</h4>
                    <p className="text-sm text-muted-foreground">
                      PEG = PE ÷ 净利润增长率（%）
                    </p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-purple-600">理论基础</h4>
                    <p className="text-sm text-muted-foreground">
                      理论上，PEG=1表示估值与成长性匹配，PEG&lt;1表示低估，PEG&gt;1表示高估
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>使用指南</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-blue-600">适用范围</h4>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>• 成长性企业估值</p>
                      <p>• 科技、医药等高成长行业</p>
                      <p>• 中小盘成长股筛选</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-orange-600">注意事项</h4>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>• 增长率要可持续</p>
                      <p>• 关注盈利质量</p>
                      <p>• 结合行业特点</p>
                      <p>• 避免周期性企业</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-red-600">局限性</h4>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>• 依赖增长率预测</p>
                      <p>• 不适用于亏损企业</p>
                      <p>• 忽视资产质量</p>
                      <p>• 短期波动影响</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>PEG投资策略</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-green-600 mb-3">选股策略</h4>
                    <div className="space-y-2 text-sm">
                      <p>1. <strong>筛选PEG &lt; 1的股票</strong></p>
                      <p>2. <strong>验证增长率的可持续性</strong></p>
                      <p>3. <strong>分析行业发展前景</strong></p>
                      <p>4. <strong>关注公司竞争优势</strong></p>
                      <p>5. <strong>评估管理层能力</strong></p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-blue-600 mb-3">风险控制</h4>
                    <div className="space-y-2 text-sm">
                      <p>1. <strong>分散投资，避免集中</strong></p>
                      <p>2. <strong>定期跟踪业绩变化</strong></p>
                      <p>3. <strong>设置止损止盈点</strong></p>
                      <p>4. <strong>关注估值变化</strong></p>
                      <p>5. <strong>及时调整持仓</strong></p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};