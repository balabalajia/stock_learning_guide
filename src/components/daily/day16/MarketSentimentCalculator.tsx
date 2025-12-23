/**
 * 市场情绪计算器组件
 * 
 * 功能说明：
 * - 计算涨跌家数比例
 * - 分析涨跌停家数
 * - 评估市场整体情绪
 * - 提供情绪指标解读
 * 
 *
 * 
 */

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';

/**
 * 市场数据接口定义
 */
interface MarketData {
  /** 上涨家数 */
  risingStocks: number;
  /** 下跌家数 */
  fallingStocks: number;
  /** 平盘家数 */
  flatStocks: number;
  /** 涨停家数 */
  limitUpStocks: number;
  /** 跌停家数 */
  limitDownStocks: number;
  /** 总股票数 */
  totalStocks: number;
}

/**
 * 情绪分析结果接口
 */
interface SentimentAnalysis {
  /** 涨跌比例 */
  risingRatio: number;
  /** 情绪等级 */
  sentimentLevel: 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';
  /** 情绪描述 */
  sentimentDescription: string;
  /** 涨跌停比例 */
  limitRatio: number;
  /** 市场活跃度 */
  marketActivity: 'high' | 'medium' | 'low';
}

/**
 * 市场情绪计算器组件
 */
export const MarketSentimentCalculator: React.FC = () => {
  // 市场数据状态
  const [marketData, setMarketData] = useState<MarketData>({
    risingStocks: 0,
    fallingStocks: 0,
    flatStocks: 0,
    limitUpStocks: 0,
    limitDownStocks: 0,
    totalStocks: 0
  });

  // 是否显示分析结果
  const [showAnalysis, setShowAnalysis] = useState(false);

  /**
   * 计算市场情绪分析
   */
  const sentimentAnalysis = useMemo((): SentimentAnalysis | null => {
    const { risingStocks, fallingStocks, flatStocks, limitUpStocks, limitDownStocks } = marketData;
    const totalActive = risingStocks + fallingStocks;
    
    if (totalActive === 0) return null;

    // 计算涨跌比例
    const risingRatio = (risingStocks / totalActive) * 100;
    
    // 计算涨跌停比例
    const totalLimit = limitUpStocks + limitDownStocks;
    const limitRatio = totalLimit > 0 ? (limitUpStocks / totalLimit) * 100 : 50;

    // 判断情绪等级
    let sentimentLevel: SentimentAnalysis['sentimentLevel'];
    let sentimentDescription: string;
    
    if (risingRatio >= 70) {
      sentimentLevel = 'strong_bullish';
      sentimentDescription = '市场情绪极度乐观，多头力量强劲';
    } else if (risingRatio >= 55) {
      sentimentLevel = 'bullish';
      sentimentDescription = '市场情绪偏乐观，上涨动能较强';
    } else if (risingRatio >= 45) {
      sentimentLevel = 'neutral';
      sentimentDescription = '市场情绪中性，多空力量相对均衡';
    } else if (risingRatio >= 30) {
      sentimentLevel = 'bearish';
      sentimentDescription = '市场情绪偏悲观，下跌压力较大';
    } else {
      sentimentLevel = 'strong_bearish';
      sentimentDescription = '市场情绪极度悲观，空头力量占主导';
    }

    // 判断市场活跃度
    let marketActivity: SentimentAnalysis['marketActivity'];
    if (totalLimit >= totalActive * 0.1) {
      marketActivity = 'high';
    } else if (totalLimit >= totalActive * 0.05) {
      marketActivity = 'medium';
    } else {
      marketActivity = 'low';
    }

    return {
      risingRatio,
      sentimentLevel,
      sentimentDescription,
      limitRatio,
      marketActivity
    };
  }, [marketData]);

  /**
   * 处理输入变化
   */
  const handleInputChange = (field: keyof MarketData, value: string) => {
    const numValue = parseInt(value) || 0;
    setMarketData(prev => ({
      ...prev,
      [field]: numValue,
      totalStocks: field === 'totalStocks' ? numValue : prev.totalStocks
    }));
  };

  /**
   * 执行分析
   */
  const handleAnalyze = () => {
    const total = marketData.risingStocks + marketData.fallingStocks + marketData.flatStocks;
    if (total > 0) {
      setMarketData(prev => ({ ...prev, totalStocks: total }));
      setShowAnalysis(true);
    }
  };

  /**
   * 重置数据
   */
  const handleReset = () => {
    setMarketData({
      risingStocks: 0,
      fallingStocks: 0,
      flatStocks: 0,
      limitUpStocks: 0,
      limitDownStocks: 0,
      totalStocks: 0
    });
    setShowAnalysis(false);
  };

  /**
   * 获取情绪等级对应的颜色和图标
   */
  const getSentimentDisplay = (level: SentimentAnalysis['sentimentLevel']) => {
    switch (level) {
      case 'strong_bullish':
        return { color: 'bg-green-500', icon: TrendingUp, text: '极度乐观' };
      case 'bullish':
        return { color: 'bg-green-400', icon: TrendingUp, text: '偏乐观' };
      case 'neutral':
        return { color: 'bg-yellow-400', icon: Minus, text: '中性' };
      case 'bearish':
        return { color: 'bg-red-400', icon: TrendingDown, text: '偏悲观' };
      case 'strong_bearish':
        return { color: 'bg-red-500', icon: TrendingDown, text: '极度悲观' };
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* 数据输入区域 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            市场数据输入
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="risingStocks">上涨家数</Label>
              <Input
                id="risingStocks"
                type="number"
                placeholder="输入上涨股票数量"
                value={marketData.risingStocks || ''}
                onChange={(e) => handleInputChange('risingStocks', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="fallingStocks">下跌家数</Label>
              <Input
                id="fallingStocks"
                type="number"
                placeholder="输入下跌股票数量"
                value={marketData.fallingStocks || ''}
                onChange={(e) => handleInputChange('fallingStocks', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="flatStocks">平盘家数</Label>
              <Input
                id="flatStocks"
                type="number"
                placeholder="输入平盘股票数量"
                value={marketData.flatStocks || ''}
                onChange={(e) => handleInputChange('flatStocks', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="limitUpStocks">涨停家数</Label>
              <Input
                id="limitUpStocks"
                type="number"
                placeholder="输入涨停股票数量"
                value={marketData.limitUpStocks || ''}
                onChange={(e) => handleInputChange('limitUpStocks', e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="limitDownStocks">跌停家数</Label>
              <Input
                id="limitDownStocks"
                type="number"
                placeholder="输入跌停股票数量"
                value={marketData.limitDownStocks || ''}
                onChange={(e) => handleInputChange('limitDownStocks', e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex gap-2 pt-4">
            <Button onClick={handleAnalyze} className="flex-1">
              分析市场情绪
            </Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 分析结果区域 */}
      {showAnalysis && sentimentAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              市场情绪分析结果
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 基础数据统计 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {marketData.risingStocks}
                </div>
                <div className="text-sm text-muted-foreground">上涨家数</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {marketData.fallingStocks}
                </div>
                <div className="text-sm text-muted-foreground">下跌家数</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-green-500">
                  {marketData.limitUpStocks}
                </div>
                <div className="text-sm text-muted-foreground">涨停家数</div>
              </div>
              <div className="text-center p-3 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-red-500">
                  {marketData.limitDownStocks}
                </div>
                <div className="text-sm text-muted-foreground">跌停家数</div>
              </div>
            </div>

            <Separator />

            {/* 情绪分析 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">市场情绪等级：</span>
                <div className="flex items-center gap-2">
                  {(() => {
                    const display = getSentimentDisplay(sentimentAnalysis.sentimentLevel);
                    const Icon = display.icon;
                    return (
                      <>
                        <Badge className={`${display.color} text-white`}>
                          <Icon className="h-4 w-4 mr-1" />
                          {display.text}
                        </Badge>
                      </>
                    );
                  })()}
                </div>
              </div>

              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm">{sentimentAnalysis.sentimentDescription}</p>
              </div>

              {/* 详细指标 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>涨跌比例：</span>
                    <span className="font-semibold">
                      {sentimentAnalysis.risingRatio.toFixed(1)}% : {(100 - sentimentAnalysis.risingRatio).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${sentimentAnalysis.risingRatio}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>涨跌停比例：</span>
                    <span className="font-semibold">
                      {sentimentAnalysis.limitRatio.toFixed(1)}% : {(100 - sentimentAnalysis.limitRatio).toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${sentimentAnalysis.limitRatio}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 市场活跃度 */}
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">市场活跃度：</span>
                <Badge variant={
                  sentimentAnalysis.marketActivity === 'high' ? 'default' :
                  sentimentAnalysis.marketActivity === 'medium' ? 'secondary' : 'outline'
                }>
                  {sentimentAnalysis.marketActivity === 'high' ? '高' :
                   sentimentAnalysis.marketActivity === 'medium' ? '中' : '低'}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 使用说明 */}
      <Card>
        <CardHeader>
          <CardTitle>使用说明</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• 输入当日的涨跌家数和涨跌停家数数据</p>
          <p>• 系统将自动计算涨跌比例和市场情绪等级</p>
          <p>• 涨跌比例 &gt; 55% 表示市场偏强，&lt; 45% 表示市场偏弱</p>
          <p>• 涨跌停家数反映市场的活跃度和极端情绪</p>
          <p>• 建议结合其他指标综合判断市场趋势</p>
        </CardContent>
      </Card>
    </div>
  );
};