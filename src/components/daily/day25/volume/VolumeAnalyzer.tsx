/**
 * 成交量分析器组件
 * 分析K线与成交量的关系，提供量价配合分析功能
 * 帮助用户理解成交量在K线分析中的重要作用
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  CheckCircle,
  Info,
  Activity,
  Target,
  Lightbulb
} from 'lucide-react';

/**
 * K线数据接口
 */
interface KLineData {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  date?: string;
}

/**
 * 量价分析结果接口
 */
interface VolumeAnalysisResult {
  klineType: string;
  volumeLevel: 'low' | 'normal' | 'high' | 'extreme';
  volumeRatio: number;
  priceChange: number;
  priceChangePercent: number;
  signal: 'bullish' | 'bearish' | 'neutral' | 'warning';
  confidence: number;
  analysis: string;
  recommendation: string;
  riskLevel: 'low' | 'medium' | 'high';
}

/**
 * 成交量分析器主组件
 */
export const VolumeAnalyzer: React.FC = () => {
  // 状态管理
  const [klineData, setKlineData] = useState<KLineData>({
    open: 10.00,
    high: 10.50,
    low: 9.80,
    close: 10.30,
    volume: 1000000
  });
  
  const [avgVolume, setAvgVolume] = useState<number>(800000);
  const [analysisResult, setAnalysisResult] = useState<VolumeAnalysisResult | null>(null);
  const [historicalData, setHistoricalData] = useState<KLineData[]>([]);

  /**
   * 计算K线类型
   */
  const getKLineType = (data: KLineData): string => {
    const { open, high, low, close } = data;
    const bodySize = Math.abs(close - open);
    const totalRange = high - low;
    const bodyRatio = bodySize / totalRange;
    const upperShadow = high - Math.max(open, close);
    const lowerShadow = Math.min(open, close) - low;
    
    const isRed = close > open;
    
    // 判断K线类型
    if (bodyRatio > 0.7) {
      return isRed ? '大阳线' : '大阴线';
    } else if (bodyRatio < 0.1) {
      if (Math.abs(upperShadow - lowerShadow) < totalRange * 0.1) {
        return '十字星';
      } else if (lowerShadow > upperShadow * 2) {
        return '锤子线/上吊线';
      } else if (upperShadow > lowerShadow * 2) {
        return '流星线/倒锤子';
      } else {
        return '纺锤线';
      }
    } else if (bodyRatio < 0.3) {
      if (lowerShadow > bodySize * 2) {
        return '锤子线/上吊线';
      } else if (upperShadow > bodySize * 2) {
        return '流星线';
      } else {
        return '小阳线/小阴线';
      }
    } else {
      return isRed ? '中阳线' : '中阴线';
    }
  };

  /**
   * 计算成交量水平
   */
  const getVolumeLevel = (volume: number, avgVolume: number): 'low' | 'normal' | 'high' | 'extreme' => {
    const ratio = volume / avgVolume;
    if (ratio < 0.5) return 'low';
    if (ratio < 1.5) return 'normal';
    if (ratio < 3.0) return 'high';
    return 'extreme';
  };

  /**
   * 分析量价关系
   */
  const analyzeVolumePrice = (data: KLineData, avgVol: number): VolumeAnalysisResult => {
    const { open, close, volume } = data;
    const priceChange = close - open;
    const priceChangePercent = (priceChange / open) * 100;
    const volumeRatio = volume / avgVol;
    const klineType = getKLineType(data);
    const volumeLevel = getVolumeLevel(volume, avgVol);
    
    let signal: 'bullish' | 'bearish' | 'neutral' | 'warning' = 'neutral';
    let confidence = 50;
    let analysis = '';
    let recommendation = '';
    let riskLevel: 'low' | 'medium' | 'high' = 'medium';

    // 量价配合分析逻辑
    if (priceChange > 0) { // 上涨
      if (volumeLevel === 'high' || volumeLevel === 'extreme') {
        signal = 'bullish';
        confidence = 80;
        analysis = '价涨量增，多头力量强劲，上涨趋势得到成交量确认，属于健康的上涨形态。';
        recommendation = '可以考虑买入或持有，但需要关注后续量价配合情况。';
        riskLevel = 'low';
      } else if (volumeLevel === 'low') {
        signal = 'warning';
        confidence = 30;
        analysis = '价涨量缩，上涨缺乏成交量支撑，可能是虚假突破或上涨乏力的表现。';
        recommendation = '谨慎对待，等待成交量放大确认或寻找其他机会。';
        riskLevel = 'high';
      } else {
        signal = 'neutral';
        confidence = 60;
        analysis = '价涨量平，上涨得到一定程度的成交量支撑，但力度一般。';
        recommendation = '可以观望，等待更明确的量价信号。';
        riskLevel = 'medium';
      }
    } else if (priceChange < 0) { // 下跌
      if (volumeLevel === 'high' || volumeLevel === 'extreme') {
        signal = 'bearish';
        confidence = 80;
        analysis = '价跌量增，空头力量强劲，下跌趋势得到成交量确认，卖压沉重。';
        recommendation = '应该考虑卖出或减仓，避免进一步损失。';
        riskLevel = 'high';
      } else if (volumeLevel === 'low') {
        signal = 'neutral';
        confidence = 40;
        analysis = '价跌量缩，下跌缺乏成交量支撑，可能是技术性调整或即将止跌。';
        recommendation = '可以观望，如果是优质股票可考虑逢低布局。';
        riskLevel = 'medium';
      } else {
        signal = 'bearish';
        confidence = 60;
        analysis = '价跌量平，下跌得到一定成交量确认，但空头力量不算太强。';
        recommendation = '谨慎操作，等待进一步的市场信号。';
        riskLevel = 'medium';
      }
    } else { // 横盘
      if (volumeLevel === 'high' || volumeLevel === 'extreme') {
        signal = 'warning';
        confidence = 70;
        analysis = '价平量增，市场出现大量换手，可能是变盘前兆，需要密切关注。';
        recommendation = '保持警惕，准备应对可能的方向性突破。';
        riskLevel = 'medium';
      } else {
        signal = 'neutral';
        confidence = 30;
        analysis = '价平量平，市场处于平衡状态，多空力量相当。';
        recommendation = '继续观望，等待明确的方向性信号。';
        riskLevel = 'low';
      }
    }

    // 根据K线类型调整分析
    if (klineType.includes('大阳线') && volumeLevel === 'high') {
      confidence = Math.min(confidence + 20, 95);
      analysis += ' 大阳线配合放量，是非常强烈的看涨信号。';
    } else if (klineType.includes('大阴线') && volumeLevel === 'high') {
      confidence = Math.min(confidence + 20, 95);
      analysis += ' 大阴线配合放量，是非常强烈的看跌信号。';
    } else if (klineType.includes('十字星') && volumeLevel === 'high') {
      signal = 'warning';
      analysis += ' 十字星配合放量，市场可能面临重要变盘。';
    }

    return {
      klineType,
      volumeLevel,
      volumeRatio,
      priceChange,
      priceChangePercent,
      signal,
      confidence,
      analysis,
      recommendation,
      riskLevel
    };
  };

  /**
   * 处理分析
   */
  const handleAnalyze = () => {
    const result = analyzeVolumePrice(klineData, avgVolume);
    setAnalysisResult(result);
  };

  /**
   * 添加到历史数据
   */
  const addToHistory = () => {
    if (analysisResult) {
      const newData = { ...klineData, date: new Date().toLocaleDateString() };
      setHistoricalData(prev => [newData, ...prev.slice(0, 9)]); // 保留最近10条
    }
  };

  /**
   * 获取信号颜色
   */
  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'bullish': return 'bg-green-100 text-green-800';
      case 'bearish': return 'bg-red-100 text-red-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取信号图标
   */
  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case 'bullish': return <TrendingUp className="h-4 w-4" />;
      case 'bearish': return <TrendingDown className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  /**
   * 获取成交量水平颜色
   */
  const getVolumeLevelColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-blue-100 text-blue-800';
      case 'normal': return 'bg-gray-100 text-gray-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'extreme': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 渲染K线可视化
   */
  const renderKLineChart = () => {
    const { open, high, low, close } = klineData;
    const isRed = close > open;
    const bodyTop = Math.max(open, close);
    const bodyBottom = Math.min(open, close);
    const range = high - low;
    const bodyHeight = Math.abs(close - open);
    
    if (range === 0) return null;
    
    const upperShadowHeight = ((high - bodyTop) / range) * 100;
    const bodyHeightPercent = (bodyHeight / range) * 100;
    const lowerShadowHeight = ((bodyBottom - low) / range) * 100;

    return (
      <div className="flex items-end justify-center space-x-4 h-40">
        {/* K线图 */}
        <div className="flex flex-col items-center space-y-2">
          <div className="text-xs text-muted-foreground">K线</div>
          <div className="relative w-12 h-32 bg-gray-50 rounded border">
            {/* 上影线 */}
            {upperShadowHeight > 0 && (
              <div 
                className="absolute left-1/2 transform -translate-x-1/2 w-0.5 bg-gray-600"
                style={{
                  top: '2px',
                  height: `${Math.max(upperShadowHeight * 0.9, 1)}px`
                }}
              />
            )}
            
            {/* 实体 */}
            <div 
              className={`absolute left-1/2 transform -translate-x-1/2 w-6 ${
                isRed ? 'bg-red-500' : 'bg-green-500'
              } border`}
              style={{
                top: `${2 + upperShadowHeight * 0.9}px`,
                height: `${Math.max(bodyHeightPercent * 0.9, 2)}px`
              }}
            />
            
            {/* 下影线 */}
            {lowerShadowHeight > 0 && (
              <div 
                className="absolute left-1/2 transform -translate-x-1/2 w-0.5 bg-gray-600"
                style={{
                  bottom: '2px',
                  height: `${Math.max(lowerShadowHeight * 0.9, 1)}px`
                }}
              />
            )}
          </div>
        </div>

        {/* 成交量柱 */}
        <div className="flex flex-col items-center space-y-2">
          <div className="text-xs text-muted-foreground">成交量</div>
          <div className="relative w-12 h-32 bg-gray-50 rounded border flex items-end justify-center p-1">
            <div 
              className={`w-8 ${
                klineData.volume > avgVolume ? 'bg-orange-500' : 'bg-gray-400'
              } rounded-t`}
              style={{
                height: `${Math.min((klineData.volume / (avgVolume * 2)) * 100, 100)}%`
              }}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            成交量分析器
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="analyzer" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="analyzer">量价分析</TabsTrigger>
              <TabsTrigger value="history">历史记录</TabsTrigger>
              <TabsTrigger value="guide">分析指南</TabsTrigger>
            </TabsList>

            <TabsContent value="analyzer" className="space-y-6">
              {/* 数据输入 */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">K线数据输入</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="open">开盘价</Label>
                      <Input
                        id="open"
                        type="number"
                        step="0.01"
                        value={klineData.open}
                        onChange={(e) => setKlineData(prev => ({
                          ...prev,
                          open: parseFloat(e.target.value) || 0
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="high">最高价</Label>
                      <Input
                        id="high"
                        type="number"
                        step="0.01"
                        value={klineData.high}
                        onChange={(e) => setKlineData(prev => ({
                          ...prev,
                          high: parseFloat(e.target.value) || 0
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="low">最低价</Label>
                      <Input
                        id="low"
                        type="number"
                        step="0.01"
                        value={klineData.low}
                        onChange={(e) => setKlineData(prev => ({
                          ...prev,
                          low: parseFloat(e.target.value) || 0
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="close">收盘价</Label>
                      <Input
                        id="close"
                        type="number"
                        step="0.01"
                        value={klineData.close}
                        onChange={(e) => setKlineData(prev => ({
                          ...prev,
                          close: parseFloat(e.target.value) || 0
                        }))}
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="volume">成交量</Label>
                      <Input
                        id="volume"
                        type="number"
                        value={klineData.volume}
                        onChange={(e) => setKlineData(prev => ({
                          ...prev,
                          volume: parseInt(e.target.value) || 0
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="avgVolume">平均成交量</Label>
                      <Input
                        id="avgVolume"
                        type="number"
                        value={avgVolume}
                        onChange={(e) => setAvgVolume(parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">可视化图表</h4>
                  {renderKLineChart()}
                </div>
              </div>

              <div className="flex gap-3">
                <Button onClick={handleAnalyze} className="flex-1">
                  <Target className="mr-2 h-4 w-4" />
                  开始分析
                </Button>
                {analysisResult && (
                  <Button variant="outline" onClick={addToHistory}>
                    保存记录
                  </Button>
                )}
              </div>

              {/* 分析结果 */}
              {analysisResult && (
                <div className="space-y-4">
                  <Separator />
                  
                  {/* 基础信息 */}
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>K线类型</Label>
                      <Badge variant="outline" className="w-full justify-center">
                        {analysisResult.klineType}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <Label>成交量水平</Label>
                      <Badge className={`w-full justify-center ${getVolumeLevelColor(analysisResult.volumeLevel)}`}>
                        {analysisResult.volumeLevel === 'low' ? '缩量' :
                         analysisResult.volumeLevel === 'normal' ? '正常' :
                         analysisResult.volumeLevel === 'high' ? '放量' : '巨量'}
                      </Badge>
                    </div>
                    <div className="space-y-2">
                      <Label>量比</Label>
                      <div className="text-center font-mono text-lg">
                        {analysisResult.volumeRatio.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* 信号分析 */}
                  <Alert className={`border-l-4 ${
                    analysisResult.signal === 'bullish' ? 'border-l-green-500 bg-green-50' :
                    analysisResult.signal === 'bearish' ? 'border-l-red-500 bg-red-50' :
                    analysisResult.signal === 'warning' ? 'border-l-yellow-500 bg-yellow-50' :
                    'border-l-gray-500 bg-gray-50'
                  }`}>
                    <div className="flex items-center gap-2">
                      {getSignalIcon(analysisResult.signal)}
                      <Badge className={getSignalColor(analysisResult.signal)}>
                        {analysisResult.signal === 'bullish' ? '看涨' :
                         analysisResult.signal === 'bearish' ? '看跌' :
                         analysisResult.signal === 'warning' ? '警示' : '中性'}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        置信度: {analysisResult.confidence}%
                      </span>
                    </div>
                    <AlertDescription className="mt-2">
                      <div className="space-y-2">
                        <div><strong>分析：</strong>{analysisResult.analysis}</div>
                        <div><strong>建议：</strong>{analysisResult.recommendation}</div>
                        <div className="flex items-center gap-2">
                          <strong>风险等级：</strong>
                          <Badge className={
                            analysisResult.riskLevel === 'low' ? 'bg-green-100 text-green-800' :
                            analysisResult.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }>
                            {analysisResult.riskLevel === 'low' ? '低' :
                             analysisResult.riskLevel === 'medium' ? '中' : '高'}
                          </Badge>
                        </div>
                      </div>
                    </AlertDescription>
                  </Alert>

                  {/* 详细数据 */}
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>价格变化:</span>
                        <span className={`font-mono ${
                          analysisResult.priceChange > 0 ? 'text-red-600' : 
                          analysisResult.priceChange < 0 ? 'text-green-600' : 'text-gray-600'
                        }`}>
                          {analysisResult.priceChange > 0 ? '+' : ''}{analysisResult.priceChange.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>涨跌幅:</span>
                        <span className={`font-mono ${
                          analysisResult.priceChangePercent > 0 ? 'text-red-600' : 
                          analysisResult.priceChangePercent < 0 ? 'text-green-600' : 'text-gray-600'
                        }`}>
                          {analysisResult.priceChangePercent > 0 ? '+' : ''}{analysisResult.priceChangePercent.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>当日成交量:</span>
                        <span className="font-mono">{klineData.volume.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>平均成交量:</span>
                        <span className="font-mono">{avgVolume.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="space-y-4">
              <h4 className="font-medium">历史分析记录</h4>
              {historicalData.length === 0 ? (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    暂无历史记录，请先进行量价分析并保存记录。
                  </AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-3">
                  {historicalData.map((data, index) => {
                    const result = analyzeVolumePrice(data, avgVolume);
                    return (
                      <Card key={index} className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{data.date}</Badge>
                            <Badge className={getSignalColor(result.signal)}>
                              {result.signal === 'bullish' ? '看涨' :
                               result.signal === 'bearish' ? '看跌' :
                               result.signal === 'warning' ? '警示' : '中性'}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {result.klineType}
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-xs">
                          <div>开: {data.open}</div>
                          <div>高: {data.high}</div>
                          <div>低: {data.low}</div>
                          <div>收: {data.close}</div>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          成交量: {data.volume.toLocaleString()} (量比: {result.volumeRatio.toFixed(2)})
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            <TabsContent value="guide" className="space-y-4">
              <div className="space-y-6">
                <Alert>
                  <Lightbulb className="h-4 w-4" />
                  <AlertDescription>
                    <strong>量价分析要点：</strong>成交量是价格变动的动力，量价配合分析是技术分析的重要组成部分。
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <h4 className="font-medium">经典量价关系</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Card className="p-4">
                      <h5 className="font-medium text-green-600 mb-2">看涨信号</h5>
                      <ul className="text-sm space-y-1">
                        <li>• 价涨量增：上涨得到成交量确认</li>
                        <li>• 价跌量缩：下跌缺乏动力，可能止跌</li>
                        <li>• 底部放量：可能是主力建仓</li>
                      </ul>
                    </Card>
                    <Card className="p-4">
                      <h5 className="font-medium text-red-600 mb-2">看跌信号</h5>
                      <ul className="text-sm space-y-1">
                        <li>• 价跌量增：下跌得到成交量确认</li>
                        <li>• 价涨量缩：上涨缺乏动力，可能见顶</li>
                        <li>• 顶部放量：可能是主力出货</li>
                      </ul>
                    </Card>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">分析步骤</h4>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center mt-0.5">1</div>
                      <div>
                        <div className="font-medium">观察K线形态</div>
                        <div className="text-sm text-muted-foreground">识别K线类型，判断多空力量对比</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center mt-0.5">2</div>
                      <div>
                        <div className="font-medium">分析成交量</div>
                        <div className="text-sm text-muted-foreground">对比平均成交量，判断市场参与度</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center mt-0.5">3</div>
                      <div>
                        <div className="font-medium">量价配合分析</div>
                        <div className="text-sm text-muted-foreground">结合价格变动和成交量变化，判断趋势强度</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center mt-0.5">4</div>
                      <div>
                        <div className="font-medium">制定策略</div>
                        <div className="text-sm text-muted-foreground">根据分析结果制定相应的交易策略</div>
                      </div>
                    </div>
                  </div>
                </div>

                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>注意事项：</strong>量价分析需要结合市场环境、个股基本面等因素综合判断，不应单独作为投资决策依据。
                  </AlertDescription>
                </Alert>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};