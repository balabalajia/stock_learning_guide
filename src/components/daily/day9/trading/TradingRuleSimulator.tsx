/**
 * 成交规则模拟器组件
 * 模拟价格优先、时间优先的成交规则，帮助用户理解股票成交机制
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
import { Play, Pause, RotateCcw, Plus, TrendingUp, TrendingDown, Clock } from 'lucide-react';

/**
 * 委托订单接口定义
 */
interface Order {
  id: string;
  type: 'buy' | 'sell';
  price: number;
  quantity: number;
  timestamp: number;
  status: 'pending' | 'partial' | 'filled' | 'cancelled';
  filledQuantity: number;
}

/**
 * 成交记录接口定义
 */
interface Trade {
  id: string;
  price: number;
  quantity: number;
  timestamp: number;
  buyOrderId: string;
  sellOrderId: string;
}

/**
 * 盘口数据接口定义
 */
interface MarketDepth {
  price: number;
  buyQuantity: number;
  sellQuantity: number;
}

/**
 * 成交规则模拟器组件
 * 提供交互式的成交规则学习体验
 * 
 * @returns {JSX.Element} 成交规则模拟器组件
 */
export const TradingRuleSimulator: React.FC = () => {
  // 状态管理
  const [orders, setOrders] = useState<Order[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  
  // 新订单表单状态
  const [newOrderType, setNewOrderType] = useState<'buy' | 'sell'>('buy');
  const [newOrderPrice, setNewOrderPrice] = useState<string>('10.00');
  const [newOrderQuantity, setNewOrderQuantity] = useState<string>('100');

  /**
   * 初始化示例数据
   */
  useEffect(() => {
    const initialOrders: Order[] = [
      {
        id: '1',
        type: 'buy',
        price: 10.50,
        quantity: 200,
        timestamp: 1,
        status: 'pending',
        filledQuantity: 0
      },
      {
        id: '2',
        type: 'buy',
        price: 10.48,
        quantity: 300,
        timestamp: 2,
        status: 'pending',
        filledQuantity: 0
      },
      {
        id: '3',
        type: 'sell',
        price: 10.52,
        quantity: 150,
        timestamp: 3,
        status: 'pending',
        filledQuantity: 0
      },
      {
        id: '4',
        type: 'sell',
        price: 10.55,
        quantity: 250,
        timestamp: 4,
        status: 'pending',
        filledQuantity: 0
      }
    ];
    setOrders(initialOrders);
    setCurrentTime(5);
  }, []);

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

    const newOrder: Order = {
      id: Date.now().toString(),
      type: newOrderType,
      price,
      quantity,
      timestamp: currentTime,
      status: 'pending',
      filledQuantity: 0
    };

    setOrders(prev => [...prev, newOrder]);
    setCurrentTime(prev => prev + 1);
    
    // 立即尝试撮合
    matchOrders([...orders, newOrder]);
  };

  /**
   * 订单撮合算法
   * 实现价格优先、时间优先的撮合规则
   */
  const matchOrders = (orderList: Order[]) => {
    const pendingOrders = orderList.filter(order => order.status === 'pending' || order.status === 'partial');
    
    // 分离买卖订单并排序
    const buyOrders = pendingOrders
      .filter(order => order.type === 'buy')
      .sort((a, b) => {
        // 价格优先：买入价格高的优先
        if (a.price !== b.price) return b.price - a.price;
        // 时间优先：时间早的优先
        return a.timestamp - b.timestamp;
      });

    const sellOrders = pendingOrders
      .filter(order => order.type === 'sell')
      .sort((a, b) => {
        // 价格优先：卖出价格低的优先
        if (a.price !== b.price) return a.price - b.price;
        // 时间优先：时间早的优先
        return a.timestamp - b.timestamp;
      });

    const newTrades: Trade[] = [];
    const updatedOrders = [...orderList];

    // 撮合逻辑
    for (const buyOrder of buyOrders) {
      if (buyOrder.quantity <= buyOrder.filledQuantity) continue;

      for (const sellOrder of sellOrders) {
        if (sellOrder.quantity <= sellOrder.filledQuantity) continue;
        
        // 检查价格是否匹配（买价 >= 卖价）
        if (buyOrder.price >= sellOrder.price) {
          const buyRemaining = buyOrder.quantity - buyOrder.filledQuantity;
          const sellRemaining = sellOrder.quantity - sellOrder.filledQuantity;
          const tradeQuantity = Math.min(buyRemaining, sellRemaining);
          
          // 成交价格：按照时间优先确定（先到的订单价格）
          const tradePrice = buyOrder.timestamp < sellOrder.timestamp ? buyOrder.price : sellOrder.price;

          // 创建成交记录
          const trade: Trade = {
            id: Date.now().toString() + Math.random(),
            price: tradePrice,
            quantity: tradeQuantity,
            timestamp: currentTime,
            buyOrderId: buyOrder.id,
            sellOrderId: sellOrder.id
          };

          newTrades.push(trade);

          // 更新订单状态
          const buyOrderIndex = updatedOrders.findIndex(o => o.id === buyOrder.id);
          const sellOrderIndex = updatedOrders.findIndex(o => o.id === sellOrder.id);

          if (buyOrderIndex !== -1) {
            updatedOrders[buyOrderIndex].filledQuantity += tradeQuantity;
            if (updatedOrders[buyOrderIndex].filledQuantity >= updatedOrders[buyOrderIndex].quantity) {
              updatedOrders[buyOrderIndex].status = 'filled';
            } else {
              updatedOrders[buyOrderIndex].status = 'partial';
            }
          }

          if (sellOrderIndex !== -1) {
            updatedOrders[sellOrderIndex].filledQuantity += tradeQuantity;
            if (updatedOrders[sellOrderIndex].filledQuantity >= updatedOrders[sellOrderIndex].quantity) {
              updatedOrders[sellOrderIndex].status = 'filled';
            } else {
              updatedOrders[sellOrderIndex].status = 'partial';
            }
          }

          // 更新本地订单状态以便继续撮合
          buyOrder.filledQuantity += tradeQuantity;
          sellOrder.filledQuantity += tradeQuantity;
        }
      }
    }

    // 更新状态
    if (newTrades.length > 0) {
      setTrades(prev => [...prev, ...newTrades]);
      setOrders(updatedOrders);
    }
  };

  /**
   * 生成盘口数据
   */
  const generateMarketDepth = (): MarketDepth[] => {
    const pendingOrders = orders.filter(order => order.status === 'pending' || order.status === 'partial');
    const priceMap = new Map<number, { buyQuantity: number; sellQuantity: number }>();

    // 统计各价位的委托量
    pendingOrders.forEach(order => {
      const remaining = order.quantity - order.filledQuantity;
      if (remaining > 0) {
        const existing = priceMap.get(order.price) || { buyQuantity: 0, sellQuantity: 0 };
        if (order.type === 'buy') {
          existing.buyQuantity += remaining;
        } else {
          existing.sellQuantity += remaining;
        }
        priceMap.set(order.price, existing);
      }
    });

    // 转换为数组并排序
    const marketDepth: MarketDepth[] = Array.from(priceMap.entries())
      .map(([price, quantities]) => ({
        price,
        buyQuantity: quantities.buyQuantity,
        sellQuantity: quantities.sellQuantity
      }))
      .sort((a, b) => b.price - a.price);

    return marketDepth;
  };

  /**
   * 重置模拟器
   */
  const resetSimulator = () => {
    setOrders([]);
    setTrades([]);
    setCurrentTime(0);
    setIsSimulating(false);
  };

  /**
   * 获取订单状态对应的样式
   */
  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-blue-600">待成交</Badge>;
      case 'partial':
        return <Badge variant="outline" className="text-yellow-600">部分成交</Badge>;
      case 'filled':
        return <Badge variant="outline" className="text-green-600">已成交</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="text-red-600">已撤销</Badge>;
      default:
        return <Badge variant="outline">未知</Badge>;
    }
  };

  const marketDepth = generateMarketDepth();

  return (
    <div className="w-full space-y-6">
      {/* 标题和控制面板 */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">成交规则模拟器</h3>
          <p className="text-sm text-muted-foreground">
            体验价格优先、时间优先的股票成交规则
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={resetSimulator}
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            重置
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 添加订单 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Plus className="w-5 h-5 mr-2" />
              添加委托订单
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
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

        {/* 盘口数据 */}
        <Card>
          <CardHeader>
            <CardTitle>实时盘口</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2 text-xs font-medium text-muted-foreground">
                <div className="text-center">卖量</div>
                <div className="text-center">价格</div>
                <div className="text-center">买量</div>
              </div>
              {marketDepth.slice(0, 10).map((depth, index) => (
                <div key={depth.price} className="grid grid-cols-3 gap-2 text-sm">
                  <div className="text-right text-green-600">
                    {depth.sellQuantity > 0 ? depth.sellQuantity : '-'}
                  </div>
                  <div className="text-center font-mono">
                    {depth.price.toFixed(2)}
                  </div>
                  <div className="text-left text-red-600">
                    {depth.buyQuantity > 0 ? depth.buyQuantity : '-'}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                  <div key={order.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${order.type === 'buy' ? 'bg-red-500' : 'bg-green-500'}`} />
                      <div>
                        <div className="font-medium">
                          {order.type === 'buy' ? '买入' : '卖出'} {order.price.toFixed(2)}元
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {order.filledQuantity}/{order.quantity}股
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="text-xs text-muted-foreground flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        T{order.timestamp}
                      </div>
                      {getOrderStatusBadge(order.status)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* 成交记录 */}
        <Card>
          <CardHeader>
            <CardTitle>成交记录</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {trades.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">暂无成交记录</p>
              ) : (
                trades.slice().reverse().map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between p-3 border rounded-lg bg-green-50">
                    <div>
                      <div className="font-medium">
                        成交价: {trade.price.toFixed(2)}元
                      </div>
                      <div className="text-sm text-muted-foreground">
                        成交量: {trade.quantity}股
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      T{trade.timestamp}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 规则说明 */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900">成交规则说明</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
            <div>
              <h4 className="font-semibold mb-2">价格优先原则</h4>
              <ul className="space-y-1">
                <li>• 买入委托：价格高的优先成交</li>
                <li>• 卖出委托：价格低的优先成交</li>
                <li>• 只有买价 ≥ 卖价时才能成交</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">时间优先原则</h4>
              <ul className="space-y-1">
                <li>• 相同价格的委托按时间排序</li>
                <li>• 先委托的先成交</li>
                <li>• 时间精确到毫秒级别</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};