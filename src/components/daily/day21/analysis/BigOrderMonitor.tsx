/**
 * 大单监控器组件
 * 
 * 功能描述：
 * - 识别和分析大单行为
 * - 实时监控大单成交情况
 * - 提供大单统计和分析
 * - 帮助用户理解主力资金动向
 * 
 * 设计特点：
 * - 实时大单数据展示
 * - 大单分类和统计
 * - 可视化的大单流向
 * - 主力行为分析提示
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Monitor, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  AlertTriangle,
  Eye,
  EyeOff
} from 'lucide-react';

/**
 * 大单数据接口定义
 */
interface BigOrder {
  id: string;
  time: string;
  type: 'buy' | 'sell';
  price: number;
  volume: number;
  amount: number;
  level: 'super' | 'big' | 'medium';
  behavior: string;
}

/**
 * 大单统计接口定义
 */
interface BigOrderStats {
  totalBuyAmount: number;
  totalSellAmount: number;
  netInflow: number;
  bigBuyCount: number;
  bigSellCount: number;
  avgBuySize: number;
  avgSellSize: number;
}

/**
 * 大单监控器组件
 * 
 * @returns {JSX.Element} 大单监控器组件
 */
export const BigOrderMonitor: React.FC = () => {
  const [orders, setOrders] = useState<BigOrder[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [stats, setStats] = useState<BigOrderStats>({
    totalBuyAmount: 0,
    totalSellAmount: 0,
    netInflow: 0,
    bigBuyCount: 0,
    bigSellCount: 0,
    avgBuySize: 0,
    avgSellSize: 0
  });

  /**
   * 生成模拟大单数据
   */
  const generateBigOrder = (): BigOrder => {
    const types: ('buy' | 'sell')[] = ['buy', 'sell'];
    const type = types[Math.floor(Math.random() * types.length)];
    const price = 10.50 + (Math.random() - 0.5) * 0.20;
    const volume = Math.floor(Math.random() * 5000) + 1000; // 1000-6000手
    const amount = volume * 100 * price; // 转换为金额
    
    // 根据金额确定大单级别
    let level: 'super' | 'big' | 'medium';
    if (amount >= 500000) {
      level = 'super';
    } else if (amount >= 200000) {
      level = 'big';
    } else {
      level = 'medium';
    }

    // 根据类型和级别确定行为
    const behaviors = {
      buy: {
        super: ['主力建仓', '机构抄底', '大资金进场'],
        big: ['主力吸筹', '机构买入', '资金流入'],
        medium: ['散户跟风', '小额买入', '技术买入']
      },
      sell: {
        super: ['主力出货', '机构减仓', '大资金撤离'],
        big: ['主力洗盘', '机构调仓', '资金流出'],
        medium: ['散户止损', '小额卖出', '技术卖出']
      }
    };

    const behaviorList = behaviors[type][level];
    const behavior = behaviorList[Math.floor(Math.random() * behaviorList.length)];

    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

    return {
      id: `${Date.now()}-${Math.random()}`,
      time,
      type,
      price: Number(price.toFixed(2)),
      volume,
      amount: Number(amount.toFixed(2)),
      level,
      behavior
    };
  };

  /**
   * 计算大单统计数据
   */
  const calculateStats = (orderList: BigOrder[]): BigOrderStats => {
    const buyOrders = orderList.filter(order => order.type === 'buy');
    const sellOrders = orderList.filter(order => order.type === 'sell');
    
    const totalBuyAmount = buyOrders.reduce((sum, order) => sum + order.amount, 0);
    const totalSellAmount = sellOrders.reduce((sum, order) => sum + order.amount, 0);
    const netInflow = totalBuyAmount - totalSellAmount;
    
    const bigBuyCount = buyOrders.filter(order => order.level !== 'medium').length;
    const bigSellCount = sellOrders.filter(order => order.level !== 'medium').length;
    
    const avgBuySize = buyOrders.length > 0 ? totalBuyAmount / buyOrders.length : 0;
    const avgSellSize = sellOrders.length > 0 ? totalSellAmount / sellOrders.length : 0;

    return {
      totalBuyAmount,
      totalSellAmount,
      netInflow,
      bigBuyCount,
      bigSellCount,
      avgBuySize,
      avgSellSize
    };
  };

  /**
   * 启动/停止监控
   */
  const toggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
  };

  /**
   * 清空监控数据
   */
  const clearData = () => {
    setOrders([]);
    setStats({
      totalBuyAmount: 0,
      totalSellAmount: 0,
      netInflow: 0,
      bigBuyCount: 0,
      bigSellCount: 0,
      avgBuySize: 0,
      avgSellSize: 0
    });
  };

  /**
   * 监控数据更新的副作用
   */
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isMonitoring) {
      interval = setInterval(() => {
        const newOrder = generateBigOrder();
        setOrders(prev => {
          const updated = [newOrder, ...prev].slice(0, 20); // 只保留最新20条
          return updated;
        });
      }, 3000); // 每3秒生成一个大单
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isMonitoring]);

  /**
   * 更新统计数据的副作用
   */
  useEffect(() => {
    setStats(calculateStats(orders));
  }, [orders]);

  /**
   * 获取大单级别的样式
   */
  const getLevelStyle = (level: string): string => {
    switch (level) {
      case 'super':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'big':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  /**
   * 获取大单级别的中文名称
   */
  const getLevelName = (level: string): string => {
    switch (level) {
      case 'super':
        return '特大单';
      case 'big':
        return '大单';
      case 'medium':
        return '中单';
      default:
        return '未知';
    }
  };

  /**
   * 格式化金额显示
   */
  const formatAmount = (amount: number): string => {
    if (amount >= 100000000) {
      return `${(amount / 100000000).toFixed(2)}亿`;
    } else if (amount >= 10000) {
      return `${(amount / 10000).toFixed(2)}万`;
    }
    return amount.toLocaleString();
  };

  /**
   * 获取净流入颜色
   */
  const getNetInflowColor = (netInflow: number): string => {
    if (netInflow > 0) return 'text-red-600';
    if (netInflow < 0) return 'text-green-600';
    return 'text-gray-600';
  };

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Monitor className="w-5 h-5" />
            大单监控器
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={clearData}
            >
              清空数据
            </Button>
            <Button
              variant={isMonitoring ? "destructive" : "default"}
              size="sm"
              onClick={toggleMonitoring}
              className="flex items-center gap-1"
            >
              {isMonitoring ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  停止监控
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  开始监控
                </>
              )}
            </Button>
          </div>
        </div>
        <p className="text-sm text-gray-600">
          实时监控大单成交，分析主力资金动向
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 统计面板 */}
          <div className="lg:col-span-1 space-y-4">
            <h3 className="text-lg font-semibold">实时统计</h3>
            
            {/* 资金流向 */}
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-3">资金流向</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <TrendingUp className="w-4 h-4 text-red-600" />
                    买入金额
                  </span>
                  <span className="font-semibold text-red-600">
                    {formatAmount(stats.totalBuyAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <TrendingDown className="w-4 h-4 text-green-600" />
                    卖出金额
                  </span>
                  <span className="font-semibold text-green-600">
                    {formatAmount(stats.totalSellAmount)}
                  </span>
                </div>
                <div className="border-t pt-2 flex justify-between">
                  <span className="flex items-center gap-1">
                    <Activity className="w-4 h-4" />
                    净流入
                  </span>
                  <span className={`font-semibold ${getNetInflowColor(stats.netInflow)}`}>
                    {stats.netInflow > 0 ? '+' : ''}{formatAmount(stats.netInflow)}
                  </span>
                </div>
              </div>
            </div>

            {/* 大单统计 */}
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-3">大单统计</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>大单买入次数</span>
                  <Badge variant="outline" className="text-red-600">
                    {stats.bigBuyCount}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>大单卖出次数</span>
                  <Badge variant="outline" className="text-green-600">
                    {stats.bigSellCount}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span>平均买单金额</span>
                  <span className="text-sm">
                    {formatAmount(stats.avgBuySize)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>平均卖单金额</span>
                  <span className="text-sm">
                    {formatAmount(stats.avgSellSize)}
                  </span>
                </div>
              </div>
            </div>

            {/* 市场情绪 */}
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-3">市场情绪</h4>
              <div className="space-y-3">
                {stats.netInflow > 100000 && (
                  <div className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm">主力资金大量流入</span>
                  </div>
                )}
                {stats.netInflow < -100000 && (
                  <div className="flex items-center gap-2 text-green-600">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm">主力资金大量流出</span>
                  </div>
                )}
                {Math.abs(stats.netInflow) <= 100000 && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Activity className="w-4 h-4" />
                    <span className="text-sm">资金流向相对平衡</span>
                  </div>
                )}
                
                {/* 买卖力量对比 */}
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>买盘力量</span>
                    <span>卖盘力量</span>
                  </div>
                  <div className="relative">
                    <Progress 
                      value={stats.totalBuyAmount + stats.totalSellAmount > 0 ? 
                        (stats.totalBuyAmount / (stats.totalBuyAmount + stats.totalSellAmount)) * 100 : 50} 
                      className="h-3"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 大单列表 */}
          <div className="lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4">大单明细</h3>
            
            {orders.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Monitor className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>暂无大单数据</p>
                <p className="text-sm">点击"开始监控"开始实时监控大单</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {orders.map((order) => (
                  <div 
                    key={order.id}
                    className={`p-3 border rounded-lg ${
                      order.type === 'buy' ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className={getLevelStyle(order.level)}>
                          {getLevelName(order.level)}
                        </Badge>
                        <span className="text-sm text-gray-600">{order.time}</span>
                        {order.type === 'buy' ? (
                          <TrendingUp className="w-4 h-4 text-red-600" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">
                          {formatAmount(order.amount)}
                        </div>
                        <div className="text-xs text-gray-600">
                          {order.price.toFixed(2)}元 × {order.volume.toLocaleString()}手
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-gray-700">
                      <span className="font-medium">行为分析：</span>
                      {order.behavior}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 使用说明 */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-800 mb-2">使用说明</h4>
          <div className="text-xs text-blue-700 space-y-1">
            <p>• <strong>特大单</strong>：成交金额 ≥ 50万元，通常为机构大资金操作</p>
            <p>• <strong>大单</strong>：成交金额 20-50万元，可能为主力资金或大户操作</p>
            <p>• <strong>中单</strong>：成交金额 5-20万元，一般为中等资金操作</p>
            <p>• <strong>净流入</strong>：买入金额减去卖出金额，正值表示资金净流入</p>
            <p>• <strong>行为分析</strong>：根据大单特征推测可能的操作意图</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};