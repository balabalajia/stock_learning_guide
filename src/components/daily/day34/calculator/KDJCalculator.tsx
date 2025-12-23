/**
 * KDJCalculator - KDJ指标计算器组件
 * 
 * 功能说明：
 * - 提供KDJ指标的计算功能
 * - 支持自定义参数设置（N值、平滑系数）
 * - 实时显示RSV、K、D、J值的计算过程
 * - 提供历史数据输入和批量计算功能
 * 
 * 教学目标：
 * - 帮助用户理解KDJ指标的计算原理
 * - 掌握RSV、K、D、J值的计算方法
 * - 理解参数对指标敏感度的影响
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingUp, BarChart3, AlertCircle } from 'lucide-react';

/**
 * 价格数据接口
 */
interface PriceData {
  date: string;
  high: number;
  low: number;
  close: number;
}

/**
 * KDJ计算结果接口
 */
interface KDJResult {
  date: string;
  rsv: number;
  k: number;
  d: number;
  j: number;
  signal: 'buy' | 'sell' | 'hold';
}

/**
 * KDJ计算参数接口
 */
interface KDJParams {
  period: number;      // 计算周期，通常为9
  kSmooth: number;     // K值平滑系数，通常为1/3
  dSmooth: number;     // D值平滑系数，通常为1/3
  initialK: number;    // K值初始值，通常为50
  initialD: number;    // D值初始值，通常为50
}

/**
 * 默认KDJ参数
 */
const DEFAULT_PARAMS: KDJParams = {
  period: 9,
  kSmooth: 1/3,
  dSmooth: 1/3,
  initialK: 50,
  initialD: 50
};

/**
 * KDJ计算器主组件
 */
export const KDJCalculator: React.FC = () => {
  // 状态管理
  const [params, setParams] = useState<KDJParams>(DEFAULT_PARAMS);
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  const [currentPrice, setCurrentPrice] = useState({
    date: '',
    high: '',
    low: '',
    close: ''
  });
  const [results, setResults] = useState<KDJResult[]>([]);
  const [showCalculationSteps, setShowCalculationSteps] = useState(false);

  /**
   * 计算RSV值
   * RSV = (收盘价 - N日内最低价) / (N日内最高价 - N日内最低价) × 100
   */
  const calculateRSV = useCallback((
    close: number,
    periodHigh: number,
    periodLow: number
  ): number => {
    if (periodHigh === periodLow) return 50; // 避免除零
    return ((close - periodLow) / (periodHigh - periodLow)) * 100;
  }, []);

  /**
   * 计算KDJ指标
   */
  const calculateKDJ = useCallback((data: PriceData[], params: KDJParams): KDJResult[] => {
    if (data.length < params.period) return [];

    const results: KDJResult[] = [];
    let prevK = params.initialK;
    let prevD = params.initialD;

    for (let i = params.period - 1; i < data.length; i++) {
      // 获取周期内的最高价和最低价
      const periodData = data.slice(i - params.period + 1, i + 1);
      const periodHigh = Math.max(...periodData.map(d => d.high));
      const periodLow = Math.min(...periodData.map(d => d.low));
      
      // 计算RSV
      const rsv = calculateRSV(data[i].close, periodHigh, periodLow);
      
      // 计算K值：K = (2/3) × 前一日K值 + (1/3) × 当日RSV
      const k = (1 - params.kSmooth) * prevK + params.kSmooth * rsv;
      
      // 计算D值：D = (2/3) × 前一日D值 + (1/3) × 当日K值
      const d = (1 - params.dSmooth) * prevD + params.dSmooth * k;
      
      // 计算J值：J = 3K - 2D
      const j = 3 * k - 2 * d;
      
      // 判断信号
      let signal: 'buy' | 'sell' | 'hold' = 'hold';
      if (k < 20 && d < 20 && k > d) signal = 'buy';
      else if (k > 80 && d > 80 && k < d) signal = 'sell';
      
      results.push({
        date: data[i].date,
        rsv: Math.round(rsv * 100) / 100,
        k: Math.round(k * 100) / 100,
        d: Math.round(d * 100) / 100,
        j: Math.round(j * 100) / 100,
        signal
      });
      
      prevK = k;
      prevD = d;
    }

    return results;
  }, [calculateRSV]);

  /**
   * 添加价格数据
   */
  const handleAddPrice = useCallback(() => {
    if (!currentPrice.date || !currentPrice.high || !currentPrice.low || !currentPrice.close) {
      return;
    }

    const newPrice: PriceData = {
      date: currentPrice.date,
      high: parseFloat(currentPrice.high),
      low: parseFloat(currentPrice.low),
      close: parseFloat(currentPrice.close)
    };

    // 验证数据有效性
    if (newPrice.high < newPrice.low || newPrice.close < 0) {
      alert('价格数据无效：最高价应大于等于最低价，收盘价应大于0');
      return;
    }

    const newData = [...priceData, newPrice].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    setPriceData(newData);
    setCurrentPrice({ date: '', high: '', low: '', close: '' });
    
    // 重新计算KDJ
    const newResults = calculateKDJ(newData, params);
    setResults(newResults);
  }, [currentPrice, priceData, params, calculateKDJ]);

  /**
   * 生成示例数据
   */
  const generateSampleData = useCallback(() => {
    const sampleData: PriceData[] = [
      { date: '2024-01-01', high: 15.2, low: 14.5, close: 15.0 },
      { date: '2024-01-02', high: 15.5, low: 14.8, close: 15.3 },
      { date: '2024-01-03', high: 15.8, low: 15.1, close: 15.6 },
      { date: '2024-01-04', high: 16.0, low: 15.3, close: 15.4 },
      { date: '2024-01-05', high: 15.7, low: 15.0, close: 15.2 },
      { date: '2024-01-08', high: 15.9, low: 15.2, close: 15.8 },
      { date: '2024-01-09', high: 16.2, low: 15.5, close: 16.0 },
      { date: '2024-01-10', high: 16.5, low: 15.8, close: 16.3 },
      { date: '2024-01-11', high: 16.8, low: 16.0, close: 16.2 },
      { date: '2024-01-12', high: 16.4, low: 15.9, close: 16.1 },
      { date: '2024-01-15', high: 16.6, low: 15.8, close: 16.4 },
      { date: '2024-01-16', high: 17.0, low: 16.2, close: 16.8 }
    ];
    
    setPriceData(sampleData);
    const newResults = calculateKDJ(sampleData, params);
    setResults(newResults);
  }, [params, calculateKDJ]);

  /**
   * 重置所有数据
   */
  const handleReset = useCallback(() => {
    setPriceData([]);
    setResults([]);
    setCurrentPrice({ date: '', high: '', low: '', close: '' });
  }, []);

  /**
   * 更新参数
   */
  const handleParamsChange = useCallback((newParams: Partial<KDJParams>) => {
    const updatedParams = { ...params, ...newParams };
    setParams(updatedParams);
    
    if (priceData.length > 0) {
      const newResults = calculateKDJ(priceData, updatedParams);
      setResults(newResults);
    }
  }, [params, priceData, calculateKDJ]);

  /**
   * 获取最新的KDJ值
   */
  const latestResult = useMemo(() => {
    return results.length > 0 ? results[results.length - 1] : null;
  }, [results]);

  /**
   * 获取信号颜色
   */
  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'buy': return 'bg-green-100 text-green-800';
      case 'sell': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取信号文本
   */
  const getSignalText = (signal: string) => {
    switch (signal) {
      case 'buy': return '买入信号';
      case 'sell': return '卖出信号';
      default: return '观望';
    }
  };

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          KDJ指标计算器
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="calculator" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calculator">计算器</TabsTrigger>
            <TabsTrigger value="parameters">参数设置</TabsTrigger>
            <TabsTrigger value="results">计算结果</TabsTrigger>
          </TabsList>

          {/* 计算器标签页 */}
          <TabsContent value="calculator" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 数据输入区 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">价格数据输入</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="date">日期</Label>
                      <Input
                        id="date"
                        type="date"
                        value={currentPrice.date}
                        onChange={(e) => setCurrentPrice(prev => ({ ...prev, date: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="high">最高价</Label>
                      <Input
                        id="high"
                        type="number"
                        step="0.01"
                        placeholder="15.50"
                        value={currentPrice.high}
                        onChange={(e) => setCurrentPrice(prev => ({ ...prev, high: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="low">最低价</Label>
                      <Input
                        id="low"
                        type="number"
                        step="0.01"
                        placeholder="14.80"
                        value={currentPrice.low}
                        onChange={(e) => setCurrentPrice(prev => ({ ...prev, low: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="close">收盘价</Label>
                      <Input
                        id="close"
                        type="number"
                        step="0.01"
                        placeholder="15.20"
                        value={currentPrice.close}
                        onChange={(e) => setCurrentPrice(prev => ({ ...prev, close: e.target.value }))}
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button onClick={handleAddPrice} className="flex-1">
                      添加数据
                    </Button>
                    <Button onClick={generateSampleData} variant="outline">
                      示例数据
                    </Button>
                    <Button onClick={handleReset} variant="outline">
                      重置
                    </Button>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    已输入 {priceData.length} 条数据，需要至少 {params.period} 条数据才能计算KDJ
                  </div>
                </CardContent>
              </Card>

              {/* 实时结果显示 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">最新KDJ值</CardTitle>
                </CardHeader>
                <CardContent>
                  {latestResult ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-blue-50 rounded-lg">
                          <div className="text-sm text-gray-600">RSV</div>
                          <div className="text-xl font-bold text-blue-600">
                            {latestResult.rsv}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-green-50 rounded-lg">
                          <div className="text-sm text-gray-600">K值</div>
                          <div className="text-xl font-bold text-green-600">
                            {latestResult.k}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-orange-50 rounded-lg">
                          <div className="text-sm text-gray-600">D值</div>
                          <div className="text-xl font-bold text-orange-600">
                            {latestResult.d}
                          </div>
                        </div>
                        <div className="text-center p-3 bg-purple-50 rounded-lg">
                          <div className="text-sm text-gray-600">J值</div>
                          <div className="text-xl font-bold text-purple-600">
                            {latestResult.j}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-center">
                        <Badge className={getSignalColor(latestResult.signal)}>
                          {getSignalText(latestResult.signal)}
                        </Badge>
                      </div>
                      
                      <div className="text-xs text-gray-500 text-center">
                        日期: {latestResult.date}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                      <div>请输入至少 {params.period} 条价格数据</div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 参数设置标签页 */}
          <TabsContent value="parameters" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">KDJ参数配置</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="period">计算周期 (N)</Label>
                    <Input
                      id="period"
                      type="number"
                      min="3"
                      max="30"
                      value={params.period}
                      onChange={(e) => handleParamsChange({ period: parseInt(e.target.value) || 9 })}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      通常使用9日，范围3-30日
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="kSmooth">K值平滑系数</Label>
                    <Input
                      id="kSmooth"
                      type="number"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={params.kSmooth}
                      onChange={(e) => handleParamsChange({ kSmooth: parseFloat(e.target.value) || 1/3 })}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      通常使用1/3，值越大越敏感
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="dSmooth">D值平滑系数</Label>
                    <Input
                      id="dSmooth"
                      type="number"
                      min="0.1"
                      max="1"
                      step="0.1"
                      value={params.dSmooth}
                      onChange={(e) => handleParamsChange({ dSmooth: parseFloat(e.target.value) || 1/3 })}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      通常使用1/3，值越大越敏感
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="initialK">K值初始值</Label>
                    <Input
                      id="initialK"
                      type="number"
                      min="0"
                      max="100"
                      value={params.initialK}
                      onChange={(e) => handleParamsChange({ initialK: parseFloat(e.target.value) || 50 })}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      通常使用50
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={() => handleParamsChange(DEFAULT_PARAMS)}
                  variant="outline"
                  className="w-full"
                >
                  恢复默认参数
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 计算结果标签页 */}
          <TabsContent value="results" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  历史计算结果
                </CardTitle>
              </CardHeader>
              <CardContent>
                {results.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">日期</th>
                          <th className="text-right p-2">RSV</th>
                          <th className="text-right p-2">K值</th>
                          <th className="text-right p-2">D值</th>
                          <th className="text-right p-2">J值</th>
                          <th className="text-center p-2">信号</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.slice(-10).map((result, index) => (
                          <tr key={index} className="border-b hover:bg-gray-50">
                            <td className="p-2">{result.date}</td>
                            <td className="text-right p-2">{result.rsv}</td>
                            <td className="text-right p-2">{result.k}</td>
                            <td className="text-right p-2">{result.d}</td>
                            <td className="text-right p-2">{result.j}</td>
                            <td className="text-center p-2">
                              <Badge className={getSignalColor(result.signal)}>
                                {getSignalText(result.signal)}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {results.length > 10 && (
                      <div className="text-center text-sm text-gray-500 mt-2">
                        显示最近10条记录，共{results.length}条
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                    <div>暂无计算结果</div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};