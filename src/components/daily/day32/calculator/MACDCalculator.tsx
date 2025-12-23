/**
 * MACDCalculator - MACD计算器组件
 * 
 * 功能说明：
 * - 提供MACD指标的完整计算功能
 * - 支持自定义参数设置
 * - 实时计算DIF、DEA、MACD柱状图值
 */

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Calculator, BarChart3 } from 'lucide-react';

/**
 * 价格数据接口
 */
interface PriceData {
  date: string;
  price: number;
}

/**
 * MACD数据接口
 */
interface MACDData {
  date: string;
  price: number;
  ema12: number;
  ema26: number;
  dif: number;
  dea: number;
  macd: number;
}

/**
 * 组件属性
 */
interface MACDCalculatorProps {
  className?: string;
}

/**
 * 示例数据
 */
const SAMPLE_DATA: PriceData[] = [
  { date: '2025-01-01', price: 10.00 },
  { date: '2025-01-02', price: 10.20 },
  { date: '2025-01-03', price: 10.50 },
  { date: '2025-01-04', price: 10.30 },
  { date: '2025-01-05', price: 10.60 },
  { date: '2025-01-08', price: 10.80 },
  { date: '2025-01-09', price: 10.70 },
  { date: '2025-01-10', price: 10.90 },
  { date: '2025-01-11', price: 11.10 },
  { date: '2025-01-12', price: 11.00 },
  { date: '2025-01-15', price: 11.20 },
  { date: '2025-01-16', price: 11.40 },
  { date: '2025-01-17', price: 11.30 },
  { date: '2025-01-18', price: 11.50 },
  { date: '2025-01-19', price: 11.60 },
  { date: '2025-01-22', price: 11.45 },
  { date: '2025-01-23', price: 11.65 },
  { date: '2025-01-24', price: 11.80 },
  { date: '2025-01-25', price: 11.70 },
  { date: '2025-01-26', price: 11.85 },
  { date: '2025-01-29', price: 12.00 },
  { date: '2025-01-30', price: 11.95 },
  { date: '2025-01-31', price: 12.10 },
  { date: '2025-02-01', price: 12.20 },
  { date: '2025-02-02', price: 12.15 },
  { date: '2025-02-05', price: 12.30 },
  { date: '2025-02-06', price: 12.25 },
  { date: '2025-02-07', price: 12.40 },
  { date: '2025-02-08', price: 12.35 },
  { date: '2025-02-09', price: 12.50 }
];

/**
 * MACD计算器组件
 */
const MACDCalculator: React.FC<MACDCalculatorProps> = ({ className = '' }) => {
  const [priceInput, setPriceInput] = useState<string>('');
  const [priceData, setPriceData] = useState<PriceData[]>(SAMPLE_DATA);
  const [fastPeriod, setFastPeriod] = useState<number>(12);
  const [slowPeriod, setSlowPeriod] = useState<number>(26);
  const [signalPeriod, setSignalPeriod] = useState<number>(9);

  /**
   * 计算 EMA（指数移动平均）
   *
   * 说明：
   * - 使用首个价格作为 EMA 的初始值（常见做法，避免需要额外的前置数据）
   * - multiplier = 2 / (period + 1)
   * - EMA[i] = prices[i] * multiplier + EMA[i - 1] * (1 - multiplier)
   *
   * @param prices 原始价格序列
   * @param period EMA 周期（>0）
   * @returns 与输入长度相同的 EMA 序列
   */
  const calculateEMA = (prices: number[], period: number): number[] => {
    if (prices.length === 0) return [];
    
    const ema: number[] = [];
    const multiplier = 2 / (period + 1);
    
    ema[0] = prices[0];
    
    for (let i = 1; i < prices.length; i++) {
      ema[i] = (prices[i] * multiplier) + (ema[i - 1] * (1 - multiplier));
    }
    
    return ema;
  };

  /**
   * 计算MACD数据
   */
  /**
   * 计算 MACD 数据（EMAfast、EMAslow、DIF、DEA、MACD）
   *
   * 说明：
   * - 当数据点不足最大周期时返回空数组
   * - DIF = EMAfast - EMAslow
   * - DEA = DIF 的 EMA(signalPeriod)
   * - MACD = (DIF - DEA) * 2，并以 4 位小数四舍五入，保持 number 类型
   */
  const macdData = useMemo((): MACDData[] => {
    if (priceData.length < Math.max(fastPeriod, slowPeriod)) {
      return [];
    }

    const prices = priceData.map(item => item.price);
    const ema12 = calculateEMA(prices, fastPeriod);
    const ema26 = calculateEMA(prices, slowPeriod);
    const difValues = ema12.map((fast, index) => fast - ema26[index]);
    const deaValues = calculateEMA(difValues, signalPeriod);
    
    return priceData.map((item, index) => ({
      date: item.date,
      price: item.price,
      ema12: Number(ema12[index]?.toFixed(4) || 0),
      ema26: Number(ema26[index]?.toFixed(4) || 0),
      dif: Number(difValues[index]?.toFixed(4) || 0),
      dea: Number(deaValues[index]?.toFixed(4) || 0),
      // 修复：toFixed 返回 string，这里需转换回 number
      macd: parseFloat((((difValues[index] || 0) - (deaValues[index] || 0)) * 2).toFixed(4))
    }));
  }, [priceData, fastPeriod, slowPeriod, signalPeriod]);

  /**
   * 添加价格
   */
  const handleAddPrice = () => {
    const price = parseFloat(priceInput);
    if (isNaN(price) || price <= 0) {
      alert('请输入有效的价格');
      return;
    }

    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];
    
    setPriceData(prev => [...prev, { date: dateStr, price }]);
    setPriceInput('');
  };

  /**
   * 重置数据
   */
  const handleReset = () => {
    setPriceData(SAMPLE_DATA);
    setFastPeriod(12);
    setSlowPeriod(26);
    setSignalPeriod(9);
  };

  const latestMACD = macdData[macdData.length - 1];

  return (
    <div className={`space-y-6 ${className}`}>
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-blue-600" />
            MACD指标计算器
          </CardTitle>
          <p className="text-muted-foreground">
            深入理解MACD指标的计算原理，实时计算DIF、DEA和MACD柱状图
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 数据输入 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">价格数据输入</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="输入股价（如：12.50）"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    step="0.01"
                    min="0"
                  />
                  <Button onClick={handleAddPrice}>添加</Button>
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline" onClick={handleReset}>
                    使用示例数据
                  </Button>
                  <Button variant="outline" onClick={() => setPriceData([])}>
                    清空数据
                  </Button>
                </div>

                <div className="text-sm text-muted-foreground">
                  当前数据点数：{priceData.length}
                  <br />
                  最少需要 {Math.max(fastPeriod, slowPeriod)} 个数据点
                </div>
              </CardContent>
            </Card>

            {/* 结果显示 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">最新MACD值</CardTitle>
              </CardHeader>
              <CardContent>
                {latestMACD ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <Label>当前价格</Label>
                        <div className="font-mono text-lg">
                          ¥{latestMACD.price.toFixed(2)}
                        </div>
                      </div>
                      <div>
                        <Label>日期</Label>
                        <div className="text-muted-foreground">
                          {latestMACD.date}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <Label>DIF</Label>
                        <div className={`font-mono ${latestMACD.dif >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {latestMACD.dif}
                        </div>
                      </div>
                      <div>
                        <Label>DEA</Label>
                        <div className={`font-mono ${latestMACD.dea >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {latestMACD.dea}
                        </div>
                      </div>
                      <div>
                        <Label>MACD</Label>
                        <div className={`font-mono ${Number(latestMACD.macd) >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {latestMACD.macd}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-muted rounded-lg">
                      <div className="text-sm">
                        <strong>当前状态：</strong>
                        {latestMACD.dif > latestMACD.dea ? (
                          <Badge className="ml-2 bg-red-100 text-red-800">
                            DIF &gt; DEA (多头排列)
                          </Badge>
                        ) : (
                          <Badge className="ml-2 bg-green-100 text-green-800">
                            DIF &lt; DEA (空头排列)
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>数据不足，无法计算MACD</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 参数设置 */}
          <Card>
            <CardHeader>
              <CardTitle>MACD参数配置</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label>快线周期 (EMA)</Label>
                  <Input
                    type="number"
                    value={fastPeriod}
                    onChange={(e) => setFastPeriod(parseInt(e.target.value))}
                    min="1"
                    max="50"
                  />
                </div>
                <div className="space-y-2">
                  <Label>慢线周期 (EMA)</Label>
                  <Input
                    type="number"
                    value={slowPeriod}
                    onChange={(e) => setSlowPeriod(parseInt(e.target.value))}
                    min="1"
                    max="100"
                  />
                </div>
                <div className="space-y-2">
                  <Label>信号线周期 (DEA)</Label>
                  <Input
                    type="number"
                    value={signalPeriod}
                    onChange={(e) => setSignalPeriod(parseInt(e.target.value))}
                    min="1"
                    max="30"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 计算公式 */}
          <Card>
            <CardHeader>
              <CardTitle>MACD计算公式</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2">1. EMA计算公式</h4>
                <div className="font-mono text-sm text-blue-800">
                  EMA今日 = (今日收盘价 × 2/(N+1)) + (昨日EMA × (N-1)/(N+1))
                </div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <h4 className="font-semibold text-green-900 mb-2">2. DIF线计算</h4>
                <div className="font-mono text-sm text-green-800">
                  DIF = EMA{fastPeriod} - EMA{slowPeriod}
                </div>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg">
                <h4 className="font-semibold text-yellow-900 mb-2">3. DEA线计算</h4>
                <div className="font-mono text-sm text-yellow-800">
                  DEA = DIF的{signalPeriod}日EMA
                </div>
              </div>
              <div className="p-4 bg-red-50 rounded-lg">
                <h4 className="font-semibold text-red-900 mb-2">4. MACD柱状图</h4>
                <div className="font-mono text-sm text-red-800">
                  MACD = (DIF - DEA) × 2
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 计算结果 */}
          {macdData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>详细计算结果</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">日期</th>
                        <th className="text-right p-2">价格</th>
                        <th className="text-right p-2">EMA{fastPeriod}</th>
                        <th className="text-right p-2">EMA{slowPeriod}</th>
                        <th className="text-right p-2">DIF</th>
                        <th className="text-right p-2">DEA</th>
                        <th className="text-right p-2">MACD</th>
                      </tr>
                    </thead>
                    <tbody>
                      {macdData.slice(-10).map((item, index) => (
                        <tr key={index} className="border-b hover:bg-muted/50">
                          <td className="p-2">{item.date}</td>
                          <td className="p-2 text-right font-mono">{item.price.toFixed(2)}</td>
                          <td className="p-2 text-right font-mono text-blue-600">{item.ema12}</td>
                          <td className="p-2 text-right font-mono text-green-600">{item.ema26}</td>
                          <td className={`p-2 text-right font-mono ${item.dif >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {item.dif}
                          </td>
                          <td className={`p-2 text-right font-mono ${item.dea >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {item.dea}
                          </td>
                          <td className={`p-2 text-right font-mono ${Number(item.macd) >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {item.macd}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MACDCalculator;