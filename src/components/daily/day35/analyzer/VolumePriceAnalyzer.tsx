/**
 * VolumePriceAnalyzer - 量价关系分析器组件
 * 
 * 功能说明：
 * - 分析量价关系的六种经典模式
 * - 提供实时的量价关系判断和操作建议
 * - 支持历史数据分析和趋势预测
 * - 可视化展示量价关系变化
 * 
 * 教学目标：
 * - 帮助用户理解量价关系的基本原理
 * - 掌握六种量价关系模式的特征和含义
 * - 学会根据量价关系制定操作策略
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  AlertCircle, 
  CheckCircle,
  Target,
  Activity
} from 'lucide-react';

/**
 * 价格和成交量数据接口
 */
interface PriceVolumeData {
  date: string;
  price: number;
  volume: number;
  prevPrice: number;
  prevVolume: number;
}

/**
 * 量价关系分析结果接口
 */
interface VolumePriceAnalysis {
  type: 'volume_up_price_up' | 'volume_up_price_down' | 'volume_down_price_up' | 
        'volume_down_price_down' | 'volume_flat_price_up' | 'volume_flat_price_down';
  typeName: string;
  description: string;
  signal: 'bullish' | 'bearish' | 'neutral' | 'warning';
  signalName: string;
  operation: string;
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high';
}

/**
 * 量价关系类型定义
 */
const VOLUME_PRICE_PATTERNS = {
  volume_up_price_up: {
    name: '量增价涨',
    description: '成交量放大，股价上涨，属于健康的上涨模式',
    signal: 'bullish' as const,
    signalName: '看涨信号',
    operation: '可以持股或适量加仓，上涨动能充足',
    baseConfidence: 85
  },
  volume_up_price_down: {
    name: '量增价跌', 
    description: '成交量放大，股价下跌，通常是恐慌性抛售',
    signal: 'bearish' as const,
    signalName: '看跌信号',
    operation: '观望为主，等待企稳信号再考虑介入',
    baseConfidence: 80
  },
  volume_down_price_up: {
    name: '量缩价涨',
    description: '成交量萎缩，股价上涨，上涨动能不足',
    signal: 'warning' as const,
    signalName: '警告信号',
    operation: '谨慎持股，注意风险，可能是假突破',
    baseConfidence: 60
  },
  volume_down_price_down: {
    name: '量缩价跌',
    description: '成交量萎缩，股价下跌，抛压减轻',
    signal: 'neutral' as const,
    signalName: '中性信号',
    operation: '可以关注，等待放量企稳确认底部',
    baseConfidence: 65
  },
  volume_flat_price_up: {
    name: '量平价涨',
    description: '成交量平稳，股价上涨，缺乏持续动能',
    signal: 'warning' as const,
    signalName: '警告信号',
    operation: '保持谨慎，减仓观望，上涨可持续性存疑',
    baseConfidence: 55
  },
  volume_flat_price_down: {
    name: '量平价跌',
    description: '成交量平稳，股价下跌，下跌动能不足',
    signal: 'neutral' as const,
    signalName: '中性信号',
    operation: '可以适当关注，股价可能企稳',
    baseConfidence: 60
  }
};

/**
 * 量价关系分析器主组件
 */
export const VolumePriceAnalyzer: React.FC = () => {
  // 状态管理
  const [currentData, setCurrentData] = useState({
    date: '',
    price: '',
    volume: '',
    prevPrice: '',
    prevVolume: ''
  });
  const [analysisResult, setAnalysisResult] = useState<VolumePriceAnalysis | null>(null);
  const [historicalData, setHistoricalData] = useState<PriceVolumeData[]>([]);
  const [showDetailedAnalysis, setShowDetailedAnalysis] = useState(false);

  /**
   * 计算价格变化百分比
   */
  const calculatePriceChange = useCallback((current: number, previous: number): number => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  }, []);

  /**
   * 计算成交量变化百分比
   */
  const calculateVolumeChange = useCallback((current: number, previous: number): number => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  }, []);

  /**
   * 判断量价关系类型
   */
  const analyzeVolumePriceRelation = useCallback((
    priceChange: number,
    volumeChange: number
  ): VolumePriceAnalysis['type'] => {
    const VOLUME_THRESHOLD = 20; // 成交量变化阈值20%
    const PRICE_THRESHOLD = 1;   // 价格变化阈值1%

    const volumeUp = volumeChange > VOLUME_THRESHOLD;
    const volumeDown = volumeChange < -VOLUME_THRESHOLD;
    const priceUp = priceChange > PRICE_THRESHOLD;
    const priceDown = priceChange < -PRICE_THRESHOLD;

    if (volumeUp && priceUp) return 'volume_up_price_up';
    if (volumeUp && priceDown) return 'volume_up_price_down';
    if (volumeDown && priceUp) return 'volume_down_price_up';
    if (volumeDown && priceDown) return 'volume_down_price_down';
    if (!volumeUp && !volumeDown && priceUp) return 'volume_flat_price_up';
    if (!volumeUp && !volumeDown && priceDown) return 'volume_flat_price_down';
    
    return 'volume_flat_price_up'; // 默认情况
  }, []);

  /**
   * 计算分析置信度
   */
  const calculateConfidence = useCallback((
    type: VolumePriceAnalysis['type'],
    priceChange: number,
    volumeChange: number
  ): number => {
    const pattern = VOLUME_PRICE_PATTERNS[type];
    let confidence = pattern.baseConfidence;

    // 根据变化幅度调整置信度
    const priceChangeAbs = Math.abs(priceChange);
    const volumeChangeAbs = Math.abs(volumeChange);

    if (priceChangeAbs > 5) confidence += 5;
    if (volumeChangeAbs > 50) confidence += 5;
    if (priceChangeAbs > 10) confidence += 5;
    if (volumeChangeAbs > 100) confidence += 5;

    return Math.min(confidence, 95);
  }, []);

  /**
   * 确定风险等级
   */
  const determineRiskLevel = useCallback((
    type: VolumePriceAnalysis['type'],
    confidence: number
  ): 'low' | 'medium' | 'high' => {
    if (type === 'volume_up_price_down') return 'high';
    if (type === 'volume_down_price_up' || type === 'volume_flat_price_up') return 'medium';
    if (confidence < 60) return 'medium';
    return 'low';
  }, []);

  /**
   * 执行量价关系分析
   */
  const performAnalysis = useCallback(() => {
    const price = parseFloat(currentData.price);
    const volume = parseFloat(currentData.volume);
    const prevPrice = parseFloat(currentData.prevPrice);
    const prevVolume = parseFloat(currentData.prevVolume);

    if (isNaN(price) || isNaN(volume) || isNaN(prevPrice) || isNaN(prevVolume)) {
      alert('请输入有效的数值');
      return;
    }

    const priceChange = calculatePriceChange(price, prevPrice);
    const volumeChange = calculateVolumeChange(volume, prevVolume);
    const type = analyzeVolumePriceRelation(priceChange, volumeChange);
    const pattern = VOLUME_PRICE_PATTERNS[type];
    const confidence = calculateConfidence(type, priceChange, volumeChange);
    const riskLevel = determineRiskLevel(type, confidence);

    const analysis: VolumePriceAnalysis = {
      type,
      typeName: pattern.name,
      description: pattern.description,
      signal: pattern.signal,
      signalName: pattern.signalName,
      operation: pattern.operation,
      confidence,
      riskLevel
    };

    setAnalysisResult(analysis);

    // 添加到历史数据
    const newData: PriceVolumeData = {
      date: currentData.date || new Date().toLocaleDateString(),
      price,
      volume,
      prevPrice,
      prevVolume
    };
    setHistoricalData(prev => [...prev, newData].slice(-10)); // 保留最近10条记录
  }, [currentData, calculatePriceChange, calculateVolumeChange, analyzeVolumePriceRelation, calculateConfidence, determineRiskLevel]);

  /**
   * 获取信号颜色
   */
  const getSignalColor = useCallback((signal: VolumePriceAnalysis['signal']): string => {
    switch (signal) {
      case 'bullish': return 'text-green-600 bg-green-50';
      case 'bearish': return 'text-red-600 bg-red-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'neutral': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  }, []);

  /**
   * 获取信号图标
   */
  const getSignalIcon = useCallback((signal: VolumePriceAnalysis['signal']) => {
    switch (signal) {
      case 'bullish': return <TrendingUp className="h-4 w-4" />;
      case 'bearish': return <TrendingDown className="h-4 w-4" />;
      case 'warning': return <AlertCircle className="h-4 w-4" />;
      case 'neutral': return <Activity className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  }, []);

  /**
   * 清空数据
   */
  const clearData = useCallback(() => {
    setCurrentData({
      date: '',
      price: '',
      volume: '',
      prevPrice: '',
      prevVolume: ''
    });
    setAnalysisResult(null);
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          量价关系分析器
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="analysis" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="analysis">实时分析</TabsTrigger>
            <TabsTrigger value="patterns">模式说明</TabsTrigger>
            <TabsTrigger value="history">历史记录</TabsTrigger>
          </TabsList>

          <TabsContent value="analysis" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="date">日期</Label>
                  <Input
                    id="date"
                    type="date"
                    value={currentData.date}
                    onChange={(e) => setCurrentData(prev => ({ ...prev, date: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="price">当前价格</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    placeholder="输入当前股价"
                    value={currentData.price}
                    onChange={(e) => setCurrentData(prev => ({ ...prev, price: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="volume">当前成交量</Label>
                  <Input
                    id="volume"
                    type="number"
                    placeholder="输入当前成交量"
                    value={currentData.volume}
                    onChange={(e) => setCurrentData(prev => ({ ...prev, volume: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <Label htmlFor="prevPrice">前日价格</Label>
                  <Input
                    id="prevPrice"
                    type="number"
                    step="0.01"
                    placeholder="输入前日股价"
                    value={currentData.prevPrice}
                    onChange={(e) => setCurrentData(prev => ({ ...prev, prevPrice: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="prevVolume">前日成交量</Label>
                  <Input
                    id="prevVolume"
                    type="number"
                    placeholder="输入前日成交量"
                    value={currentData.prevVolume}
                    onChange={(e) => setCurrentData(prev => ({ ...prev, prevVolume: e.target.value }))}
                  />
                </div>
                <div className="flex gap-2 pt-6">
                  <Button onClick={performAnalysis} className="flex-1">
                    <Target className="h-4 w-4 mr-2" />
                    分析量价关系
                  </Button>
                  <Button variant="outline" onClick={clearData}>
                    清空
                  </Button>
                </div>
              </div>
            </div>

            {analysisResult && (
              <div className="mt-6 space-y-4">
                <div className={`p-4 rounded-lg border ${getSignalColor(analysisResult.signal)}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {getSignalIcon(analysisResult.signal)}
                    <h4 className="font-semibold text-lg">{analysisResult.typeName}</h4>
                    <Badge variant="outline">{analysisResult.signalName}</Badge>
                  </div>
                  <p className="text-sm mb-3">{analysisResult.description}</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                    <div>
                      <span className="font-medium">操作建议：</span>
                      <p>{analysisResult.operation}</p>
                    </div>
                    <div>
                      <span className="font-medium">置信度：</span>
                      <p>{analysisResult.confidence}%</p>
                    </div>
                    <div>
                      <span className="font-medium">风险等级：</span>
                      <Badge variant={analysisResult.riskLevel === 'high' ? 'destructive' : 
                                   analysisResult.riskLevel === 'medium' ? 'default' : 'secondary'}>
                        {analysisResult.riskLevel === 'high' ? '高风险' : 
                         analysisResult.riskLevel === 'medium' ? '中等风险' : '低风险'}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="patterns" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(VOLUME_PRICE_PATTERNS).map(([key, pattern]) => (
                <div key={key} className={`p-4 rounded-lg border ${getSignalColor(pattern.signal)}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {getSignalIcon(pattern.signal)}
                    <h4 className="font-semibold">{pattern.name}</h4>
                    <Badge variant="outline">{pattern.signalName}</Badge>
                  </div>
                  <p className="text-sm mb-2">{pattern.description}</p>
                  <p className="text-xs text-muted-foreground">{pattern.operation}</p>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {historicalData.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                暂无历史分析记录
              </div>
            ) : (
              <div className="space-y-2">
                {historicalData.map((data, index) => {
                  const priceChange = calculatePriceChange(data.price, data.prevPrice);
                  const volumeChange = calculateVolumeChange(data.volume, data.prevVolume);
                  const type = analyzeVolumePriceRelation(priceChange, volumeChange);
                  const pattern = VOLUME_PRICE_PATTERNS[type];
                  
                  return (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-medium">{data.date}</span>
                          <Badge variant="outline" className="ml-2">{pattern.name}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          价格: {priceChange > 0 ? '+' : ''}{priceChange.toFixed(2)}% | 
                          成交量: {volumeChange > 0 ? '+' : ''}{volumeChange.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};