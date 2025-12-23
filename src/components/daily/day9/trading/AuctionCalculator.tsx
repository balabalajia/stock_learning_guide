/**
 * 集合竞价计算器组件
 * 模拟集合竞价过程，计算开盘价，帮助用户理解集合竞价机制
 * 
 *
 * 
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calculator, TrendingUp, TrendingDown, RotateCcw, Plus, Target, BarChart3 } from 'lucide-react';

/**
 * 集合竞价订单接口定义
 */
interface AuctionOrder {
  id: string;
  type: 'buy' | 'sell';
  price: number;
  quantity: number;
}

/**
 * 价格分析结果接口定义
 */
interface PriceAnalysis {
  price: number;
  buyQuantity: number;
  sellQuantity: number;
  matchedQuantity: number;
  surplus: number;
  surplusType: 'buy' | 'sell' | 'balanced';
}

/**
 * 集合竞价结果接口定义
 */
interface AuctionResult {
  openingPrice: number;
  matchedQuantity: number;
  totalBuyQuantity: number;
  totalSellQuantity: number;
  priceAnalysis: PriceAnalysis[];
}

/**
 * 集合竞价计算器组件
 * 提供集合竞价机制的交互式学习体验
 * 
 * @returns {JSX.Element} 集合竞价计算器组件
 */
export const AuctionCalculator: React.FC = () => {
  // 状态管理
  const [orders, setOrders] = useState<AuctionOrder[]>([]);
  const [result, setResult] = useState<AuctionResult | null>(null);
  
  // 新订单表单状态
  const [newOrderType, setNewOrderType] = useState<'buy' | 'sell'>('buy');
  const [newOrderPrice, setNewOrderPrice] = useState<string>('10.00');
  const [newOrderQuantity, setNewOrderQuantity] = useState<string>('100');

  /**
   * 初始化示例数据
   */
  useEffect(() => {
    const initialOrders: AuctionOrder[] = [
      { id: '1', type: 'buy', price: 10.50, quantity: 1000 },
      { id: '2', type: 'buy', price: 10.48, quantity: 1500 },
      { id: '3', type: 'buy', price: 10.45, quantity: 2000 },
      { id: '4', type: 'buy', price: 10.40, quantity: 1200 },
      { id: '5', type: 'sell', price: 10.52, quantity: 800 },
      { id: '6', type: 'sell', price: 10.55, quantity: 1200 },
      { id: '7', type: 'sell', price: 10.58, quantity: 1500 },
      { id: '8', type: 'sell', price: 10.60, quantity: 1000 }
    ];
    setOrders(initialOrders);
  }, []);

  /**
   * 计算集合竞价结果
   */
  useEffect(() => {
    if (orders.length > 0) {
      const auctionResult = calculateAuction(orders);
      setResult(auctionResult);
    }
  }, [orders]);

  /**
   * 添加新订单
   */
  const addOrder = () => {
    const price = parseFloat(newOrderPrice);
    const quantity = parseInt(newOrderQuantity);
    
    if (isNaN(price) || isNaN(quantity) || price <= 0 || quantity <= 0) {
      alert('请输入有效的价格和数量');
      return;
    }

    const newOrder: AuctionOrder = {
      id: Date.now().toString(),
      type: newOrderType,
      price,
      quantity
    };

    setOrders(prev => [...prev, newOrder]);
  };

  /**
   * 集合竞价计算算法
   * 实现集合竞价的开盘价确定机制
   */
  const calculateAuction = (orderList: AuctionOrder[]): AuctionResult => {
    // 获取所有价格并排序
    const allPrices = [...new Set(orderList.map(order => order.price))].sort((a, b) => a - b);
    
    const priceAnalysis: PriceAnalysis[] = [];
    let maxMatchedQuantity = 0;
    let optimalPrices: number[] = [];

    // 对每个价格进行分析
    allPrices.forEach(price => {
      // 计算在该价格下的买入总量（价格 >= 该价格的买单）
      const buyQuantity = orderList
        .filter(order => order.type === 'buy' && order.price >= price)
        .reduce((sum, order) => sum + order.quantity, 0);

      // 计算在该价格下的卖出总量（价格 <= 该价格的卖单）
      const sellQuantity = orderList
        .filter(order => order.type === 'sell' && order.price <= price)
        .reduce((sum, order) => sum + order.quantity, 0);

      // 计算成交量（取买卖量的最小值）
      const matchedQuantity = Math.min(buyQuantity, sellQuantity);
      
      // 计算剩余量
      const surplus = Math.abs(buyQuantity - sellQuantity);
      const surplusType: 'buy' | 'sell' | 'balanced' = 
        buyQuantity > sellQuantity ? 'buy' : 
        sellQuantity > buyQuantity ? 'sell' : 'balanced';

      priceAnalysis.push({
        price,
        buyQuantity,
        sellQuantity,
        matchedQuantity,
        surplus,
        surplusType
      });

      // 找到最大成交量
      if (matchedQuantity > maxMatchedQuantity) {
        maxMatchedQuantity = matchedQuantity;
        optimalPrices = [price];
      } else if (matchedQuantity === maxMatchedQuantity && matchedQuantity > 0) {
        optimalPrices.push(price);
      }
    });

    // 确定开盘价
    let openingPrice = 0;
    if (optimalPrices.length === 1) {
      // 只有一个最优价格
      openingPrice = optimalPrices[0];
    } else if (optimalPrices.length > 1) {
      // 多个最优价格，选择剩余量最小的
      const optimalAnalysis = priceAnalysis.filter(analysis => 
        optimalPrices.includes(analysis.price)
      );
      
      const minSurplus = Math.min(...optimalAnalysis.map(analysis => analysis.surplus));
      const finalCandidates = optimalAnalysis.filter(analysis => analysis.surplus === minSurplus);
      
      if (finalCandidates.length === 1) {
        openingPrice = finalCandidates[0].price;
      } else {
        // 如果还有多个候选价格，选择中间价格
        const candidatePrices = finalCandidates.map(analysis => analysis.price).sort((a, b) => a - b);
        const middleIndex = Math.floor(candidatePrices.length / 2);
        openingPrice = candidatePrices[middleIndex];
      }
    }

    // 计算总买卖量
    const totalBuyQuantity = orderList
      .filter(order => order.type === 'buy')
      .reduce((sum, order) => sum + order.quantity, 0);
    
    const totalSellQuantity = orderList
      .filter(order => order.type === 'sell')
      .reduce((sum, order) => sum + order.quantity, 0);

    return {
      openingPrice,
      matchedQuantity: maxMatchedQuantity,
      totalBuyQuantity,
      totalSellQuantity,
      priceAnalysis: priceAnalysis.sort((a, b) => b.price - a.price)
    };
  };

  /**
   * 重置计算器
   */
  const resetCalculator = () => {
    setOrders([]);
    setResult(null);
  };

  /**
   * 删除订单
   */
  const removeOrder = (orderId: string) => {
    setOrders(prev => prev.filter(order => order.id !== orderId));
  };

  /**
   * 获取价格行的样式类
   */
  const getPriceRowClass = (analysis: PriceAnalysis) => {
    if (!result) return '';
    
    if (analysis.price === result.openingPrice) {
      return 'bg-yellow-100 border-yellow-300 border-2';
    }
    
    if (analysis.matchedQuantity === result.matchedQuantity && result.matchedQuantity > 0) {
      return 'bg-green-50 border-green-200';
    }
    
    return '';
  };

  return (
    <div className="w-full space-y-6">
      {/* 标题和控制面板 */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">集合竞价计算器</h3>
          <p className="text-sm text-muted-foreground">
            模拟集合竞价过程，理解开盘价确定机制
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={resetCalculator}
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            重置
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 添加订单 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Plus className="w-5 h-5 mr-2" />
              添加委托订单
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">委托方向</label>
              <Select value={newOrderType} onValueChange={(value: 'buy' | 'sell') => setNewOrderType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="buy">
                    <div className="flex items-center">
                      <TrendingUp className="w-4 h-4 mr-2 text-red-500" />
                      买入
                    </div>
                  </SelectItem>
                  <SelectItem value="sell">
                    <div className="flex items-center">
                      <TrendingDown className="w-4 h-4 mr-2 text-green-500" />
                      卖出
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">委托价格</label>
              <Input
                type="number"
                step="0.01"
                value={newOrderPrice}
                onChange={(e) => setNewOrderPrice(e.target.value)}
                placeholder="10.00"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">委托数量（股）</label>
              <Input
                type="number"
                value={newOrderQuantity}
                onChange={(e) => setNewOrderQuantity(e.target.value)}
                placeholder="100"
              />
            </div>
            <Button onClick={addOrder} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              添加订单
            </Button>
          </CardContent>
        </Card>

        {/* 委托订单列表 */}
        <Card>
          <CardHeader>
            <CardTitle>委托订单列表</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {orders.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">暂无委托订单</p>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${order.type === 'buy' ? 'bg-red-500' : 'bg-green-500'}`} />
                      <div className="text-sm">
                        <div className="font-medium">
                          {order.type === 'buy' ? '买' : '卖'} {order.price.toFixed(2)}
                        </div>
                        <div className="text-muted-foreground">
                          {order.quantity}股
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeOrder(order.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      删除
                    </Button>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* 计算结果 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="w-5 h-5 mr-2" />
              集合竞价结果
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result ? (
              <div className="space-y-4">
                <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-800">
                    {result.openingPrice > 0 ? `${result.openingPrice.toFixed(2)}元` : '无法确定'}
                  </div>
                  <div className="text-sm text-yellow-600">开盘价</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="text-center p-2 bg-green-50 rounded">
                    <div className="font-semibold text-green-800">
                      {result.matchedQuantity.toLocaleString()}
                    </div>
                    <div className="text-green-600">成交量（股）</div>
                  </div>
                  <div className="text-center p-2 bg-blue-50 rounded">
                    <div className="font-semibold text-blue-800">
                      {((result.matchedQuantity / Math.max(result.totalBuyQuantity, result.totalSellQuantity)) * 100).toFixed(1)}%
                    </div>
                    <div className="text-blue-600">成交率</div>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground">
                  <div>总买入量: {result.totalBuyQuantity.toLocaleString()}股</div>
                  <div>总卖出量: {result.totalSellQuantity.toLocaleString()}股</div>
                </div>
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4">
                添加委托订单开始计算
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 价格分析表 */}
      {result && result.priceAnalysis.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              价格分析表
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">价格</th>
                    <th className="text-center p-2">买入量</th>
                    <th className="text-center p-2">卖出量</th>
                    <th className="text-center p-2">成交量</th>
                    <th className="text-center p-2">剩余量</th>
                    <th className="text-center p-2">剩余方向</th>
                  </tr>
                </thead>
                <tbody>
                  {result.priceAnalysis.map((analysis) => (
                    <tr 
                      key={analysis.price} 
                      className={`border-b ${getPriceRowClass(analysis)}`}
                    >
                      <td className="p-2 font-mono">
                        {analysis.price.toFixed(2)}
                        {analysis.price === result.openingPrice && (
                          <Badge variant="outline" className="ml-2 text-xs">开盘价</Badge>
                        )}
                      </td>
                      <td className="text-center p-2 text-red-600">
                        {analysis.buyQuantity.toLocaleString()}
                      </td>
                      <td className="text-center p-2 text-green-600">
                        {analysis.sellQuantity.toLocaleString()}
                      </td>
                      <td className="text-center p-2 font-semibold">
                        {analysis.matchedQuantity.toLocaleString()}
                      </td>
                      <td className="text-center p-2">
                        {analysis.surplus.toLocaleString()}
                      </td>
                      <td className="text-center p-2">
                        {analysis.surplusType === 'buy' && (
                          <Badge variant="outline" className="text-red-600">买盘</Badge>
                        )}
                        {analysis.surplusType === 'sell' && (
                          <Badge variant="outline" className="text-green-600">卖盘</Badge>
                        )}
                        {analysis.surplusType === 'balanced' && (
                          <Badge variant="outline" className="text-gray-600">平衡</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 规则说明 */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">集合竞价规则说明</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div>
              <h4 className="font-semibold mb-2">开盘价确定原则</h4>
              <ol className="space-y-1 list-decimal list-inside">
                <li>选择成交量最大的价格</li>
                <li>如有多个价格成交量相同，选择剩余量最小的</li>
                <li>如仍有多个候选，选择中间价格</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold mb-2">成交量计算</h4>
              <ul className="space-y-1">
                <li>• 买入量：价格 ≥ 该价格的买单总和</li>
                <li>• 卖出量：价格 ≤ 该价格的卖单总和</li>
                <li>• 成交量：min(买入量, 卖出量)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};