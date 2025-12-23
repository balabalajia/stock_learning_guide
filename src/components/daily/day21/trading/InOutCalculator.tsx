/**
 * 内外盘计算器组件
 * 
 * 功能描述：
 * - 计算内外盘比例和资金流向
 * - 提供交互式的数据输入界面
 * - 实时显示计算结果和分析
 * - 帮助用户理解内外盘的含义
 * 
 * 设计特点：
 * - 直观的输入界面
 * - 实时计算和结果展示
 * - 可视化的比例图表
 * - 详细的分析说明
 */

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingUp, TrendingDown, Minus } from 'lucide-react';

/**
 * 内外盘数据接口定义
 */
interface InOutData {
  outerVolume: number;    // 外盘成交量
  innerVolume: number;    // 内盘成交量
  averagePrice: number;   // 平均成交价
}

/**
 * 计算结果接口定义
 */
interface CalculationResult {
  totalVolume: number;      // 总成交量
  outerRatio: number;       // 外盘比例
  innerRatio: number;       // 内盘比例
  inOutRatio: number;       // 内外盘比
  outerAmount: number;      // 外盘成交金额
  innerAmount: number;      // 内盘成交金额
  netInflow: number;        // 净流入金额
  marketSentiment: string;  // 市场情绪
  suggestion: string;       // 操作建议
}

/**
 * 内外盘计算器组件
 * 
 * @returns {JSX.Element} 内外盘计算器组件
 */
export const InOutCalculator: React.FC = () => {
  const [data, setData] = useState<InOutData>({
    outerVolume: 15000,
    innerVolume: 8000,
    averagePrice: 10.50
  });

  /**
   * 计算内外盘相关指标
   * 使用useMemo优化性能，只在输入数据变化时重新计算
   */
  const result = useMemo((): CalculationResult => {
    const { outerVolume, innerVolume, averagePrice } = data;
    
    // 基础计算
    const totalVolume = outerVolume + innerVolume;
    const outerRatio = totalVolume > 0 ? (outerVolume / totalVolume) * 100 : 0;
    const innerRatio = totalVolume > 0 ? (innerVolume / totalVolume) * 100 : 0;
    const inOutRatio = innerVolume > 0 ? outerVolume / innerVolume : 0;
    
    // 金额计算（手转换为股，1手=100股）
    const outerAmount = outerVolume * 100 * averagePrice;
    const innerAmount = innerVolume * 100 * averagePrice;
    const netInflow = outerAmount - innerAmount;
    
    // 市场情绪判断
    let marketSentiment = '';
    let suggestion = '';
    
    if (outerRatio > 65) {
      marketSentiment = '强烈看涨';
      suggestion = '买盘积极，可考虑适量买入';
    } else if (outerRatio > 55) {
      marketSentiment = '偏向看涨';
      suggestion = '买盘较为积极，谨慎看涨';
    } else if (outerRatio > 45) {
      marketSentiment = '多空平衡';
      suggestion = '多空力量均衡，观望为主';
    } else if (outerRatio > 35) {
      marketSentiment = '偏向看跌';
      suggestion = '卖盘较为积极，谨慎看跌';
    } else {
      marketSentiment = '强烈看跌';
      suggestion = '卖盘积极，可考虑适量减仓';
    }
    
    return {
      totalVolume,
      outerRatio: Number(outerRatio.toFixed(2)),
      innerRatio: Number(innerRatio.toFixed(2)),
      inOutRatio: Number(inOutRatio.toFixed(2)),
      outerAmount: Number(outerAmount.toFixed(2)),
      innerAmount: Number(innerAmount.toFixed(2)),
      netInflow: Number(netInflow.toFixed(2)),
      marketSentiment,
      suggestion
    };
  }, [data]);

  /**
   * 处理输入数据变化
   */
  const handleInputChange = (field: keyof InOutData, value: string) => {
    const numValue = parseFloat(value) || 0;
    setData(prev => ({
      ...prev,
      [field]: numValue
    }));
  };

  /**
   * 重置为示例数据
   */
  const resetToExample = () => {
    setData({
      outerVolume: 15000,
      innerVolume: 8000,
      averagePrice: 10.50
    });
  };

  /**
   * 获取情绪颜色样式
   */
  const getSentimentColor = (sentiment: string): string => {
    if (sentiment.includes('看涨')) return 'text-red-600 bg-red-50';
    if (sentiment.includes('看跌')) return 'text-green-600 bg-green-50';
    return 'text-gray-600 bg-gray-50';
  };

  /**
   * 获取净流入颜色样式
   */
  const getInflowColor = (netInflow: number): string => {
    if (netInflow > 0) return 'text-red-600';
    if (netInflow < 0) return 'text-green-600';
    return 'text-gray-600';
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

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          内外盘计算器
        </CardTitle>
        <p className="text-sm text-gray-600">
          输入成交数据，计算内外盘比例和资金流向分析
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 输入区域 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">数据输入</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="outerVolume">外盘成交量（手）</Label>
                <Input
                  id="outerVolume"
                  type="number"
                  value={data.outerVolume}
                  onChange={(e) => handleInputChange('outerVolume', e.target.value)}
                  placeholder="请输入外盘成交量"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  以卖一价格成交的数量（主动买盘）
                </p>
              </div>

              <div>
                <Label htmlFor="innerVolume">内盘成交量（手）</Label>
                <Input
                  id="innerVolume"
                  type="number"
                  value={data.innerVolume}
                  onChange={(e) => handleInputChange('innerVolume', e.target.value)}
                  placeholder="请输入内盘成交量"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  以买一价格成交的数量（主动卖盘）
                </p>
              </div>

              <div>
                <Label htmlFor="averagePrice">平均成交价（元）</Label>
                <Input
                  id="averagePrice"
                  type="number"
                  step="0.01"
                  value={data.averagePrice}
                  onChange={(e) => handleInputChange('averagePrice', e.target.value)}
                  placeholder="请输入平均成交价"
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  用于计算成交金额
                </p>
              </div>

              <Button 
                variant="outline" 
                onClick={resetToExample}
                className="w-full"
              >
                重置为示例数据
              </Button>
            </div>
          </div>

          {/* 计算结果区域 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">计算结果</h3>
            
            {/* 基础数据 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600">总成交量</div>
                <div className="text-lg font-semibold">
                  {result.totalVolume.toLocaleString()}手
                </div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-600">内外盘比</div>
                <div className="text-lg font-semibold">
                  {result.inOutRatio}
                </div>
              </div>
            </div>

            {/* 比例分析 */}
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-3">比例分析</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-red-600" />
                    外盘比例
                  </span>
                  <span className="font-semibold text-red-600">
                    {result.outerRatio}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${result.outerRatio}%` }}
                  ></div>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-green-600" />
                    内盘比例
                  </span>
                  <span className="font-semibold text-green-600">
                    {result.innerRatio}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${result.innerRatio}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* 资金流向 */}
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-3">资金流向</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>外盘金额：</span>
                  <span className="font-semibold text-red-600">
                    {formatAmount(result.outerAmount)}元
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>内盘金额：</span>
                  <span className="font-semibold text-green-600">
                    {formatAmount(result.innerAmount)}元
                  </span>
                </div>
                <div className="border-t pt-2 flex justify-between">
                  <span>净流入：</span>
                  <span className={`font-semibold ${getInflowColor(result.netInflow)}`}>
                    {result.netInflow > 0 ? '+' : ''}{formatAmount(result.netInflow)}元
                  </span>
                </div>
              </div>
            </div>

            {/* 市场情绪 */}
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-3">市场分析</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span>市场情绪：</span>
                  <Badge className={getSentimentColor(result.marketSentiment)}>
                    {result.marketSentiment}
                  </Badge>
                </div>
                <div className="text-sm text-gray-600">
                  <strong>操作建议：</strong>{result.suggestion}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 分析说明 */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-semibold text-blue-800 mb-2">分析说明</h4>
          <div className="text-xs text-blue-700 space-y-1">
            <p>• <strong>外盘</strong>：以卖一价格成交，表示主动买入，通常用红色表示</p>
            <p>• <strong>内盘</strong>：以买一价格成交，表示主动卖出，通常用绿色表示</p>
            <p>• <strong>外盘比例 {'>'} 60%</strong>：买盘积极，多方占优势</p>
            <p>• <strong>内盘比例 {'>'} 60%</strong>：卖盘积极，空方占优势</p>
            <p>• <strong>净流入 {'>'} 0</strong>：资金净流入，看涨信号</p>
            <p>• <strong>净流入 {'<'} 0</strong>：资金净流出，看跌信号</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};