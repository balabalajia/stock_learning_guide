/**
 * RSI计算器组件
 * 
 * 功能说明：
 * - 提供RSI指标的计算功能，帮助用户理解RSI的计算原理
 * - 支持自定义周期参数和价格数据输入
 * - 实时显示计算过程和结果
 * - 提供可视化的RSI曲线图表
 * 
 * 教学目标：
 * - 深入理解RSI的计算公式和步骤
 * - 掌握RSI参数对指标敏感度的影响
 * - 学会分析RSI值的意义和应用
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, TrendingUp, TrendingDown, BarChart3, RefreshCw } from 'lucide-react';

/**
 * 价格数据接口定义
 */
interface PriceData {
  day: number;
  price: number;
  change: number;
  upMove: number;
  downMove: number;
}

/**
 * RSI计算结果接口定义
 */
interface RSIResult {
  day: number;
  price: number;
  avgGain: number;
  avgLoss: number;
  rs: number;
  rsi: number;
}

/**
 * RSI计算器主组件
 */
export const RSICalculator: React.FC = () => {
  // 组件状态管理
  const [period, setPeriod] = useState<number>(14); // RSI计算周期
  const [priceInput, setPriceInput] = useState<string>(''); // 价格输入
  const [priceData, setPriceData] = useState<PriceData[]>([]); // 价格数据数组
  const [showCalculation, setShowCalculation] = useState<boolean>(false); // 是否显示计算过程

  /**
   * 默认示例数据
   * 提供一组典型的股价数据用于演示
   */
  const defaultPrices = [
    20.00, 20.50, 20.20, 21.00, 20.80, 21.50, 21.20, 22.00, 21.80, 22.50,
    22.20, 23.00, 22.80, 23.50, 23.20, 24.00, 23.80, 24.50, 24.20, 25.00
  ];

  /**
   * 计算价格变动数据
   * 根据输入的价格序列计算每日的涨跌幅度
   */
  const calculatePriceChanges = (prices: number[]): PriceData[] => {
    const data: PriceData[] = [];
    
    for (let i = 0; i < prices.length; i++) {
      const price = prices[i];
      const prevPrice = i > 0 ? prices[i - 1] : price;
      const change = price - prevPrice;
      const upMove = change > 0 ? change : 0;
      const downMove = change < 0 ? Math.abs(change) : 0;
      
      data.push({
        day: i + 1,
        price,
        change,
        upMove,
        downMove
      });
    }
    
    return data;
  };

  /**
   * 计算RSI指标值
   * 使用威尔德平滑移动平均法计算RSI
   */
  const calculateRSI = (data: PriceData[], period: number): RSIResult[] => {
    const results: RSIResult[] = [];
    
    for (let i = 0; i < data.length; i++) {
      if (i < period - 1) {
        // 数据不足，无法计算RSI
        results.push({
          day: data[i].day,
          price: data[i].price,
          avgGain: 0,
          avgLoss: 0,
          rs: 0,
          rsi: 50 // 默认中性值
        });
        continue;
      }
      
      let avgGain: number;
      let avgLoss: number;
      
      if (i === period - 1) {
        // 第一次计算，使用简单平均
        const gains = data.slice(1, i + 1).map(d => d.upMove);
        const losses = data.slice(1, i + 1).map(d => d.downMove);
        
        avgGain = gains.reduce((sum, gain) => sum + gain, 0) / period;
        avgLoss = losses.reduce((sum, loss) => sum + loss, 0) / period;
      } else {
        // 后续计算，使用威尔德平滑移动平均
        const prevResult = results[i - 1];
        avgGain = (prevResult.avgGain * (period - 1) + data[i].upMove) / period;
        avgLoss = (prevResult.avgLoss * (period - 1) + data[i].downMove) / period;
      }
      
      // 计算RS和RSI
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      const rsi = 100 - (100 / (1 + rs));
      
      results.push({
        day: data[i].day,
        price: data[i].price,
        avgGain,
        avgLoss,
        rs,
        rsi
      });
    }
    
    return results;
  };

  /**
   * 使用默认数据初始化
   */
  const loadDefaultData = () => {
    const data = calculatePriceChanges(defaultPrices);
    setPriceData(data);
    setPriceInput(defaultPrices.join(', '));
    setShowCalculation(true);
  };

  /**
   * 解析用户输入的价格数据
   */
  const parsePriceInput = () => {
    try {
      const prices = priceInput
        .split(',')
        .map(p => parseFloat(p.trim()))
        .filter(p => !isNaN(p));
      
      if (prices.length < 2) {
        alert('请输入至少2个价格数据，用逗号分隔');
        return;
      }
      
      const data = calculatePriceChanges(prices);
      setPriceData(data);
      setShowCalculation(true);
    } catch (error) {
      alert('价格数据格式错误，请检查输入');
    }
  };

  /**
   * 计算RSI结果
   */
  const rsiResults = useMemo(() => {
    if (priceData.length === 0) return [];
    return calculateRSI(priceData, period);
  }, [priceData, period]);

  /**
   * 获取最新的RSI值和状态
   */
  const latestRSI = rsiResults.length > 0 ? rsiResults[rsiResults.length - 1] : null;

  /**
   * 判断RSI状态
   */
  const getRSIStatus = (rsi: number) => {
    if (rsi >= 80) return { status: '强超买', color: 'destructive' as const };
    if (rsi >= 70) return { status: '超买', color: 'destructive' as const };
    if (rsi >= 50) return { status: '强势', color: 'default' as const };
    if (rsi >= 30) return { status: '弱势', color: 'secondary' as const };
    if (rsi >= 20) return { status: '超卖', color: 'secondary' as const };
    return { status: '强超卖', color: 'secondary' as const };
  };

  /**
   * 重置计算器
   */
  const resetCalculator = () => {
    setPriceInput('');
    setPriceData([]);
    setShowCalculation(false);
    setPeriod(14);
  };

  // 组件初始化时加载默认数据
  useEffect(() => {
    loadDefaultData();
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          RSI计算器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          学习RSI指标的计算原理，理解相对强弱指标的含义
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 参数设置区域 */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="period">RSI周期</Label>
              <Input
                id="period"
                type="number"
                min="2"
                max="50"
                value={period}
                onChange={(e) => setPeriod(parseInt(e.target.value) || 14)}
                placeholder="默认14天"
              />
              <p className="text-xs text-muted-foreground">
                常用周期：6日(短线)、14日(标准)、21日(长线)
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="prices">价格数据</Label>
              <Input
                id="prices"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                placeholder="输入价格序列，用逗号分隔"
              />
              <p className="text-xs text-muted-foreground">
                例如：20.00, 20.50, 20.20, 21.00
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={parsePriceInput} className="flex-1">
              <BarChart3 className="h-4 w-4 mr-2" />
              计算RSI
            </Button>
            <Button onClick={loadDefaultData} variant="outline">
              使用示例数据
            </Button>
            <Button onClick={resetCalculator} variant="outline" size="icon">
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* RSI结果显示 */}
        {latestRSI && (
          <div className="space-y-4">
            <Separator />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-primary">
                  {latestRSI.rsi.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">当前RSI值</div>
                <Badge 
                  variant={getRSIStatus(latestRSI.rsi).color}
                  className="mt-2"
                >
                  {getRSIStatus(latestRSI.rsi).status}
                </Badge>
              </div>
              
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-lg font-semibold text-green-600">
                  {latestRSI.avgGain.toFixed(4)}
                </div>
                <div className="text-sm text-muted-foreground">平均涨幅</div>
                <div className="flex items-center justify-center mt-1">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </div>
              </div>
              
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-lg font-semibold text-red-600">
                  {latestRSI.avgLoss.toFixed(4)}
                </div>
                <div className="text-sm text-muted-foreground">平均跌幅</div>
                <div className="flex items-center justify-center mt-1">
                  <TrendingDown className="h-4 w-4 text-red-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 计算过程详情 */}
        {showCalculation && rsiResults.length > 0 && (
          <div className="space-y-4">
            <Separator />
            
            <div>
              <h4 className="font-semibold mb-3">计算过程详情</h4>
              <div className="max-h-64 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">日期</th>
                      <th className="text-left p-2">价格</th>
                      <th className="text-left p-2">涨幅</th>
                      <th className="text-left p-2">跌幅</th>
                      <th className="text-left p-2">RSI</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rsiResults.slice(-10).map((result, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2">第{result.day}天</td>
                        <td className="p-2">{result.price.toFixed(2)}</td>
                        <td className="p-2 text-green-600">
                          {result.avgGain.toFixed(4)}
                        </td>
                        <td className="p-2 text-red-600">
                          {result.avgLoss.toFixed(4)}
                        </td>
                        <td className="p-2 font-semibold">
                          {result.rsi.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 计算公式说明 */}
        <div className="space-y-3 p-4 bg-muted rounded-lg">
          <h4 className="font-semibold">RSI计算公式</h4>
          <div className="space-y-2 text-sm">
            <div>
              <strong>1. 计算平均涨跌幅：</strong>
              <br />
              平均涨幅 = N日内上涨幅度的平均值
              <br />
              平均跌幅 = N日内下跌幅度的平均值
            </div>
            <div>
              <strong>2. 计算相对强度：</strong>
              <br />
              RS = 平均涨幅 ÷ 平均跌幅
            </div>
            <div>
              <strong>3. 计算RSI：</strong>
              <br />
              RSI = 100 - (100 ÷ (1 + RS))
            </div>
          </div>
        </div>

        {/* 使用提示 */}
        <div className="space-y-2 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-900">使用提示</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• RSI值在0-100之间，50为中轴线</li>
            <li>• RSI &gt; 70通常表示超买，RSI &lt; 30通常表示超卖</li>
            <li>• 周期越短，RSI越敏感；周期越长，RSI越平滑</li>
            <li>• 建议结合趋势和其他指标综合分析</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};