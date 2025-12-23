/**
 * 市场综合分析器组件
 * 
 * 功能说明：
 * - 综合分析市场情绪指标
 * - 提供市场状态评估
 * - 展示关键指标对比
 * - 给出投资建议参考
 * 
 *
 * 
 */

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  BarChart3,
  DollarSign
} from 'lucide-react';

/**
 * 市场指标数据接口
 */
interface MarketIndicators {
  /** 涨跌家数比例 */
  advanceDeclineRatio: number;
  /** 涨跌停比例 */
  limitRatio: number;
  /** 北向资金流向（亿元） */
  northboundFlow: number;
  /** 成交额（万亿） */
  turnover: number;
  /** 新高新低比例 */
  newHighLowRatio: number;
}

/**
 * 市场评估结果接口
 */
interface MarketAssessment {
  /** 综合评分 (0-100) */
  overallScore: number;
  /** 市场状态 */
  marketState: 'strong_bull' | 'bull' | 'neutral' | 'bear' | 'strong_bear';
  /** 风险等级 */
  riskLevel: 'low' | 'medium' | 'high';
  /** 投资建议 */
  recommendation: string;
  /** 关键信号 */
  keySignals: Array<{
    type: 'positive' | 'negative' | 'neutral';
    message: string;
  }>;
}

/**
 * 市场综合分析器组件
 */
export const MarketAnalyzer: React.FC = () => {
  // 市场指标数据
  const [indicators, setIndicators] = useState<MarketIndicators>({
    advanceDeclineRatio: 55,
    limitRatio: 65,
    northboundFlow: 25.8,
    turnover: 0.85,
    newHighLowRatio: 60
  });

  // 是否显示分析结果
  const [showAnalysis, setShowAnalysis] = useState(false);

  /**
   * 计算市场综合评估
   */
  const marketAssessment = useMemo((): MarketAssessment => {
    const { advanceDeclineRatio, limitRatio, northboundFlow, turnover, newHighLowRatio } = indicators;
    
    // 计算各项指标得分 (0-20分)
    const scores = {
      advanceDecline: Math.min(20, Math.max(0, (advanceDeclineRatio - 30) / 40 * 20)),
      limitUp: Math.min(20, Math.max(0, (limitRatio - 30) / 40 * 20)),
      capital: Math.min(20, Math.max(0, (northboundFlow + 50) / 100 * 20)),
      volume: Math.min(20, Math.max(0, (turnover - 0.3) / 1.2 * 20)),
      newHigh: Math.min(20, Math.max(0, (newHighLowRatio - 30) / 40 * 20))
    };
    
    // 综合评分
    const overallScore = Math.round(
      scores.advanceDecline + scores.limitUp + scores.capital + scores.volume + scores.newHigh
    );
    
    // 确定市场状态
    let marketState: MarketAssessment['marketState'];
    if (overallScore >= 80) marketState = 'strong_bull';
    else if (overallScore >= 65) marketState = 'bull';
    else if (overallScore >= 35) marketState = 'neutral';
    else if (overallScore >= 20) marketState = 'bear';
    else marketState = 'strong_bear';
    
    // 确定风险等级
    let riskLevel: MarketAssessment['riskLevel'];
    if (overallScore >= 70) riskLevel = 'low';
    else if (overallScore >= 40) riskLevel = 'medium';
    else riskLevel = 'high';
    
    // 生成投资建议
    let recommendation: string;
    switch (marketState) {
      case 'strong_bull':
        recommendation = '市场情绪极度乐观，可适度增加仓位，但需注意风险控制';
        break;
      case 'bull':
        recommendation = '市场情绪偏乐观，可考虑逐步建仓，关注优质标的';
        break;
      case 'neutral':
        recommendation = '市场情绪中性，建议保持观望，等待明确信号';
        break;
      case 'bear':
        recommendation = '市场情绪偏悲观，建议减少仓位，控制风险';
        break;
      case 'strong_bear':
        recommendation = '市场情绪极度悲观，建议空仓观望，等待底部信号';
        break;
    }
    
    // 生成关键信号
    const keySignals: MarketAssessment['keySignals'] = [];
    
    if (advanceDeclineRatio > 60) {
      keySignals.push({ type: 'positive', message: '涨跌家数比例良好，市场整体偏强' });
    } else if (advanceDeclineRatio < 40) {
      keySignals.push({ type: 'negative', message: '跌家数明显多于涨家数，市场偏弱' });
    }
    
    if (northboundFlow > 20) {
      keySignals.push({ type: 'positive', message: '北向资金大幅流入，外资看好后市' });
    } else if (northboundFlow < -20) {
      keySignals.push({ type: 'negative', message: '北向资金大幅流出，外资态度谨慎' });
    }
    
    if (turnover > 1.0) {
      keySignals.push({ type: 'positive', message: '成交额放大，市场活跃度较高' });
    } else if (turnover < 0.5) {
      keySignals.push({ type: 'negative', message: '成交额萎缩，市场活跃度不足' });
    }
    
    if (limitRatio > 70) {
      keySignals.push({ type: 'positive', message: '涨停家数占优，市场情绪高涨' });
    } else if (limitRatio < 30) {
      keySignals.push({ type: 'negative', message: '跌停家数较多，市场恐慌情绪蔓延' });
    }
    
    return {
      overallScore,
      marketState,
      riskLevel,
      recommendation,
      keySignals
    };
  }, [indicators]);

  /**
   * 处理指标输入变化
   */
  const handleIndicatorChange = (key: keyof MarketIndicators, value: number) => {
    setIndicators(prev => ({
      ...prev,
      [key]: value
    }));
  };

  /**
   * 执行分析
   */
  const handleAnalyze = () => {
    setShowAnalysis(true);
  };

  /**
   * 重置数据
   */
  const handleReset = () => {
    setIndicators({
      advanceDeclineRatio: 55,
      limitRatio: 65,
      northboundFlow: 25.8,
      turnover: 0.85,
      newHighLowRatio: 60
    });
    setShowAnalysis(false);
  };

  /**
   * 获取市场状态显示信息
   */
  const getMarketStateDisplay = (state: MarketAssessment['marketState']) => {
    switch (state) {
      case 'strong_bull':
        return { text: '强势多头', color: 'bg-green-600', icon: TrendingUp };
      case 'bull':
        return { text: '偏多头', color: 'bg-green-500', icon: TrendingUp };
      case 'neutral':
        return { text: '中性震荡', color: 'bg-yellow-500', icon: Activity };
      case 'bear':
        return { text: '偏空头', color: 'bg-red-500', icon: TrendingDown };
      case 'strong_bear':
        return { text: '强势空头', color: 'bg-red-600', icon: TrendingDown };
    }
  };

  /**
   * 获取风险等级显示信息
   */
  const getRiskLevelDisplay = (level: MarketAssessment['riskLevel']) => {
    switch (level) {
      case 'low':
        return { text: '低风险', color: 'bg-green-500' };
      case 'medium':
        return { text: '中等风险', color: 'bg-yellow-500' };
      case 'high':
        return { text: '高风险', color: 'bg-red-500' };
    }
  };

  const marketDisplay = getMarketStateDisplay(marketAssessment.marketState);
  const riskDisplay = getRiskLevelDisplay(marketAssessment.riskLevel);
  const MarketIcon = marketDisplay.icon;

  return (
    <div className="w-full space-y-6">
      {/* 指标输入区域 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            市场指标输入
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 涨跌家数比例 */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-medium">涨跌家数比例</label>
              <span className="text-sm text-muted-foreground">{indicators.advanceDeclineRatio}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={indicators.advanceDeclineRatio}
              onChange={(e) => handleIndicatorChange('advanceDeclineRatio', Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* 涨跌停比例 */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-medium">涨跌停比例</label>
              <span className="text-sm text-muted-foreground">{indicators.limitRatio}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={indicators.limitRatio}
              onChange={(e) => handleIndicatorChange('limitRatio', Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* 北向资金流向 */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-medium">北向资金流向</label>
              <span className="text-sm text-muted-foreground">{indicators.northboundFlow}亿元</span>
            </div>
            <input
              type="range"
              min="-100"
              max="100"
              value={indicators.northboundFlow}
              onChange={(e) => handleIndicatorChange('northboundFlow', Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* 成交额 */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-medium">成交额</label>
              <span className="text-sm text-muted-foreground">{indicators.turnover}万亿</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="2.0"
              step="0.1"
              value={indicators.turnover}
              onChange={(e) => handleIndicatorChange('turnover', Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* 新高新低比例 */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-medium">新高新低比例</label>
              <span className="text-sm text-muted-foreground">{indicators.newHighLowRatio}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={indicators.newHighLowRatio}
              onChange={(e) => handleIndicatorChange('newHighLowRatio', Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={handleAnalyze} className="flex-1">
              开始分析
            </Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 分析结果 */}
      {showAnalysis && (
        <>
          {/* 综合评估 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                市场综合评估
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 综合评分 */}
              <div className="text-center space-y-4">
                <div className="text-4xl font-bold text-primary">
                  {marketAssessment.overallScore}分
                </div>
                <Progress value={marketAssessment.overallScore} className="w-full" />
                <div className="flex justify-center gap-4">
                  <Badge className={`${marketDisplay.color} text-white`}>
                    <MarketIcon className="h-4 w-4 mr-1" />
                    {marketDisplay.text}
                  </Badge>
                  <Badge className={`${riskDisplay.color} text-white`}>
                    {riskDisplay.text}
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* 投资建议 */}
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">投资建议</h4>
                <p className="text-sm">{marketAssessment.recommendation}</p>
              </div>
            </CardContent>
          </Card>

          {/* 关键信号 */}
          <Card>
            <CardHeader>
              <CardTitle>关键市场信号</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {marketAssessment.keySignals.map((signal, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted">
                    {signal.type === 'positive' && (
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    )}
                    {signal.type === 'negative' && (
                      <XCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
                    )}
                    {signal.type === 'neutral' && (
                      <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                    )}
                    <span className="text-sm">{signal.message}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 指标详情 */}
          <Card>
            <CardHeader>
              <CardTitle>指标详细分析</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">涨跌家数比例</span>
                    <span className="font-semibold">{indicators.advanceDeclineRatio}%</span>
                  </div>
                  <Progress value={indicators.advanceDeclineRatio} />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">涨跌停比例</span>
                    <span className="font-semibold">{indicators.limitRatio}%</span>
                  </div>
                  <Progress value={indicators.limitRatio} />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">新高新低比例</span>
                    <span className="font-semibold">{indicators.newHighLowRatio}%</span>
                  </div>
                  <Progress value={indicators.newHighLowRatio} />
                </div>

                <div className="space-y-4">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className={`text-xl font-bold ${indicators.northboundFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {indicators.northboundFlow >= 0 ? '+' : ''}{indicators.northboundFlow}亿
                    </div>
                    <div className="text-sm text-muted-foreground">北向资金</div>
                  </div>
                  
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <div className="text-xl font-bold text-blue-600">
                      {indicators.turnover}万亿
                    </div>
                    <div className="text-sm text-muted-foreground">成交额</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* 使用说明 */}
      <Card>
        <CardHeader>
          <CardTitle>使用说明</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• 调整各项市场指标参数，系统将综合分析市场状态</p>
          <p>• 综合评分基于多个维度的加权计算，分数越高表示市场越强势</p>
          <p>• 投资建议仅供参考，实际投资需结合个人风险承受能力</p>
          <p>• 市场情绪指标具有滞后性，需要结合其他分析方法</p>
          <p>• 建议定期更新数据，跟踪市场情绪变化趋势</p>
        </CardContent>
      </Card>
    </div>
  );
};