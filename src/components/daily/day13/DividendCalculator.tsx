/**
 * 股息计算器组件
 * 
 * 功能说明：
 * - 计算股息收益率和股息收入
 * - 分析股息政策的稳定性
 * - 提供股息投资策略建议
 * 
 *
 * 
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DollarSign, TrendingUp, Calendar, Calculator } from 'lucide-react';

/**
 * 股息计算结果接口
 */
interface DividendResult {
  shares: number;
  stockPrice: number;
  dividendPerShare: number;
  totalInvestment: number;
  annualDividend: number;
  dividendYield: number;
  afterTaxDividend: number;
  taxRate: number;
  netYield: number;
  paybackPeriod: number;
  analysis: string;
  riskLevel: 'low' | 'medium' | 'high';
  recommendation: string;
}

/**
 * 历史股息数据接口
 */
interface HistoricalDividend {
  year: number;
  dividendPerShare: number;
  yield: number;
}

/**
 * 股息计算器组件
 * 
 * @returns {JSX.Element} 股息计算器组件
 */
export const DividendCalculator: React.FC = () => {
  const [shares, setShares] = useState('');
  const [stockPrice, setStockPrice] = useState('');
  const [dividendPerShare, setDividendPerShare] = useState('');
  const [taxRate, setTaxRate] = useState('20'); // 默认20%税率
  const [result, setResult] = useState<DividendResult | null>(null);
  const [historicalData, setHistoricalData] = useState<HistoricalDividend[]>([]);

  /**
   * 计算股息收益
   * 根据输入的股票和股息数据计算收益情况
   */
  const calculateDividend = () => {
    if (!shares || !stockPrice || !dividendPerShare) {
      return;
    }

    const sharesNum = parseFloat(shares);
    const priceNum = parseFloat(stockPrice);
    const dividendNum = parseFloat(dividendPerShare);
    const taxRateNum = parseFloat(taxRate) / 100;

    const totalInvestment = sharesNum * priceNum;
    const annualDividend = sharesNum * dividendNum;
    const dividendYield = (dividendNum / priceNum) * 100;
    const afterTaxDividend = annualDividend * (1 - taxRateNum);
    const netYield = (afterTaxDividend / totalInvestment) * 100;
    const paybackPeriod = totalInvestment / afterTaxDividend;

    // 风险等级评估
    let riskLevel: 'low' | 'medium' | 'high';
    let analysis: string;
    let recommendation: string;

    if (dividendYield >= 6) {
      riskLevel = 'high';
      analysis = '股息收益率较高，可能存在股价下跌风险或公司基本面问题，需要谨慎评估公司的可持续性。';
      recommendation = '建议深入研究公司财务状况，关注现金流和盈利能力，高收益率可能伴随高风险。';
    } else if (dividendYield >= 3) {
      riskLevel = 'medium';
      analysis = '股息收益率适中，属于较为合理的水平，适合稳健型投资者进行长期持有。';
      recommendation = '可以考虑作为稳定收益的投资选择，建议关注公司股息政策的连续性和稳定性。';
    } else {
      riskLevel = 'low';
      analysis = '股息收益率较低，可能更适合追求资本增值的投资者，股息收入相对有限。';
      recommendation = '如果主要目标是获得股息收入，建议寻找收益率更高的替代选择。';
    }

    const calculationResult: DividendResult = {
      shares: sharesNum,
      stockPrice: priceNum,
      dividendPerShare: dividendNum,
      totalInvestment,
      annualDividend,
      dividendYield,
      afterTaxDividend,
      taxRate: taxRateNum,
      netYield,
      paybackPeriod,
      analysis,
      riskLevel,
      recommendation
    };

    setResult(calculationResult);
  };

  /**
   * 重置计算结果
   */
  const resetCalculation = () => {
    setResult(null);
    setShares('');
    setStockPrice('');
    setDividendPerShare('');
    setTaxRate('20');
  };

  /**
   * 添加历史股息数据
   */
  const addHistoricalData = () => {
    const year = new Date().getFullYear();
    const dividend = parseFloat(dividendPerShare);
    const price = parseFloat(stockPrice);
    
    if (dividend && price) {
      const newData: HistoricalDividend = {
        year,
        dividendPerShare: dividend,
        yield: (dividend / price) * 100
      };
      
      setHistoricalData(prev => [...prev, newData].sort((a, b) => b.year - a.year));
    }
  };

  /**
   * 格式化货币显示
   */
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2
    }).format(amount);
  };

  /**
   * 格式化百分比显示
   */
  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  /**
   * 获取风险等级颜色
   */
  const getRiskLevelColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取风险等级文本
   */
  const getRiskLevelText = (level: string) => {
    switch (level) {
      case 'low':
        return '低风险';
      case 'medium':
        return '中等风险';
      case 'high':
        return '高风险';
      default:
        return '未知';
    }
  };

  return (
    <div className="w-full space-y-6">
      <Tabs defaultValue="calculator" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="calculator">股息计算器</TabsTrigger>
          <TabsTrigger value="analysis">收益分析</TabsTrigger>
        </TabsList>

        <TabsContent value="calculator" className="space-y-6">
          {/* 输入区域 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                股息收益计算
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                输入持股信息和股息数据，计算股息收益率和收入
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">持股数量（股）</label>
                  <Input
                    type="number"
                    placeholder="如：1000"
                    value={shares}
                    onChange={(e) => setShares(e.target.value)}
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">股票价格（元/股）</label>
                  <Input
                    type="number"
                    placeholder="如：25.50"
                    value={stockPrice}
                    onChange={(e) => setStockPrice(e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">每股股息（元）</label>
                  <Input
                    type="number"
                    placeholder="如：1.20"
                    value={dividendPerShare}
                    onChange={(e) => setDividendPerShare(e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">股息税率（%）</label>
                  <Input
                    type="number"
                    placeholder="如：20"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              {/* 投资总额显示 */}
              {shares && stockPrice && (
                <div className="p-3 bg-muted rounded-lg">
                  <div className="text-sm">
                    <strong>投资总额：</strong>
                    {formatCurrency(parseFloat(shares) * parseFloat(stockPrice))}
                  </div>
                </div>
              )}
              
              <div className="flex gap-2">
                <Button 
                  onClick={calculateDividend}
                  disabled={!shares || !stockPrice || !dividendPerShare}
                  className="flex-1"
                >
                  计算收益
                </Button>
                <Button variant="outline" onClick={resetCalculation}>
                  重置
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 计算结果 */}
          {result && (
            <div className="space-y-6">
              {/* 收益概览 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    收益概览
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* 关键指标 */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-lg font-bold text-blue-600">
                        {formatCurrency(result.annualDividend)}
                      </div>
                      <div className="text-sm text-muted-foreground">年度股息</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-lg font-bold text-green-600">
                        {formatPercentage(result.dividendYield)}
                      </div>
                      <div className="text-sm text-muted-foreground">股息收益率</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-lg font-bold text-purple-600">
                        {formatCurrency(result.afterTaxDividend)}
                      </div>
                      <div className="text-sm text-muted-foreground">税后收入</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-lg font-bold text-orange-600">
                        {formatPercentage(result.netYield)}
                      </div>
                      <div className="text-sm text-muted-foreground">净收益率</div>
                    </div>
                  </div>

                  {/* 风险等级 */}
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">风险等级：</span>
                    <Badge className={getRiskLevelColor(result.riskLevel)}>
                      {getRiskLevelText(result.riskLevel)}
                    </Badge>
                  </div>

                  {/* 回本周期 */}
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="text-sm">
                      <strong>投资回本周期：</strong>
                      {result.paybackPeriod.toFixed(1)} 年
                      <span className="text-muted-foreground ml-2">
                        （仅考虑股息收入，不含股价变动）
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 分析建议 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    投资分析
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <h4 className="font-semibold mb-2">收益分析</h4>
                    <p className="text-sm">{result.analysis}</p>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold mb-2 text-blue-800">投资建议</h4>
                    <p className="text-sm text-blue-700">{result.recommendation}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          {/* 历史股息追踪 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                历史股息追踪
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                记录和分析历史股息数据，评估股息政策稳定性
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {dividendPerShare && stockPrice && (
                <Button onClick={addHistoricalData} variant="outline" size="sm">
                  添加当前数据到历史记录
                </Button>
              )}

              {historicalData.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="font-semibold">历史股息记录</h4>
                  <div className="space-y-2">
                    {historicalData.map((data, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                        <div>
                          <span className="font-medium">{data.year}年</span>
                          <span className="text-sm text-muted-foreground ml-2">
                            每股股息：{formatCurrency(data.dividendPerShare)}
                          </span>
                        </div>
                        <Badge variant="outline">
                          收益率：{formatPercentage(data.yield)}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  暂无历史数据，请先添加股息记录
                </div>
              )}
            </CardContent>
          </Card>

          {/* 股息投资策略 */}
          <Card>
            <CardHeader>
              <CardTitle>💡 股息投资策略</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-green-700">✅ 选股要点</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      选择股息收益率稳定在3-6%的公司
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      关注连续多年分红的公司
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      选择现金流充足的成熟企业
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      避免分红率过高（&gt;80%）的公司
                    </li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-blue-700">📊 分析指标</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      股息收益率：年度股息/股价
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      分红率：股息/每股收益
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      股息增长率：年度股息增长幅度
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      自由现金流覆盖率：现金流/股息支出
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 知识提示 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">💰 股息投资知识</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <strong>股息收益率：</strong>衡量股息投资回报的重要指标，计算公式为年度股息除以股价。
          </div>
          <div>
            <strong>除权除息：</strong>股票分红后会进行除权除息，股价会相应调整，投资者总资产不变。
          </div>
          <div>
            <strong>股息税：</strong>个人投资者获得的股息需要缴纳个人所得税，税率根据持股期限而定。
          </div>
          <div>
            <strong>投资提醒：</strong>股息投资适合追求稳定收益的长期投资者，但也要关注公司基本面变化。
          </div>
        </CardContent>
      </Card>
    </div>
  );
};