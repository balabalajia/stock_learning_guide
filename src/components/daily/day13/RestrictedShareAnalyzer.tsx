/**
 * 限售股分析器组件
 * 
 * 功能说明：
 * - 分析限售股解禁对股价的潜在影响
 * - 计算解禁压力和市场冲击
 * - 提供解禁时间表和投资策略建议
 * 
 *
 * 
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, Calendar, TrendingDown, Shield, Clock } from 'lucide-react';

/**
 * 限售股解禁数据接口
 */
interface RestrictedShareData {
  unlockDate: string;
  unlockShares: number;
  unlockType: 'IPO' | 'additional' | 'private' | 'employee' | 'other';
  currentPrice: number;
  unlockValue: number;
  costPrice?: number;
}

/**
 * 解禁分析结果接口
 */
interface UnlockAnalysisResult {
  totalUnlockShares: number;
  totalUnlockValue: number;
  circulatingShares: number;
  unlockRatio: number;
  pressureLevel: 'low' | 'medium' | 'high' | 'extreme';
  potentialImpact: number;
  riskAssessment: string;
  tradingStrategy: string;
  timelineAnalysis: string[];
  recommendations: string[];
}

/**
 * 限售股分析器组件
 * 
 * @returns {JSX.Element} 限售股分析器组件
 */
export const RestrictedShareAnalyzer: React.FC = () => {
  const [unlockData, setUnlockData] = useState<RestrictedShareData[]>([]);
  const [circulatingShares, setCirculatingShares] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');
  const [analysisResult, setAnalysisResult] = useState<UnlockAnalysisResult | null>(null);
  
  // 新增解禁记录的表单状态
  const [newUnlock, setNewUnlock] = useState<Partial<RestrictedShareData>>({
    unlockDate: '',
    unlockShares: 0,
    unlockType: 'IPO',
    currentPrice: 0,
    costPrice: 0
  });

  /**
   * 添加解禁记录
   */
  const addUnlockRecord = () => {
    if (!newUnlock.unlockDate || !newUnlock.unlockShares || !currentPrice) {
      return;
    }

    const price = parseFloat(currentPrice);
    const shares = newUnlock.unlockShares;
    const unlockValue = shares * price;

    const record: RestrictedShareData = {
      unlockDate: newUnlock.unlockDate,
      unlockShares: shares,
      unlockType: newUnlock.unlockType || 'IPO',
      currentPrice: price,
      unlockValue,
      costPrice: newUnlock.costPrice || 0
    };

    setUnlockData(prev => [...prev, record].sort((a, b) => 
      new Date(a.unlockDate).getTime() - new Date(b.unlockDate).getTime()
    ));

    // 重置表单
    setNewUnlock({
      unlockDate: '',
      unlockShares: 0,
      unlockType: 'IPO',
      currentPrice: 0,
      costPrice: 0
    });
  };

  /**
   * 删除解禁记录
   */
  const removeUnlockRecord = (index: number) => {
    setUnlockData(prev => prev.filter((_, i) => i !== index));
  };

  /**
   * 分析解禁影响
   */
  const analyzeUnlockImpact = () => {
    if (unlockData.length === 0 || !circulatingShares) {
      return;
    }

    const circulating = parseFloat(circulatingShares) * 10000; // 转换为股
    const totalUnlockShares = unlockData.reduce((sum, item) => sum + item.unlockShares, 0);
    const totalUnlockValue = unlockData.reduce((sum, item) => sum + item.unlockValue, 0);
    const unlockRatio = (totalUnlockShares / circulating) * 100;

    // 评估压力等级
    let pressureLevel: 'low' | 'medium' | 'high' | 'extreme';
    let potentialImpact: number;
    let riskAssessment: string;
    let tradingStrategy: string;

    if (unlockRatio < 5) {
      pressureLevel = 'low';
      potentialImpact = 2;
      riskAssessment = '解禁压力较小，对股价影响有限，市场消化能力较强。';
      tradingStrategy = '可以正常持有，关注解禁日前后的交易量变化。';
    } else if (unlockRatio < 15) {
      pressureLevel = 'medium';
      potentialImpact = 8;
      riskAssessment = '解禁压力适中，可能对股价造成一定冲击，需要关注市场情绪。';
      tradingStrategy = '建议在解禁前适当减仓，解禁后寻找低位买入机会。';
    } else if (unlockRatio < 30) {
      pressureLevel = 'high';
      potentialImpact = 15;
      riskAssessment = '解禁压力较大，可能对股价造成显著冲击，投资者需要谨慎应对。';
      tradingStrategy = '建议提前减仓避险，等待解禁压力释放后再考虑买入。';
    } else {
      pressureLevel = 'extreme';
      potentialImpact = 25;
      riskAssessment = '解禁压力极大，可能对股价造成严重冲击，存在较大投资风险。';
      tradingStrategy = '强烈建议提前清仓避险，短期内避免参与该股票交易。';
    }

    // 时间线分析
    const timelineAnalysis: string[] = [];
    const now = new Date();
    
    unlockData.forEach((item, index) => {
      const unlockDate = new Date(item.unlockDate);
      const daysUntilUnlock = Math.ceil((unlockDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilUnlock > 0) {
        timelineAnalysis.push(
          `${item.unlockDate}：${(item.unlockShares / 10000).toFixed(0)}万股解禁（${item.unlockType}），距今${daysUntilUnlock}天`
        );
      } else {
        timelineAnalysis.push(
          `${item.unlockDate}：${(item.unlockShares / 10000).toFixed(0)}万股已解禁（${item.unlockType}），${Math.abs(daysUntilUnlock)}天前`
        );
      }
    });

    // 投资建议
    const recommendations: string[] = [];
    
    if (pressureLevel === 'low') {
      recommendations.push('解禁压力较小，可以正常持有');
      recommendations.push('关注解禁日前后的成交量变化');
      recommendations.push('如有回调可考虑适当加仓');
    } else if (pressureLevel === 'medium') {
      recommendations.push('建议在解禁前1-2周适当减仓');
      recommendations.push('关注大股东和机构的减持意向');
      recommendations.push('解禁后如出现超跌可考虑分批买入');
    } else if (pressureLevel === 'high') {
      recommendations.push('建议提前1个月开始减仓');
      recommendations.push('避免在解禁日前后进行大额交易');
      recommendations.push('等待解禁压力完全释放后再考虑买入');
    } else {
      recommendations.push('强烈建议提前清仓避险');
      recommendations.push('短期内避免参与该股票交易');
      recommendations.push('关注公司基本面是否发生重大变化');
    }

    const result: UnlockAnalysisResult = {
      totalUnlockShares,
      totalUnlockValue,
      circulatingShares: circulating,
      unlockRatio,
      pressureLevel,
      potentialImpact,
      riskAssessment,
      tradingStrategy,
      timelineAnalysis,
      recommendations
    };

    setAnalysisResult(result);
  };

  /**
   * 重置分析
   */
  const resetAnalysis = () => {
    setUnlockData([]);
    setCirculatingShares('');
    setCurrentPrice('');
    setAnalysisResult(null);
  };

  /**
   * 格式化数字显示
   */
  const formatNumber = (num: number, unit: string = '') => {
    if (num >= 100000000) {
      return `${(num / 100000000).toFixed(2)}亿${unit}`;
    } else if (num >= 10000) {
      return `${(num / 10000).toFixed(2)}万${unit}`;
    } else {
      return `${num.toFixed(2)}${unit}`;
    }
  };

  /**
   * 获取解禁类型文本
   */
  const getUnlockTypeText = (type: string) => {
    switch (type) {
      case 'IPO':
        return 'IPO限售';
      case 'additional':
        return '增发限售';
      case 'private':
        return '定向增发';
      case 'employee':
        return '员工持股';
      case 'other':
        return '其他限售';
      default:
        return '未知';
    }
  };

  /**
   * 获取压力等级颜色
   */
  const getPressureLevelColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'extreme':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取压力等级文本
   */
  const getPressureLevelText = (level: string) => {
    switch (level) {
      case 'low':
        return '压力较小';
      case 'medium':
        return '压力适中';
      case 'high':
        return '压力较大';
      case 'extreme':
        return '压力极大';
      default:
        return '未知';
    }
  };

  return (
    <div className="w-full space-y-6">
      <Tabs defaultValue="input" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="input">数据录入</TabsTrigger>
          <TabsTrigger value="analysis">解禁分析</TabsTrigger>
          <TabsTrigger value="strategy">投资策略</TabsTrigger>
        </TabsList>

        <TabsContent value="input" className="space-y-6">
          {/* 基础信息输入 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                基础信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">流通股本（万股）</label>
                  <Input
                    type="number"
                    placeholder="如：50000"
                    value={circulatingShares}
                    onChange={(e) => setCirculatingShares(e.target.value)}
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">当前股价（元）</label>
                  <Input
                    type="number"
                    placeholder="如：25.50"
                    value={currentPrice}
                    onChange={(e) => setCurrentPrice(e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 解禁记录录入 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                解禁记录录入
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">解禁日期</label>
                  <Input
                    type="date"
                    value={newUnlock.unlockDate}
                    onChange={(e) => setNewUnlock(prev => ({...prev, unlockDate: e.target.value}))}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">解禁股数（万股）</label>
                  <Input
                    type="number"
                    placeholder="如：5000"
                    value={newUnlock.unlockShares || ''}
                    onChange={(e) => setNewUnlock(prev => ({...prev, unlockShares: parseFloat(e.target.value) * 10000}))}
                    min="0"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">解禁类型</label>
                  <select 
                    className="w-full p-2 border rounded-md"
                    value={newUnlock.unlockType}
                    onChange={(e) => setNewUnlock(prev => ({...prev, unlockType: e.target.value as any}))}
                  >
                    <option value="IPO">IPO限售</option>
                    <option value="additional">增发限售</option>
                    <option value="private">定向增发</option>
                    <option value="employee">员工持股</option>
                    <option value="other">其他限售</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">成本价（元，可选）</label>
                  <Input
                    type="number"
                    placeholder="如：10.00"
                    value={newUnlock.costPrice || ''}
                    onChange={(e) => setNewUnlock(prev => ({...prev, costPrice: parseFloat(e.target.value)}))}
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              
              <Button 
                onClick={addUnlockRecord}
                disabled={!newUnlock.unlockDate || !newUnlock.unlockShares || !currentPrice}
              >
                添加解禁记录
              </Button>
            </CardContent>
          </Card>

          {/* 解禁记录列表 */}
          {unlockData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>解禁记录列表</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {unlockData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{item.unlockDate}</span>
                          <Badge variant="outline">
                            {getUnlockTypeText(item.unlockType)}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          解禁股数：{formatNumber(item.unlockShares, '股')} | 
                          解禁市值：{formatNumber(item.unlockValue, '元')}
                          {item.costPrice && item.costPrice > 0 && (
                            <> | 成本价：¥{item.costPrice.toFixed(2)}</>
                          )}
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => removeUnlockRecord(index)}
                      >
                        删除
                      </Button>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4">
                  <Button 
                    onClick={analyzeUnlockImpact}
                    disabled={!circulatingShares}
                    className="w-full"
                  >
                    开始分析解禁影响
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          {analysisResult ? (
            <div className="space-y-6">
              {/* 解禁压力概览 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5" />
                    解禁压力分析
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* 关键指标 */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-lg font-bold text-blue-600">
                        {formatNumber(analysisResult.totalUnlockShares, '股')}
                      </div>
                      <div className="text-sm text-muted-foreground">解禁股数</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-lg font-bold text-purple-600">
                        {formatNumber(analysisResult.totalUnlockValue, '元')}
                      </div>
                      <div className="text-sm text-muted-foreground">解禁市值</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-lg font-bold text-orange-600">
                        {analysisResult.unlockRatio.toFixed(1)}%
                      </div>
                      <div className="text-sm text-muted-foreground">解禁比例</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-lg font-bold text-red-600">
                        -{analysisResult.potentialImpact}%
                      </div>
                      <div className="text-sm text-muted-foreground">潜在冲击</div>
                    </div>
                  </div>

                  {/* 压力等级 */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">解禁压力等级</span>
                      <Badge className={getPressureLevelColor(analysisResult.pressureLevel)}>
                        {getPressureLevelText(analysisResult.pressureLevel)}
                      </Badge>
                    </div>
                    <Progress value={analysisResult.unlockRatio} className="h-4" />
                    <div className="text-xs text-muted-foreground text-center">
                      解禁股数占流通股比例：{analysisResult.unlockRatio.toFixed(1)}%
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 风险评估 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    风险评估
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg">
                    <h4 className="font-semibold mb-2">风险分析</h4>
                    <p className="text-sm">{analysisResult.riskAssessment}</p>
                  </div>

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold mb-2 text-blue-800">交易策略</h4>
                    <p className="text-sm text-blue-700">{analysisResult.tradingStrategy}</p>
                  </div>
                </CardContent>
              </Card>

              {/* 时间线分析 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    解禁时间线
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analysisResult.timelineAnalysis.map((item, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                        <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <div className="text-muted-foreground">
                  请先在"数据录入"页面添加解禁记录并进行分析
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="strategy" className="space-y-6">
          {/* 投资建议 */}
          {analysisResult && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  投资建议
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analysisResult.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-sm">{recommendation}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* 限售股投资策略指南 */}
          <Card>
            <CardHeader>
              <CardTitle>📋 限售股投资策略指南</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-semibold text-green-700">✅ 应对策略</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      提前关注解禁时间表，做好资金安排
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      分析大股东减持意向和历史行为
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      关注公司基本面变化和业绩表现
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                      利用解禁带来的价格波动寻找机会
                    </li>
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-red-700">⚠️ 风险提示</h4>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      大规模解禁可能造成股价大幅下跌
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      解禁前后市场情绪可能过度反应
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      流动性增加可能影响股价稳定性
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                      需要关注解禁股东的减持计划
                    </li>
                  </ul>
                </div>
              </div>

              <div className="p-4 bg-yellow-50 rounded-lg">
                <h4 className="font-semibold mb-2 text-yellow-800">💡 投资提醒</h4>
                <p className="text-sm text-yellow-700">
                  限售股解禁是正常的市场行为，投资者应该理性看待。关键是要提前做好准备，
                  根据解禁规模和市场环境制定合适的投资策略，避免盲目恐慌或过度乐观。
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 重置按钮 */}
          <div className="flex justify-center">
            <Button variant="outline" onClick={resetAnalysis}>
              重置所有数据
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* 知识提示 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">🔒 限售股知识</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <strong>限售股：</strong>在一定期限内不能在二级市场流通的股票，包括IPO限售、增发限售等类型。
          </div>
          <div>
            <strong>解禁：</strong>限售期满后，限售股可以在二级市场自由交易，可能对股价产生冲击。
          </div>
          <div>
            <strong>解禁压力：</strong>解禁股数占流通股比例越高，对股价的潜在冲击越大。
          </div>
          <div>
            <strong>投资策略：</strong>关注解禁时间表，提前做好风险管理，理性应对市场波动。
          </div>
        </CardContent>
      </Card>
    </div>
  );
};