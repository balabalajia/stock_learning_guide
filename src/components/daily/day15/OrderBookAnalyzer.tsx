import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Scale, TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * 委托盘档位数据接口
 */
interface OrderLevel {
  price: string;
  volume: string;
}

/**
 * 委比分析结果接口
 */
interface OrderBookResult {
  buyVolume: number;
  sellVolume: number;
  orderRatio: number;
  trend: 'bullish' | 'bearish' | 'neutral';
  strength: string;
  analysis: string;
}

/**
 * 委比分析器组件
 * 提供买卖盘力量对比分析功能
 * 帮助用户理解委比指标的计算方法和市场含义
 * 
 * @returns {JSX.Element} 委比分析器组件
 */
export const OrderBookAnalyzer: React.FC = () => {
  // 买盘数据状态
  const [buyOrders, setBuyOrders] = useState<OrderLevel[]>([
    { price: '', volume: '' },
    { price: '', volume: '' },
    { price: '', volume: '' },
    { price: '', volume: '' },
    { price: '', volume: '' }
  ]);

  // 卖盘数据状态
  const [sellOrders, setSellOrders] = useState<OrderLevel[]>([
    { price: '', volume: '' },
    { price: '', volume: '' },
    { price: '', volume: '' },
    { price: '', volume: '' },
    { price: '', volume: '' }
  ]);

  // 分析结果状态
  const [result, setResult] = useState<OrderBookResult | null>(null);

  // 错误信息状态
  const [errors, setErrors] = useState<string>('');

  /**
   * 验证委托盘数据的有效性
   * @param orders - 委托盘数据数组
   * @returns 是否有效
   */
  const validateOrders = useCallback((orders: OrderLevel[]): boolean => {
    return orders.some(order => 
      order.price.trim() !== '' && 
      order.volume.trim() !== '' && 
      !isNaN(Number(order.price)) && 
      !isNaN(Number(order.volume)) &&
      Number(order.price) > 0 &&
      Number(order.volume) > 0
    );
  }, []);

  /**
   * 计算委托盘总手数
   * @param orders - 委托盘数据数组
   * @returns 总手数
   */
  const calculateTotalVolume = useCallback((orders: OrderLevel[]): number => {
    return orders.reduce((total, order) => {
      const volume = Number(order.volume);
      return total + (isNaN(volume) || volume < 0 ? 0 : volume);
    }, 0);
  }, []);

  /**
   * 根据委比数值判断市场趋势
   * @param orderRatio - 委比数值
   * @returns 趋势类型
   */
  const getTrend = useCallback((orderRatio: number): 'bullish' | 'bearish' | 'neutral' => {
    if (orderRatio > 10) return 'bullish';
    if (orderRatio < -10) return 'bearish';
    return 'neutral';
  }, []);

  /**
   * 根据委比数值判断力量强度
   * @param orderRatio - 委比数值
   * @returns 力量强度描述
   */
  const getStrength = useCallback((orderRatio: number): string => {
    const absRatio = Math.abs(orderRatio);
    if (absRatio < 10) return '力量均衡';
    if (absRatio < 30) return '力量偏强';
    if (absRatio < 50) return '力量较强';
    return '力量很强';
  }, []);

  /**
   * 生成委比分析结果
   * @param orderRatio - 委比数值
   * @param buyVolume - 买盘总量
   * @param sellVolume - 卖盘总量
   * @returns 分析文本
   */
  const generateAnalysis = useCallback((orderRatio: number, buyVolume: number, sellVolume: number): string => {
    let analysis = '';

    if (orderRatio > 0) {
      analysis += `买盘力量强于卖盘，委比为${orderRatio.toFixed(1)}%。`;
      if (orderRatio > 50) {
        analysis += '买盘非常强势，股价有较强的上涨动力。';
      } else if (orderRatio > 20) {
        analysis += '买盘较为积极，股价有上涨倾向。';
      } else {
        analysis += '买盘略强，股价可能小幅上涨。';
      }
    } else if (orderRatio < 0) {
      analysis += `卖盘力量强于买盘，委比为${orderRatio.toFixed(1)}%。`;
      if (orderRatio < -50) {
        analysis += '卖盘非常强势，股价有较大的下跌压力。';
      } else if (orderRatio < -20) {
        analysis += '卖盘较为积极，股价有下跌倾向。';
      } else {
        analysis += '卖盘略强，股价可能小幅下跌。';
      }
    } else {
      analysis += '买卖力量基本平衡，股价可能横盘整理。';
    }

    analysis += ` 买盘总量${buyVolume}手，卖盘总量${sellVolume}手。`;

    // 添加注意事项
    analysis += ' 注意：委比只反映当前委托情况，大单可以随时撤单，需要结合其他指标综合判断。';

    return analysis;
  }, []);

  /**
   * 执行委比分析计算
   */
  const handleAnalyze = useCallback(() => {
    // 验证输入数据
    const hasBuyOrders = validateOrders(buyOrders);
    const hasSellOrders = validateOrders(sellOrders);

    if (!hasBuyOrders && !hasSellOrders) {
      setErrors('请至少输入一档买盘或卖盘数据');
      return;
    }

    setErrors('');

    // 计算买卖盘总量
    const buyVolume = calculateTotalVolume(buyOrders);
    const sellVolume = calculateTotalVolume(sellOrders);

    // 计算委比
    const totalVolume = buyVolume + sellVolume;
    const orderRatio = totalVolume > 0 ? ((buyVolume - sellVolume) / totalVolume) * 100 : 0;

    // 判断趋势和强度
    const trend = getTrend(orderRatio);
    const strength = getStrength(orderRatio);

    // 生成分析结果
    const analysis = generateAnalysis(orderRatio, buyVolume, sellVolume);

    // 设置计算结果
    setResult({
      buyVolume,
      sellVolume,
      orderRatio,
      trend,
      strength,
      analysis
    });
  }, [buyOrders, sellOrders, validateOrders, calculateTotalVolume, getTrend, getStrength, generateAnalysis]);

  /**
   * 处理买盘数据变化
   * @param index - 档位索引
   * @param field - 字段名
   * @param value - 输入值
   */
  const handleBuyOrderChange = useCallback((index: number, field: 'price' | 'volume', value: string) => {
    setBuyOrders(prev => prev.map((order, i) => 
      i === index ? { ...order, [field]: value } : order
    ));
  }, []);

  /**
   * 处理卖盘数据变化
   * @param index - 档位索引
   * @param field - 字段名
   * @param value - 输入值
   */
  const handleSellOrderChange = useCallback((index: number, field: 'price' | 'volume', value: string) => {
    setSellOrders(prev => prev.map((order, i) => 
      i === index ? { ...order, [field]: value } : order
    ));
  }, []);

  /**
   * 重置所有数据
   */
  const handleReset = useCallback(() => {
    setBuyOrders([
      { price: '', volume: '' },
      { price: '', volume: '' },
      { price: '', volume: '' },
      { price: '', volume: '' },
      { price: '', volume: '' }
    ]);
    setSellOrders([
      { price: '', volume: '' },
      { price: '', volume: '' },
      { price: '', volume: '' },
      { price: '', volume: '' },
      { price: '', volume: '' }
    ]);
    setResult(null);
    setErrors('');
  }, []);

  /**
   * 加载示例数据
   */
  const handleLoadExample = useCallback(() => {
    setBuyOrders([
      { price: '19.95', volume: '1000' },
      { price: '19.94', volume: '800' },
      { price: '19.93', volume: '600' },
      { price: '19.92', volume: '500' },
      { price: '19.91', volume: '400' }
    ]);
    setSellOrders([
      { price: '19.96', volume: '500' },
      { price: '19.97', volume: '600' },
      { price: '19.98', volume: '800' },
      { price: '19.99', volume: '1000' },
      { price: '20.00', volume: '1200' }
    ]);
    setErrors('');
  }, []);

  /**
   * 获取趋势图标
   * @param trend - 趋势类型
   * @returns 趋势图标组件
   */
  const getTrendIcon = (trend: 'bullish' | 'bearish' | 'neutral') => {
    switch (trend) {
      case 'bullish':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'bearish':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  /**
   * 获取趋势颜色
   * @param trend - 趋势类型
   * @returns 颜色类名
   */
  const getTrendColor = (trend: 'bullish' | 'bearish' | 'neutral') => {
    switch (trend) {
      case 'bullish':
        return 'text-green-600';
      case 'bearish':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scale className="h-5 w-5" />
          委比分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          分析买卖盘力量对比，判断短期价格走势倾向
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 委托盘输入区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 买盘 */}
          <div className="space-y-4">
            <h4 className="font-semibold text-green-600 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              买盘委托
            </h4>
            <div className="space-y-2">
              {buyOrders.map((order, index) => (
                <div key={index} className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder={`买${index + 1}价格`}
                    value={order.price}
                    onChange={(e) => handleBuyOrderChange(index, 'price', e.target.value)}
                    className="text-sm"
                  />
                  <Input
                    type="number"
                    placeholder={`买${index + 1}手数`}
                    value={order.volume}
                    onChange={(e) => handleBuyOrderChange(index, 'volume', e.target.value)}
                    className="text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 卖盘 */}
          <div className="space-y-4">
            <h4 className="font-semibold text-red-600 flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              卖盘委托
            </h4>
            <div className="space-y-2">
              {sellOrders.map((order, index) => (
                <div key={index} className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder={`卖${index + 1}价格`}
                    value={order.price}
                    onChange={(e) => handleSellOrderChange(index, 'price', e.target.value)}
                    className="text-sm"
                  />
                  <Input
                    type="number"
                    placeholder={`卖${index + 1}手数`}
                    value={order.volume}
                    onChange={(e) => handleSellOrderChange(index, 'volume', e.target.value)}
                    className="text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 错误信息 */}
        {errors && (
          <p className="text-sm text-red-500">{errors}</p>
        )}

        {/* 操作按钮 */}
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleAnalyze} className="flex items-center gap-2">
            <Scale className="h-4 w-4" />
            分析委比
          </Button>
          <Button variant="outline" onClick={handleLoadExample}>
            加载示例
          </Button>
          <Button variant="outline" onClick={handleReset}>
            重置
          </Button>
        </div>

        {/* 分析结果 */}
        {result && (
          <div className="space-y-4 p-4 bg-muted rounded-lg">
            <h4 className="font-semibold flex items-center gap-2">
              <Scale className="h-4 w-4" />
              分析结果
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>委比</Label>
                <div className="flex items-center gap-2">
                  <span className={`text-2xl font-bold ${getTrendColor(result.trend)}`}>
                    {result.orderRatio.toFixed(1)}%
                  </span>
                  {getTrendIcon(result.trend)}
                </div>
              </div>

              <div className="space-y-2">
                <Label>买卖力量对比</Label>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">买盘: {result.buyVolume}手</span>
                    <span className="text-red-600">卖盘: {result.sellVolume}手</span>
                  </div>
                  <Progress 
                    value={result.buyVolume / (result.buyVolume + result.sellVolume) * 100} 
                    className="h-2"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>力量强度</Label>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{result.strength}</Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>分析结论</Label>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {result.analysis}
              </p>
            </div>

            {/* 计算公式说明 */}
            <div className="space-y-2 text-xs text-muted-foreground">
              <Label>计算公式</Label>
              <div className="space-y-1">
                <p>• 委比 = (委买手数 - 委卖手数) ÷ (委买手数 + 委卖手数) × 100%</p>
                <p>• 委买手数 = 买一到买五的委托总手数</p>
                <p>• 委卖手数 = 卖一到卖五的委托总手数</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};