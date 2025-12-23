/**
 * OBVCalculator - OBV指标计算器组件
 * 
 * 功能说明：
 * - 计算OBV（On-Balance Volume，能量潮）指标
 * - 提供OBV与股价的背离分析
 * - 支持历史数据批量计算和趋势分析
 * - 可视化展示OBV指标变化趋势
 * 
 * 教学目标：
 * - 帮助用户理解OBV指标的计算原理
 * - 掌握OBV指标的应用方法和分析技巧
 * - 学会识别OBV与股价的背离现象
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
  Calculator, 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  AlertTriangle,
  CheckCircle,
  Activity,
  Plus,
  Minus
} from 'lucide-react';

/**
 * 价格和成交量数据接口
 */
interface PriceVolumeData {
  date: string;
  close: number;
  volume: number;
  obv?: number;
}

/**
 * OBV分析结果接口
 */
interface OBVAnalysis {
  currentOBV: number;
  obvTrend: 'rising' | 'falling' | 'sideways';
  priceTrend: 'rising' | 'falling' | 'sideways';
  divergence: 'bullish' | 'bearish' | 'none';
  signal: 'buy' | 'sell' | 'hold';
  confidence: number;
  description: string;
}

/**
 * OBV计算器主组件
 */
export const OBVCalculator: React.FC = () => {
  // 状态管理
  const [priceData, setPriceData] = useState<PriceVolumeData[]>([]);
  const [currentInput, setCurrentInput] = useState({
    date: '',
    close: '',
    volume: ''
  });
  const [initialOBV, setInitialOBV] = useState('0');
  const [analysisResult, setAnalysisResult] = useState<OBVAnalysis | null>(null);
  const [showCalculationSteps, setShowCalculationSteps] = useState(false);

  /**
   * 计算OBV值
   */
  const calculateOBV = useCallback((
    data: PriceVolumeData[],
    startOBV: number = 0
  ): PriceVolumeData[] => {
    if (data.length === 0) return [];

    const result = [...data];
    result[0].obv = startOBV;

    for (let i = 1; i < result.length; i++) {
      const current = result[i];
      const previous = result[i - 1];
      
      if (current.close > previous.close) {
        // 收盘价上涨，OBV加上当日成交量
        current.obv = (previous.obv || 0) + current.volume;
      } else if (current.close < previous.close) {
        // 收盘价下跌，OBV减去当日成交量
        current.obv = (previous.obv || 0) - current.volume;
      } else {
        // 收盘价持平，OBV保持不变
        current.obv = previous.obv || 0;
      }
    }

    return result;
  }, []);

  /**
   * 判断趋势方向
   */
  const determineTrend = useCallback((values: number[]): 'rising' | 'falling' | 'sideways' => {
    if (values.length < 3) return 'sideways';
    
    const recent = values.slice(-5); // 取最近5个值
    const first = recent[0];
    const last = recent[recent.length - 1];
    const change = (last - first) / Math.abs(first) * 100;
    
    if (change > 5) return 'rising';
    if (change < -5) return 'falling';
    return 'sideways';
  }, []);

  /**
   * 检测背离现象
   */
  const detectDivergence = useCallback((
    priceValues: number[],
    obvValues: number[]
  ): 'bullish' | 'bearish' | 'none' => {
    if (priceValues.length < 4 || obvValues.length < 4) return 'none';
    
    const priceTrend = determineTrend(priceValues);
    const obvTrend = determineTrend(obvValues);
    
    // 顶背离：价格创新高，OBV不创新高
    if (priceTrend === 'rising' && obvTrend === 'falling') {
      return 'bearish';
    }
    
    // 底背离：价格创新低，OBV不创新低
    if (priceTrend === 'falling' && obvTrend === 'rising') {
      return 'bullish';
    }
    
    return 'none';
  }, [determineTrend]);

  /**
   * 分析OBV指标
   */
  const analyzeOBV = useCallback((data: PriceVolumeData[]): OBVAnalysis | null => {
    if (data.length < 3) return null;
    
    const prices = data.map(d => d.close);
    const obvValues = data.map(d => d.obv || 0);
    
    const currentOBV = obvValues[obvValues.length - 1];
    const obvTrend = determineTrend(obvValues);
    const priceTrend = determineTrend(prices);
    const divergence = detectDivergence(prices, obvValues);
    
    let signal: 'buy' | 'sell' | 'hold' = 'hold';
    let confidence = 50;
    let description = '';
    
    // 根据趋势和背离情况确定信号
    if (divergence === 'bullish') {
      signal = 'buy';
      confidence = 75;
      description = '检测到底背离，价格可能反转上涨';
    } else if (divergence === 'bearish') {
      signal = 'sell';
      confidence = 75;
      description = '检测到顶背离，价格可能反转下跌';
    } else if (obvTrend === 'rising' && priceTrend === 'rising') {
      signal = 'buy';
      confidence = 70;
      description = 'OBV与价格同步上涨，上涨趋势健康';
    } else if (obvTrend === 'falling' && priceTrend === 'falling') {
      signal = 'sell';
      confidence = 65;
      description = 'OBV与价格同步下跌，下跌趋势确认';
    } else if (obvTrend === 'rising' && priceTrend === 'falling') {
      signal = 'hold';
      confidence = 60;
      description = 'OBV上涨但价格下跌，可能是底部信号';
    } else {
      description = 'OBV指标暂无明确信号，建议继续观察';
    }
    
    return {
      currentOBV,
      obvTrend,
      priceTrend,
      divergence,
      signal,
      confidence,
      description
    };
  }, [determineTrend, detectDivergence]);

  /**
   * 添加数据点
   */
  const addDataPoint = useCallback(() => {
    const close = parseFloat(currentInput.close);
    const volume = parseFloat(currentInput.volume);
    
    if (isNaN(close) || isNaN(volume) || !currentInput.date) {
      alert('请输入有效的数据');
      return;
    }
    
    const newData: PriceVolumeData = {
      date: currentInput.date,
      close,
      volume
    };
    
    const updatedData = [...priceData, newData];
    const calculatedData = calculateOBV(updatedData, parseFloat(initialOBV));
    setPriceData(calculatedData);
    
    // 分析OBV
    const analysis = analyzeOBV(calculatedData);
    setAnalysisResult(analysis);
    
    // 清空输入
    setCurrentInput({
      date: '',
      close: '',
      volume: ''
    });
  }, [currentInput, priceData, initialOBV, calculateOBV, analyzeOBV]);

  /**
   * 批量导入数据
   */
  const importSampleData = useCallback(() => {
    const sampleData: PriceVolumeData[] = [
      { date: '2024-01-01', close: 10.00, volume: 1000000 },
      { date: '2024-01-02', close: 10.20, volume: 1200000 },
      { date: '2024-01-03', close: 10.15, volume: 800000 },
      { date: '2024-01-04', close: 10.30, volume: 1500000 },
      { date: '2024-01-05', close: 10.25, volume: 900000 },
      { date: '2024-01-08', close: 10.40, volume: 1300000 },
      { date: '2024-01-09', close: 10.35, volume: 1100000 },
      { date: '2024-01-10', close: 10.50, volume: 1600000 }
    ];
    
    const calculatedData = calculateOBV(sampleData, parseFloat(initialOBV));
    setPriceData(calculatedData);
    
    const analysis = analyzeOBV(calculatedData);
    setAnalysisResult(analysis);
  }, [initialOBV, calculateOBV, analyzeOBV]);

  /**
   * 清空所有数据
   */
  const clearAllData = useCallback(() => {
    setPriceData([]);
    setAnalysisResult(null);
    setCurrentInput({
      date: '',
      close: '',
      volume: ''
    });
  }, []);

  /**
   * 删除最后一条数据
   */
  const removeLastData = useCallback(() => {
    if (priceData.length === 0) return;
    
    const newData = priceData.slice(0, -1);
    const calculatedData = calculateOBV(newData, parseFloat(initialOBV));
    setPriceData(calculatedData);
    
    const analysis = analyzeOBV(calculatedData);
    setAnalysisResult(analysis);
  }, [priceData, initialOBV, calculateOBV, analyzeOBV]);

  /**
   * 获取趋势图标
   */
  const getTrendIcon = useCallback((trend: 'rising' | 'falling' | 'sideways') => {
    switch (trend) {
      case 'rising': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'falling': return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'sideways': return <Activity className="h-4 w-4 text-gray-600" />;
    }
  }, []);

  /**
   * 获取信号颜色
   */
  const getSignalColor = useCallback((signal: 'buy' | 'sell' | 'hold'): string => {
    switch (signal) {
      case 'buy': return 'text-green-600 bg-green-50 border-green-200';
      case 'sell': return 'text-red-600 bg-red-50 border-red-200';
      case 'hold': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    }
  }, []);

  /**
   * 获取背离颜色
   */
  const getDivergenceColor = useCallback((divergence: 'bullish' | 'bearish' | 'none'): string => {
    switch (divergence) {
      case 'bullish': return 'text-green-600 bg-green-50';
      case 'bearish': return 'text-red-600 bg-red-50';
      case 'none': return 'text-gray-600 bg-gray-50';
    }
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          OBV指标计算器
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="calculator" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calculator">计算器</TabsTrigger>
            <TabsTrigger value="analysis">分析结果</TabsTrigger>
            <TabsTrigger value="theory">理论说明</TabsTrigger>
          </TabsList>

          <TabsContent value="calculator" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="initialOBV">初始OBV值</Label>
                  <Input
                    id="initialOBV"
                    type="number"
                    placeholder="输入初始OBV值（默认0）"
                    value={initialOBV}
                    onChange={(e) => setInitialOBV(e.target.value)}
                  />
                </div>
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
                  <Label htmlFor="close">收盘价</Label>
                  <Input
                    id="close"
                    type="number"
                    step="0.01"
                    placeholder="输入收盘价"
                    value={currentInput.close}
                    onChange={(e) => setCurrentInput(prev => ({ ...prev, close: e.target.value }))}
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
              </div>

              <div className="space-y-3">
                <div className="flex flex-col gap-2">
                  <Button onClick={addDataPoint} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    添加数据点
                  </Button>
                  <Button variant="outline" onClick={importSampleData} className="w-full">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    导入示例数据
                  </Button>
                  <Button variant="outline" onClick={removeLastData} className="w-full" disabled={priceData.length === 0}>
                    <Minus className="h-4 w-4 mr-2" />
                    删除最后一条
                  </Button>
                  <Button variant="destructive" onClick={clearAllData} className="w-full">
                    清空所有数据
                  </Button>
                </div>

                <div className="mt-4">
                  <Label>
                    <input
                      type="checkbox"
                      checked={showCalculationSteps}
                      onChange={(e) => setShowCalculationSteps(e.target.checked)}
                      className="mr-2"
                    />
                    显示计算步骤
                  </Label>
                </div>
              </div>
            </div>

            {priceData.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold mb-3">数据记录 ({priceData.length}条)</h4>
                <div className="max-h-60 overflow-y-auto border rounded-lg">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="p-2 text-left">日期</th>
                        <th className="p-2 text-right">收盘价</th>
                        <th className="p-2 text-right">成交量</th>
                        <th className="p-2 text-right">OBV</th>
                        {showCalculationSteps && <th className="p-2 text-left">计算说明</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {priceData.map((data, index) => {
                        const prevData = index > 0 ? priceData[index - 1] : null;
                        let calculation = '';
                        
                        if (showCalculationSteps && prevData) {
                          if (data.close > prevData.close) {
                            calculation = `${prevData.obv} + ${data.volume} = ${data.obv}`;
                          } else if (data.close < prevData.close) {
                            calculation = `${prevData.obv} - ${data.volume} = ${data.obv}`;
                          } else {
                            calculation = `${prevData.obv} (价格持平)`;
                          }
                        }
                        
                        return (
                          <tr key={index} className="border-t">
                            <td className="p-2">{data.date}</td>
                            <td className="p-2 text-right">{data.close.toFixed(2)}</td>
                            <td className="p-2 text-right">{data.volume.toLocaleString()}</td>
                            <td className="p-2 text-right font-mono">{data.obv?.toLocaleString()}</td>
                            {showCalculationSteps && <td className="p-2 text-xs text-muted-foreground">{calculation}</td>}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="analysis" className="space-y-4">
            {analysisResult ? (
              <div className="space-y-4">
                <div className={`p-4 rounded-lg border ${getSignalColor(analysisResult.signal)}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <h4 className="font-semibold text-lg">OBV分析结果</h4>
                    <Badge variant="outline">
                      {analysisResult.signal === 'buy' ? '买入信号' : 
                       analysisResult.signal === 'sell' ? '卖出信号' : '观望信号'}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <span className="font-medium">当前OBV值：</span>
                      <span className="font-mono">{analysisResult.currentOBV.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="font-medium">置信度：</span>
                      <span>{analysisResult.confidence}%</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">OBV趋势：</span>
                      {getTrendIcon(analysisResult.obvTrend)}
                      <span className="capitalize">
                        {analysisResult.obvTrend === 'rising' ? '上升' : 
                         analysisResult.obvTrend === 'falling' ? '下降' : '横盘'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">价格趋势：</span>
                      {getTrendIcon(analysisResult.priceTrend)}
                      <span className="capitalize">
                        {analysisResult.priceTrend === 'rising' ? '上升' : 
                         analysisResult.priceTrend === 'falling' ? '下降' : '横盘'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">背离状态：</span>
                      <Badge className={getDivergenceColor(analysisResult.divergence)}>
                        {analysisResult.divergence === 'bullish' ? '底背离' : 
                         analysisResult.divergence === 'bearish' ? '顶背离' : '无背离'}
                      </Badge>
                    </div>
                  </div>

                  <div>
                    <span className="font-medium">分析说明：</span>
                    <p className="mt-1">{analysisResult.description}</p>
                  </div>
                </div>

                {analysisResult.divergence !== 'none' && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {analysisResult.divergence === 'bullish' 
                        ? '检测到底背离现象，价格可能即将反转上涨，建议关注买入机会。'
                        : '检测到顶背离现象，价格可能即将反转下跌，建议注意风险控制。'
                      }
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                请先添加数据进行OBV计算和分析
              </div>
            )}
          </TabsContent>

          <TabsContent value="theory" className="space-y-4">
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold mb-2">OBV指标原理</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  OBV（On-Balance Volume，能量潮）是由美国投资分析家Joe Granville创立的，
                  通过统计成交量变动的趋势来推测股价趋势。
                </p>
                <div className="bg-muted p-3 rounded-lg">
                  <h5 className="font-medium mb-2">计算公式：</h5>
                  <ul className="text-sm space-y-1">
                    <li>• 当日收盘价 &gt; 前日收盘价：OBV = 前日OBV + 当日成交量</li>
                    <li>• 当日收盘价 &lt; 前日收盘价：OBV = 前日OBV - 当日成交量</li>
                    <li>• 当日收盘价 = 前日收盘价：OBV = 前日OBV</li>
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">应用要点</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                    <h5 className="font-medium text-green-800 mb-2">看涨信号</h5>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• OBV与股价同步上涨</li>
                      <li>• OBV上涨而股价下跌（底背离）</li>
                      <li>• OBV突破前期高点</li>
                    </ul>
                  </div>
                  <div className="bg-red-50 p-3 rounded-lg border border-red-200">
                    <h5 className="font-medium text-red-800 mb-2">看跌信号</h5>
                    <ul className="text-sm text-red-700 space-y-1">
                      <li>• OBV与股价同步下跌</li>
                      <li>• OBV下跌而股价上涨（顶背离）</li>
                      <li>• OBV跌破前期低点</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">背离分析</h4>
                <div className="space-y-3">
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <h5 className="font-medium text-blue-800 mb-2">顶背离（看跌）</h5>
                    <p className="text-sm text-blue-700">
                      股价创新高，但OBV未能创新高，表明上涨动能不足，可能出现回调。
                    </p>
                  </div>
                  <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                    <h5 className="font-medium text-purple-800 mb-2">底背离（看涨）</h5>
                    <p className="text-sm text-purple-700">
                      股价创新低，但OBV未能创新低，表明下跌动能减弱，可能出现反弹。
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">使用注意事项</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• OBV指标适合中长期分析，短期波动意义不大</li>
                  <li>• 需要结合价格走势进行综合分析</li>
                  <li>• 背离信号的确认需要一定的时间周期</li>
                  <li>• 在震荡市场中，OBV指标的效果可能不明显</li>
                </ul>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};