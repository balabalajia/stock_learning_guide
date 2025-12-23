/**
 * 均价分析器组件
 * 提供各种均价指标的计算和分析功能
 * 帮助用户理解不同均价的含义和应用场景
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, TrendingUp, Calculator, AlertCircle, Plus, Trash2 } from 'lucide-react';

/**
 * 成交数据接口
 */
interface TradeData {
  id: string;
  price: number;
  volume: number;
  time?: string;
}

/**
 * 均价计算结果接口
 */
interface AveragePriceResult {
  vwap: number;              // 成交量加权平均价
  simpleAverage: number;     // 简单算术平均价
  totalVolume: number;       // 总成交量
  totalAmount: number;       // 总成交金额
  priceRange: {
    highest: number;
    lowest: number;
  };
}

/**
 * 移动平均价计算结果接口
 */
interface MovingAverageResult {
  ma5: number;
  ma10: number;
  ma20: number;
  ma60: number;
}

/**
 * 均价分析器组件
 * 提供交互式的均价计算和分析功能
 */
export const AveragePriceAnalyzer: React.FC = () => {
  // 成交数据状态
  const [tradeData, setTradeData] = useState<TradeData[]>([
    { id: '1', price: 20.00, volume: 100 },
    { id: '2', price: 20.50, volume: 150 },
    { id: '3', price: 20.20, volume: 80 }
  ]);

  // 移动平均价数据状态
  const [priceHistory, setPriceHistory] = useState<string>('20.00,20.50,20.20,20.80,20.60,21.00,20.90,21.20,21.10,20.95,21.30,21.15,21.40,21.25,21.50,21.35,21.60,21.45,21.70,21.55');

  // 新增交易数据的临时状态
  const [newPrice, setNewPrice] = useState<string>('');
  const [newVolume, setNewVolume] = useState<string>('');

  // 计算结果状态
  const [averageResult, setAverageResult] = useState<AveragePriceResult | null>(null);
  const [movingAverageResult, setMovingAverageResult] = useState<MovingAverageResult | null>(null);

  /**
   * 计算成交量加权平均价和相关指标
   * 
   * @param data - 成交数据数组
   * @returns 均价计算结果
   */
  const calculateAveragePrice = useCallback((data: TradeData[]): AveragePriceResult => {
    if (data.length === 0) {
      throw new Error('成交数据不能为空');
    }

    // 计算总成交金额和总成交量
    let totalAmount = 0;
    let totalVolume = 0;
    let highest = data[0].price;
    let lowest = data[0].price;

    data.forEach(trade => {
      totalAmount += trade.price * trade.volume;
      totalVolume += trade.volume;
      highest = Math.max(highest, trade.price);
      lowest = Math.min(lowest, trade.price);
    });

    // 计算VWAP
    const vwap = totalAmount / totalVolume;

    // 计算简单算术平均价
    const simpleAverage = data.reduce((sum, trade) => sum + trade.price, 0) / data.length;

    return {
      vwap: Math.round(vwap * 100) / 100,
      simpleAverage: Math.round(simpleAverage * 100) / 100,
      totalVolume,
      totalAmount: Math.round(totalAmount * 100) / 100,
      priceRange: {
        highest: Math.round(highest * 100) / 100,
        lowest: Math.round(lowest * 100) / 100
      }
    };
  }, []);

  /**
   * 计算移动平均价
   * 
   * @param prices - 价格数组
   * @returns 移动平均价计算结果
   */
  const calculateMovingAverage = useCallback((prices: number[]): MovingAverageResult => {
    const calculateMA = (period: number): number => {
      if (prices.length < period) return 0;
      const recentPrices = prices.slice(-period);
      const sum = recentPrices.reduce((acc, price) => acc + price, 0);
      return Math.round((sum / period) * 100) / 100;
    };

    return {
      ma5: calculateMA(5),
      ma10: calculateMA(10),
      ma20: calculateMA(20),
      ma60: calculateMA(60)
    };
  }, []);

  /**
   * 添加新的成交数据
   */
  const handleAddTradeData = useCallback(() => {
    const price = parseFloat(newPrice);
    const volume = parseFloat(newVolume);

    if (isNaN(price) || isNaN(volume) || price <= 0 || volume <= 0) {
      alert('请输入有效的价格和成交量');
      return;
    }

    const newTrade: TradeData = {
      id: Date.now().toString(),
      price: Math.round(price * 100) / 100,
      volume: Math.round(volume)
    };

    setTradeData(prev => [...prev, newTrade]);
    setNewPrice('');
    setNewVolume('');
  }, [newPrice, newVolume]);

  /**
   * 删除成交数据
   */
  const handleRemoveTradeData = useCallback((id: string) => {
    setTradeData(prev => prev.filter(trade => trade.id !== id));
  }, []);

  /**
   * 计算当日均价
   */
  const handleCalculateAverage = useCallback(() => {
    try {
      const result = calculateAveragePrice(tradeData);
      setAverageResult(result);
    } catch (error) {
      alert(error instanceof Error ? error.message : '计算失败');
    }
  }, [tradeData, calculateAveragePrice]);

  /**
   * 计算移动平均价
   */
  const handleCalculateMovingAverage = useCallback(() => {
    const prices = priceHistory.split(',').map(p => parseFloat(p.trim())).filter(p => !isNaN(p));
    
    if (prices.length === 0) {
      alert('请输入有效的价格数据');
      return;
    }

    const result = calculateMovingAverage(prices);
    setMovingAverageResult(result);
  }, [priceHistory, calculateMovingAverage]);

  /**
   * 重置所有数据
   */
  const handleReset = useCallback(() => {
    setTradeData([
      { id: '1', price: 20.00, volume: 100 },
      { id: '2', price: 20.50, volume: 150 },
      { id: '3', price: 20.20, volume: 80 }
    ]);
    setPriceHistory('20.00,20.50,20.20,20.80,20.60,21.00,20.90,21.20,21.10,20.95,21.30,21.15,21.40,21.25,21.50,21.35,21.60,21.45,21.70,21.55');
    setAverageResult(null);
    setMovingAverageResult(null);
    setNewPrice('');
    setNewVolume('');
  }, []);

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          均价分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          计算和分析各种均价指标，理解不同均价的含义和应用场景
        </p>
      </CardHeader>
      
      <CardContent>
        <Tabs defaultValue="vwap" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="vwap">当日均价计算</TabsTrigger>
            <TabsTrigger value="moving">移动平均价</TabsTrigger>
          </TabsList>
          
          {/* 当日均价计算 */}
          <TabsContent value="vwap" className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">成交数据管理</h3>
              
              {/* 添加新数据 */}
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <Label htmlFor="newPrice">成交价格（元）</Label>
                  <Input
                    id="newPrice"
                    type="number"
                    step="0.01"
                    placeholder="20.50"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <Label htmlFor="newVolume">成交量（万股）</Label>
                  <Input
                    id="newVolume"
                    type="number"
                    step="1"
                    placeholder="100"
                    value={newVolume}
                    onChange={(e) => setNewVolume(e.target.value)}
                  />
                </div>
                <Button onClick={handleAddTradeData} className="flex items-center gap-1">
                  <Plus className="w-4 h-4" />
                  添加
                </Button>
              </div>

              {/* 成交数据列表 */}
              <div className="space-y-2">
                <h4 className="font-medium">当前成交数据</h4>
                <div className="grid gap-2">
                  {tradeData.map((trade, index) => (
                    <div key={trade.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-4">
                        <Badge variant="outline">#{index + 1}</Badge>
                        <span>价格: {trade.price.toFixed(2)}元</span>
                        <span>成交量: {trade.volume}万股</span>
                        <span className="text-sm text-muted-foreground">
                          成交金额: {(trade.price * trade.volume).toFixed(2)}万元
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveTradeData(trade.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 计算按钮 */}
              <div className="flex gap-2">
                <Button onClick={handleCalculateAverage} className="flex items-center gap-1">
                  <Calculator className="w-4 h-4" />
                  计算当日均价
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  重置数据
                </Button>
              </div>

              {/* 计算结果 */}
              {averageResult && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold">计算结果</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {averageResult.vwap.toFixed(2)}
                          </div>
                          <div className="text-sm text-muted-foreground">VWAP（元）</div>
                          <div className="text-xs text-blue-600 mt-1">成交量加权平均价</div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {averageResult.simpleAverage.toFixed(2)}
                          </div>
                          <div className="text-sm text-muted-foreground">简单均价（元）</div>
                          <div className="text-xs text-green-600 mt-1">算术平均价</div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">
                            {averageResult.totalVolume}
                          </div>
                          <div className="text-sm text-muted-foreground">总成交量（万股）</div>
                          <div className="text-xs text-purple-600 mt-1">累计成交量</div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600">
                            {averageResult.totalAmount.toFixed(2)}
                          </div>
                          <div className="text-sm text-muted-foreground">总成交金额（万元）</div>
                          <div className="text-xs text-orange-600 mt-1">累计成交金额</div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* 价格区间 */}
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-4">
                      <h5 className="font-medium text-blue-900 mb-2">价格区间分析</h5>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-blue-700">最高价: </span>
                          <span className="font-medium text-red-600">{averageResult.priceRange.highest.toFixed(2)}元</span>
                        </div>
                        <div>
                          <span className="text-blue-700">最低价: </span>
                          <span className="font-medium text-green-600">{averageResult.priceRange.lowest.toFixed(2)}元</span>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-blue-600">
                        价格振幅: {((averageResult.priceRange.highest - averageResult.priceRange.lowest) / averageResult.simpleAverage * 100).toFixed(2)}%
                      </div>
                    </CardContent>
                  </Card>

                  {/* 计算公式说明 */}
                  <Card className="bg-gray-50 border-gray-200">
                    <CardContent className="p-4">
                      <h5 className="font-medium text-gray-900 mb-2">计算公式</h5>
                      <div className="text-sm text-gray-700 space-y-1">
                        <p>• VWAP = Σ(成交价格 × 成交量) ÷ Σ成交量</p>
                        <p>• 简单均价 = Σ成交价格 ÷ 成交笔数</p>
                        <p>• 总成交金额 = Σ(成交价格 × 成交量)</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </TabsContent>
          
          {/* 移动平均价计算 */}
          <TabsContent value="moving" className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">移动平均价计算</h3>
              
              <div className="space-y-2">
                <Label htmlFor="priceHistory">历史收盘价数据（用逗号分隔）</Label>
                <textarea
                  id="priceHistory"
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={4}
                  placeholder="请输入历史收盘价，用逗号分隔，如：20.00,20.50,20.20..."
                  value={priceHistory}
                  onChange={(e) => setPriceHistory(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  当前数据包含 {priceHistory.split(',').filter(p => !isNaN(parseFloat(p.trim()))).length} 个有效价格
                </p>
              </div>

              <Button onClick={handleCalculateMovingAverage} className="flex items-center gap-1">
                <TrendingUp className="w-4 h-4" />
                计算移动平均价
              </Button>

              {/* 移动平均价结果 */}
              {movingAverageResult && (
                <div className="space-y-4">
                  <h4 className="text-lg font-semibold">移动平均价结果</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {movingAverageResult.ma5 > 0 ? movingAverageResult.ma5.toFixed(2) : '--'}
                          </div>
                          <div className="text-sm text-muted-foreground">MA5</div>
                          <div className="text-xs text-blue-600 mt-1">5日移动平均</div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {movingAverageResult.ma10 > 0 ? movingAverageResult.ma10.toFixed(2) : '--'}
                          </div>
                          <div className="text-sm text-muted-foreground">MA10</div>
                          <div className="text-xs text-green-600 mt-1">10日移动平均</div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">
                            {movingAverageResult.ma20 > 0 ? movingAverageResult.ma20.toFixed(2) : '--'}
                          </div>
                          <div className="text-sm text-muted-foreground">MA20</div>
                          <div className="text-xs text-purple-600 mt-1">20日移动平均</div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-orange-600">
                            {movingAverageResult.ma60 > 0 ? movingAverageResult.ma60.toFixed(2) : '--'}
                          </div>
                          <div className="text-sm text-muted-foreground">MA60</div>
                          <div className="text-xs text-orange-600 mt-1">60日移动平均</div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* 均线分析 */}
                  <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-4">
                      <h5 className="font-medium text-green-900 mb-2">均线分析</h5>
                      <div className="text-sm text-green-700 space-y-1">
                        <p>• MA5 反映短期趋势，适合短线交易参考</p>
                        <p>• MA10 反映中短期趋势，是重要的支撑阻力位</p>
                        <p>• MA20 反映中期趋势，月线级别的重要参考</p>
                        <p>• MA60 反映长期趋势，季线级别的重要支撑</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};