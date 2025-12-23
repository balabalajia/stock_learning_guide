/**
 * VolumePatternRecognizer - 成交量形态识别器组件
 * 
 * 功能说明：
 * - 识别各种成交量形态（放量、缩量、突破性放量等）
 * - 分析成交量形态的市场意义和操作建议
 * - 提供成交量异动监控和预警功能
 * - 可视化展示成交量形态特征
 * 
 * 教学目标：
 * - 帮助用户识别不同的成交量形态
 * - 理解各种成交量形态的市场含义
 * - 掌握基于成交量形态的操作策略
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
  Search, 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  AlertTriangle,
  CheckCircle,
  Activity,
  Zap,
  Eye
} from 'lucide-react';

/**
 * 成交量数据接口
 */
interface VolumeData {
  date: string;
  volume: number;
  price: number;
  avgVolume?: number; // 平均成交量
}

/**
 * 成交量形态类型
 */
type VolumePatternType = 
  | 'breakout_volume'      // 突破性放量
  | 'high_volume'          // 高位放量
  | 'bottom_volume'        // 底部放量
  | 'shrinking_volume'     // 缩量整理
  | 'declining_volume'     // 缩量下跌
  | 'rising_volume'        // 缩量上涨
  | 'abnormal_volume'      // 异常放量
  | 'normal_volume';       // 正常成交量

/**
 * 成交量形态分析结果接口
 */
interface VolumePatternAnalysis {
  pattern: VolumePatternType;
  patternName: string;
  description: string;
  significance: string;
  operation: string;
  riskLevel: 'low' | 'medium' | 'high';
  confidence: number;
  signal: 'bullish' | 'bearish' | 'neutral' | 'warning';
}

/**
 * 成交量形态定义
 */
const VOLUME_PATTERNS = {
  breakout_volume: {
    name: '突破性放量',
    description: '股价突破重要阻力位时伴随明显放量',
    significance: '突破有效性高，后续上涨概率大',
    operation: '可以跟进买入，设置止损位',
    riskLevel: 'low' as const,
    signal: 'bullish' as const,
    baseConfidence: 85
  },
  high_volume: {
    name: '高位放量',
    description: '股价在高位区域出现大幅放量',
    significance: '可能是主力出货信号，需要警惕',
    operation: '考虑减仓或止盈，谨慎操作',
    riskLevel: 'high' as const,
    signal: 'warning' as const,
    baseConfidence: 80
  },
  bottom_volume: {
    name: '底部放量',
    description: '股价在底部区域出现放量',
    significance: '可能是资金进场，底部确认信号',
    operation: '可以适量建仓，等待确认',
    riskLevel: 'medium' as const,
    signal: 'bullish' as const,
    baseConfidence: 75
  },
  shrinking_volume: {
    name: '缩量整理',
    description: '股价横盘整理，成交量萎缩',
    significance: '多空分歧不大，等待方向选择',
    operation: '耐心等待放量突破方向',
    riskLevel: 'low' as const,
    signal: 'neutral' as const,
    baseConfidence: 70
  },
  declining_volume: {
    name: '缩量下跌',
    description: '股价下跌但成交量萎缩',
    significance: '抛压减轻，可能接近底部',
    operation: '可以关注，等待放量企稳',
    riskLevel: 'medium' as const,
    signal: 'neutral' as const,
    baseConfidence: 65
  },
  rising_volume: {
    name: '缩量上涨',
    description: '股价上涨但成交量萎缩',
    significance: '上涨动能不足，持续性存疑',
    operation: '谨慎持股，注意回调风险',
    riskLevel: 'medium' as const,
    signal: 'warning' as const,
    baseConfidence: 60
  },
  abnormal_volume: {
    name: '异常放量',
    description: '成交量异常放大，超过正常水平',
    significance: '可能有重大消息或异常交易',
    operation: '密切关注，谨慎操作',
    riskLevel: 'high' as const,
    signal: 'warning' as const,
    baseConfidence: 70
  },
  normal_volume: {
    name: '正常成交量',
    description: '成交量在正常范围内波动',
    significance: '市场交投正常，无特殊信号',
    operation: '按既定策略操作',
    riskLevel: 'low' as const,
    signal: 'neutral' as const,
    baseConfidence: 50
  }
};

/**
 * 成交量形态识别器主组件
 */
export const VolumePatternRecognizer: React.FC = () => {
  // 状态管理
  const [volumeData, setVolumeData] = useState<VolumeData[]>([]);
  const [currentInput, setCurrentInput] = useState({
    date: '',
    volume: '',
    price: ''
  });
  const [analysisResults, setAnalysisResults] = useState<VolumePatternAnalysis[]>([]);
  const [selectedPattern, setSelectedPattern] = useState<VolumePatternType | null>(null);

  /**
   * 计算平均成交量
   */
  const calculateAverageVolume = useCallback((data: VolumeData[], period: number = 20): number => {
    if (data.length === 0) return 0;
    const recentData = data.slice(-period);
    const sum = recentData.reduce((acc, item) => acc + item.volume, 0);
    return sum / recentData.length;
  }, []);

  /**
   * 判断价格位置（高位、中位、底部）
   */
  const determinePricePosition = useCallback((data: VolumeData[], currentPrice: number): 'high' | 'middle' | 'bottom' => {
    if (data.length < 20) return 'middle';
    
    const prices = data.slice(-20).map(d => d.price);
    const maxPrice = Math.max(...prices);
    const minPrice = Math.min(...prices);
    const priceRange = maxPrice - minPrice;
    
    if (currentPrice > maxPrice - priceRange * 0.2) return 'high';
    if (currentPrice < minPrice + priceRange * 0.2) return 'bottom';
    return 'middle';
  }, []);

  /**
   * 识别成交量形态
   */
  const recognizeVolumePattern = useCallback((
    currentVolume: number,
    avgVolume: number,
    currentPrice: number,
    prevPrice: number,
    pricePosition: 'high' | 'middle' | 'bottom'
  ): VolumePatternType => {
    const volumeRatio = avgVolume > 0 ? currentVolume / avgVolume : 1;
    const priceChange = prevPrice > 0 ? (currentPrice - prevPrice) / prevPrice : 0;
    
    // 异常放量（成交量超过平均值3倍）
    if (volumeRatio > 3) {
      return 'abnormal_volume';
    }
    
    // 突破性放量（成交量放大1.5倍以上且价格上涨超过2%）
    if (volumeRatio > 1.5 && priceChange > 0.02) {
      return 'breakout_volume';
    }
    
    // 高位放量
    if (pricePosition === 'high' && volumeRatio > 1.5) {
      return 'high_volume';
    }
    
    // 底部放量
    if (pricePosition === 'bottom' && volumeRatio > 1.3) {
      return 'bottom_volume';
    }
    
    // 缩量形态（成交量低于平均值70%）
    if (volumeRatio < 0.7) {
      if (Math.abs(priceChange) < 0.01) {
        return 'shrinking_volume'; // 缩量整理
      } else if (priceChange < -0.01) {
        return 'declining_volume'; // 缩量下跌
      } else {
        return 'rising_volume'; // 缩量上涨
      }
    }
    
    return 'normal_volume';
  }, []);

  /**
   * 分析成交量形态
   */
  const analyzeVolumePattern = useCallback((pattern: VolumePatternType, volumeRatio: number): VolumePatternAnalysis => {
    const patternInfo = VOLUME_PATTERNS[pattern];
    let confidence = patternInfo.baseConfidence;
    
    // 根据成交量比率调整置信度
    if (pattern === 'breakout_volume' && volumeRatio > 2) confidence += 10;
    if (pattern === 'abnormal_volume' && volumeRatio > 5) confidence += 15;
    if (pattern === 'high_volume' && volumeRatio > 3) confidence += 10;
    
    confidence = Math.min(confidence, 95);
    
    return {
      pattern,
      patternName: patternInfo.name,
      description: patternInfo.description,
      significance: patternInfo.significance,
      operation: patternInfo.operation,
      riskLevel: patternInfo.riskLevel,
      confidence,
      signal: patternInfo.signal
    };
  }, []);

  /**
   * 添加成交量数据
   */
  const addVolumeData = useCallback(() => {
    const volume = parseFloat(currentInput.volume);
    const price = parseFloat(currentInput.price);
    
    if (isNaN(volume) || isNaN(price) || !currentInput.date) {
      alert('请输入有效的数据');
      return;
    }
    
    const newData: VolumeData = {
      date: currentInput.date,
      volume,
      price
    };
    
    const updatedData = [...volumeData, newData];
    
    // 计算平均成交量
    const avgVolume = calculateAverageVolume(updatedData);
    newData.avgVolume = avgVolume;
    
    setVolumeData(updatedData);
    
    // 分析成交量形态
    if (updatedData.length >= 2) {
      const currentData = updatedData[updatedData.length - 1];
      const prevData = updatedData[updatedData.length - 2];
      const pricePosition = determinePricePosition(updatedData, currentData.price);
      const volumeRatio = avgVolume > 0 ? currentData.volume / avgVolume : 1;
      
      const pattern = recognizeVolumePattern(
        currentData.volume,
        avgVolume,
        currentData.price,
        prevData.price,
        pricePosition
      );
      
      const analysis = analyzeVolumePattern(pattern, volumeRatio);
      setAnalysisResults(prev => [...prev, analysis].slice(-10)); // 保留最近10条分析
    }
    
    // 清空输入
    setCurrentInput({
      date: '',
      volume: '',
      price: ''
    });
  }, [currentInput, volumeData, calculateAverageVolume, determinePricePosition, recognizeVolumePattern, analyzeVolumePattern]);

  /**
   * 导入示例数据
   */
  const importSampleData = useCallback(() => {
    const sampleData: VolumeData[] = [
      { date: '2024-01-01', volume: 1000000, price: 10.00 },
      { date: '2024-01-02', volume: 800000, price: 10.10 },
      { date: '2024-01-03', volume: 1200000, price: 10.05 },
      { date: '2024-01-04', volume: 2500000, price: 10.30 }, // 突破性放量
      { date: '2024-01-05', volume: 900000, price: 10.35 },
      { date: '2024-01-08', volume: 1100000, price: 10.40 },
      { date: '2024-01-09', volume: 600000, price: 10.45 },  // 缩量上涨
      { date: '2024-01-10', volume: 3000000, price: 10.50 }, // 高位放量
    ];
    
    // 计算每个数据点的平均成交量并分析形态
    const processedData: VolumeData[] = [];
    const newAnalysisResults: VolumePatternAnalysis[] = [];
    
    sampleData.forEach((data, index) => {
      const currentData = [...processedData, data];
      const avgVolume = calculateAverageVolume(currentData);
      data.avgVolume = avgVolume;
      processedData.push(data);
      
      if (index >= 1) {
        const prevData = processedData[index - 1];
        const pricePosition = determinePricePosition(currentData, data.price);
        const volumeRatio = avgVolume > 0 ? data.volume / avgVolume : 1;
        
        const pattern = recognizeVolumePattern(
          data.volume,
          avgVolume,
          data.price,
          prevData.price,
          pricePosition
        );
        
        const analysis = analyzeVolumePattern(pattern, volumeRatio);
        newAnalysisResults.push(analysis);
      }
    });
    
    setVolumeData(processedData);
    setAnalysisResults(newAnalysisResults);
  }, [calculateAverageVolume, determinePricePosition, recognizeVolumePattern, analyzeVolumePattern]);

  /**
   * 清空所有数据
   */
  const clearAllData = useCallback(() => {
    setVolumeData([]);
    setAnalysisResults([]);
    setCurrentInput({
      date: '',
      volume: '',
      price: ''
    });
  }, []);

  /**
   * 获取信号颜色
   */
  const getSignalColor = useCallback((signal: VolumePatternAnalysis['signal']): string => {
    switch (signal) {
      case 'bullish': return 'text-green-600 bg-green-50 border-green-200';
      case 'bearish': return 'text-red-600 bg-red-50 border-red-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'neutral': return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  }, []);

  /**
   * 获取信号图标
   */
  const getSignalIcon = useCallback((signal: VolumePatternAnalysis['signal']) => {
    switch (signal) {
      case 'bullish': return <TrendingUp className="h-4 w-4" />;
      case 'bearish': return <TrendingDown className="h-4 w-4" />;
      case 'warning': return <AlertTriangle className="h-4 w-4" />;
      case 'neutral': return <Activity className="h-4 w-4" />;
    }
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          成交量形态识别器
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="recognizer" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="recognizer">形态识别</TabsTrigger>
            <TabsTrigger value="patterns">形态说明</TabsTrigger>
            <TabsTrigger value="analysis">分析结果</TabsTrigger>
          </TabsList>

          <TabsContent value="recognizer" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="date">日期</Label>
                  <Input
                    id="date"
                    type="date"
                    value={currentInput.date}
                    onChange={(e) => setCurrentInput(prev => ({ ...prev, date: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="volume">成交量</Label>
                  <Input
                    id="volume"
                    type="number"
                    placeholder="输入成交量"
                    value={currentInput.volume}
                    onChange={(e) => setCurrentInput(prev => ({ ...prev, volume: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="price">股价</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    placeholder="输入股价"
                    value={currentInput.price}
                    onChange={(e) => setCurrentInput(prev => ({ ...prev, price: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex flex-col gap-2">
                  <Button onClick={addVolumeData} className="w-full">
                    <Eye className="h-4 w-4 mr-2" />
                    识别形态
                  </Button>
                  <Button variant="outline" onClick={importSampleData} className="w-full">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    导入示例数据
                  </Button>
                  <Button variant="destructive" onClick={clearAllData} className="w-full">
                    清空所有数据
                  </Button>
                </div>

                {volumeData.length > 0 && (
                  <div className="mt-4 p-3 bg-muted rounded-lg">
                    <h5 className="font-medium mb-2">数据统计</h5>
                    <div className="text-sm space-y-1">
                      <p>数据点数量: {volumeData.length}</p>
                      <p>识别形态数量: {analysisResults.length}</p>
                      {volumeData.length > 0 && (
                        <p>平均成交量: {calculateAverageVolume(volumeData).toLocaleString()}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {volumeData.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold mb-3">成交量数据记录</h4>
                <div className="max-h-60 overflow-y-auto border rounded-lg">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="p-2 text-left">日期</th>
                        <th className="p-2 text-right">成交量</th>
                        <th className="p-2 text-right">股价</th>
                        <th className="p-2 text-right">平均量</th>
                        <th className="p-2 text-right">量比</th>
                      </tr>
                    </thead>
                    <tbody>
                      {volumeData.map((data, index) => {
                        const volumeRatio = data.avgVolume ? data.volume / data.avgVolume : 1;
                        return (
                          <tr key={index} className="border-t">
                            <td className="p-2">{data.date}</td>
                            <td className="p-2 text-right">{data.volume.toLocaleString()}</td>
                            <td className="p-2 text-right">{data.price.toFixed(2)}</td>
                            <td className="p-2 text-right">{data.avgVolume?.toLocaleString()}</td>
                            <td className="p-2 text-right">
                              <Badge variant={volumeRatio > 1.5 ? 'destructive' : volumeRatio < 0.7 ? 'secondary' : 'default'}>
                                {volumeRatio.toFixed(2)}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="patterns" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(VOLUME_PATTERNS).map(([key, pattern]) => (
                <div 
                  key={key} 
                  className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                    selectedPattern === key ? 'border-primary bg-primary/5' : 'border-border'
                  } ${getSignalColor(pattern.signal)}`}
                  onClick={() => setSelectedPattern(selectedPattern === key ? null : key as VolumePatternType)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {getSignalIcon(pattern.signal)}
                    <h4 className="font-semibold">{pattern.name}</h4>
                    <Badge variant="outline">
                      {pattern.signal === 'bullish' ? '看涨' : 
                       pattern.signal === 'warning' ? '警告' : '中性'}
                    </Badge>
                  </div>
                  <p className="text-sm mb-2">{pattern.description}</p>
                  <p className="text-xs text-muted-foreground mb-2">{pattern.significance}</p>
                  <p className="text-xs font-medium">{pattern.operation}</p>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-4">
            {analysisResults.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                暂无形态识别结果，请先添加数据
              </div>
            ) : (
              <div className="space-y-3">
                <h4 className="font-semibold">形态识别历史 ({analysisResults.length}条)</h4>
                {analysisResults.map((result, index) => (
                  <div key={index} className={`p-4 rounded-lg border ${getSignalColor(result.signal)}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getSignalIcon(result.signal)}
                        <h5 className="font-semibold">{result.patternName}</h5>
                        <Badge variant="outline">置信度: {result.confidence}%</Badge>
                      </div>
                      <Badge variant={result.riskLevel === 'high' ? 'destructive' : 
                                   result.riskLevel === 'medium' ? 'default' : 'secondary'}>
                        {result.riskLevel === 'high' ? '高风险' : 
                         result.riskLevel === 'medium' ? '中等风险' : '低风险'}
                      </Badge>
                    </div>
                    <p className="text-sm mb-2">{result.description}</p>
                    <p className="text-sm text-muted-foreground mb-2">{result.significance}</p>
                    <p className="text-sm font-medium">{result.operation}</p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};