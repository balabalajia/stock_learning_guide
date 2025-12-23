/**
 * 盘口信息模拟器组件
 * 
 * 功能描述：
 * - 模拟真实的买卖五档显示
 * - 展示盘口信息的基本构成
 * - 提供交互式的盘口数据调整
 * - 帮助用户理解买卖五档的含义
 * 
 * 设计特点：
 * - 真实的盘口界面样式
 * - 支持实时数据更新
 * - 颜色区分买卖盘
 * - 响应式布局设计
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Play, Pause } from 'lucide-react';

/**
 * 盘口数据接口定义
 */
interface OrderBookLevel {
  price: number;
  volume: number;
}

interface OrderBookData {
  buy: OrderBookLevel[];  // 买盘五档
  sell: OrderBookLevel[]; // 卖盘五档
  lastPrice: number;      // 最新价
  change: number;         // 涨跌额
  changePercent: number;  // 涨跌幅
}

/**
 * 盘口信息模拟器组件
 * 
 * @returns {JSX.Element} 盘口模拟器组件
 */
export const OrderBookSimulator: React.FC = () => {
  const [orderBook, setOrderBook] = useState<OrderBookData>({
    buy: [
      { price: 10.80, volume: 2500 },
      { price: 10.79, volume: 1800 },
      { price: 10.78, volume: 1200 },
      { price: 10.77, volume: 900 },
      { price: 10.76, volume: 600 }
    ],
    sell: [
      { price: 10.81, volume: 3000 },
      { price: 10.82, volume: 2000 },
      { price: 10.83, volume: 1500 },
      { price: 10.84, volume: 800 },
      { price: 10.85, volume: 1200 }
    ],
    lastPrice: 10.80,
    change: 0.05,
    changePercent: 0.46
  });

  const [isSimulating, setIsSimulating] = useState(false);

  /**
   * 生成随机的盘口数据
   * 模拟真实市场的价格和数量波动
   */
  const generateRandomOrderBook = (): OrderBookData => {
    const basePrice = 10.80;
    const priceStep = 0.01;
    
    // 生成买盘数据（价格递减）
    const buy = Array.from({ length: 5 }, (_, i) => ({
      price: Number((basePrice - (i + 1) * priceStep).toFixed(2)),
      volume: Math.floor(Math.random() * 2000) + 500
    }));

    // 生成卖盘数据（价格递增）
    const sell = Array.from({ length: 5 }, (_, i) => ({
      price: Number((basePrice + (i + 1) * priceStep).toFixed(2)),
      volume: Math.floor(Math.random() * 2000) + 500
    }));

    const change = (Math.random() - 0.5) * 0.2;
    const changePercent = (change / basePrice) * 100;

    return {
      buy,
      sell,
      lastPrice: basePrice,
      change: Number(change.toFixed(2)),
      changePercent: Number(changePercent.toFixed(2))
    };
  };

  /**
   * 启动/停止模拟
   */
  const toggleSimulation = () => {
    setIsSimulating(!isSimulating);
  };

  /**
   * 手动刷新数据
   */
  const refreshData = () => {
    setOrderBook(generateRandomOrderBook());
  };

  /**
   * 自动更新数据的副作用
   */
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isSimulating) {
      interval = setInterval(() => {
        setOrderBook(generateRandomOrderBook());
      }, 2000); // 每2秒更新一次
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isSimulating]);

  /**
   * 格式化数量显示（添加千分位分隔符）
   */
  const formatVolume = (volume: number): string => {
    return volume.toLocaleString();
  };

  /**
   * 获取涨跌颜色样式
   */
  const getPriceColor = (change: number): string => {
    if (change > 0) return 'text-red-600';
    if (change < 0) return 'text-green-600';
    return 'text-gray-600';
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">盘口信息模拟器</CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={refreshData}
              className="flex items-center gap-1"
            >
              <RefreshCw className="w-4 h-4" />
              刷新
            </Button>
            <Button
              variant={isSimulating ? "destructive" : "default"}
              size="sm"
              onClick={toggleSimulation}
              className="flex items-center gap-1"
            >
              {isSimulating ? (
                <>
                  <Pause className="w-4 h-4" />
                  停止
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  模拟
                </>
              )}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* 股票基本信息 */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">模拟股票 (000001)</h3>
              <p className="text-sm text-gray-600">深证成指样本股</p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">
                {orderBook.lastPrice.toFixed(2)}
              </div>
              <div className={`text-sm ${getPriceColor(orderBook.change)}`}>
                {orderBook.change > 0 ? '+' : ''}{orderBook.change.toFixed(2)} 
                ({orderBook.changePercent > 0 ? '+' : ''}{orderBook.changePercent.toFixed(2)}%)
              </div>
            </div>
          </div>
        </div>

        {/* 盘口信息表格 */}
        <div className="border rounded-lg overflow-hidden">
          <div className="bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700">
            买卖五档
          </div>
          
          {/* 卖盘五档 */}
          <div className="bg-green-50">
            {orderBook.sell.slice().reverse().map((level, index) => (
              <div key={`sell-${index}`} className="flex justify-between items-center px-4 py-2 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    卖{5 - index}
                  </Badge>
                  <span className="text-green-600 font-mono">
                    {level.price.toFixed(2)}
                  </span>
                </div>
                <span className="text-sm text-gray-600 font-mono">
                  {formatVolume(level.volume)}手
                </span>
              </div>
            ))}
          </div>

          {/* 分隔线 */}
          <div className="bg-gray-200 px-4 py-1 text-center text-xs text-gray-600">
            ────────────────
          </div>

          {/* 买盘五档 */}
          <div className="bg-red-50">
            {orderBook.buy.map((level, index) => (
              <div key={`buy-${index}`} className="flex justify-between items-center px-4 py-2 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    买{index + 1}
                  </Badge>
                  <span className="text-red-600 font-mono">
                    {level.price.toFixed(2)}
                  </span>
                </div>
                <span className="text-sm text-gray-600 font-mono">
                  {formatVolume(level.volume)}手
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 盘口分析提示 */}
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-800 mb-2">盘口分析要点</h4>
          <div className="text-xs text-blue-700 space-y-1">
            <p>• <strong>买卖价差</strong>：买一价与卖一价的差值，反映流动性</p>
            <p>• <strong>数量分布</strong>：各档位数量分布反映市场深度</p>
            <p>• <strong>颜色含义</strong>：红色表示买盘，绿色表示卖盘</p>
            <p>• <strong>实时变化</strong>：盘口信息实时变化，需要动态观察</p>
          </div>
        </div>

        {/* 操作说明 */}
        <div className="mt-4 text-xs text-gray-500">
          <p>💡 <strong>使用提示</strong>：点击"模拟"按钮开始实时数据更新，观察盘口信息的变化特征</p>
        </div>
      </CardContent>
    </Card>
  );
};