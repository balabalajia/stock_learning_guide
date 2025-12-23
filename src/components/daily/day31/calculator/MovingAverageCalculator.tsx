/**
 * MovingAverageCalculator - 均线计算器组件
 * 
 * 功能说明：
 * - 提供不同周期均线的计算功能
 * - 支持输入股价数据，计算5日、10日、20日、60日等均线
 * - 展示均线计算公式和结果
 * - 提供均线数据的可视化展示
 * 
 * 教育价值：
 * - 帮助用户理解均线的计算原理
 * - 直观展示不同周期均线的差异
 * - 培养对均线数据的敏感度
 */

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calculator, TrendingUp, BarChart3, Info } from 'lucide-react';

/**
 * 均线计算结果接口
 */
interface MAResult {
  period: number;
  value: number;
  label: string;
  color: string;
}

/**
 * 股价数据接口
 */
interface PriceData {
  date: string;
  price: number;
}

/**
 * MovingAverageCalculator 组件属性
 */
interface MovingAverageCalculatorProps {
  className?: string;
}

/**
 * 均线计算器主组件
 */
const MovingAverageCalculator: React.FC<MovingAverageCalculatorProps> = ({ 
  className = '' 
}) => {
  // 股价数据状态
  const [priceInput, setPriceInput] = useState<string>('');
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  
  // 选中的均线周期
  const [selectedPeriods, setSelectedPeriods] = useState<number[]>([5, 10, 20, 60]);
  
  // 可选的均线周期配置
  const availablePeriods = [
    { period: 5, label: '5日线(周线)', color: 'bg-blue-500' },
    { period: 10, label: '10日线(半月线)', color: 'bg-green-500' },
    { period: 20, label: '20日线(月线)', color: 'bg-yellow-500' },
    { period: 30, label: '30日线', color: 'bg-orange-500' },
    { period: 60, label: '60日线(季线)', color: 'bg-red-500' },
    { period: 120, label: '120日线(半年线)', color: 'bg-purple-500' },
    { period: 250, label: '250日线(年线)', color: 'bg-gray-500' }
  ];

  /**
   * 计算移动平均线
   * @param prices 价格数组
   * @param period 计算周期
   * @returns 均线值，如果数据不足返回null
   */
  const calculateMA = (prices: number[], period: number): number | null => {
    if (prices.length < period) return null;
    
    const recentPrices = prices.slice(-period);
    const sum = recentPrices.reduce((acc, price) => acc + price, 0);
    return Number((sum / period).toFixed(2));
  };

  /**
   * 计算所有选中周期的均线
   */
  const maResults = useMemo((): MAResult[] => {
    if (priceData.length === 0) return [];
    
    const prices = priceData.map(item => item.price);
    
    return selectedPeriods.map(period => {
      const periodConfig = availablePeriods.find(p => p.period === period);
      const value = calculateMA(prices, period);
      
      return {
        period,
        value: value || 0,
        label: periodConfig?.label || `${period}日线`,
        color: periodConfig?.color || 'bg-gray-400'
      };
    }).filter(result => result.value > 0);
  }, [priceData, selectedPeriods]);

  /**
   * 处理价格数据输入
   * 支持逗号分隔的价格序列
   */
  const handlePriceInput = () => {
    try {
      const prices = priceInput
        .split(',')
        .map(p => p.trim())
        .filter(p => p !== '')
        .map(p => parseFloat(p))
        .filter(p => !isNaN(p) && p > 0);

      if (prices.length === 0) {
        alert('请输入有效的价格数据');
        return;
      }

      const newPriceData: PriceData[] = prices.map((price, index) => ({
        date: `第${index + 1}天`,
        price
      }));

      setPriceData(newPriceData);
    } catch (error) {
      alert('价格数据格式错误，请使用逗号分隔的数字');
    }
  };

  /**
   * 切换均线周期选择
   */
  const togglePeriod = (period: number) => {
    setSelectedPeriods(prev => 
      prev.includes(period) 
        ? prev.filter(p => p !== period)
        : [...prev, period].sort((a, b) => a - b)
    );
  };

  /**
   * 使用示例数据
   */
  const useExampleData = () => {
    const examplePrices = '10.50,10.80,11.20,10.90,11.50,11.80,11.60,12.00,11.70,12.20,12.50,12.30,12.80,12.60,13.00';
    setPriceInput(examplePrices);
    handlePriceInput();
  };

  /**
   * 清空数据
   */
  const clearData = () => {
    setPriceInput('');
    setPriceData([]);
  };

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-blue-600" />
          均线计算器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          输入股价数据，计算不同周期的移动平均线，理解均线计算原理
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 价格数据输入区域 */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="price-input">股价数据输入</Label>
            <div className="flex gap-2">
              <Input
                id="price-input"
                placeholder="输入股价序列，用逗号分隔（如：10.5,10.8,11.2）"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handlePriceInput} size="sm">
                计算
              </Button>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={useExampleData}>
              使用示例数据
            </Button>
            <Button variant="outline" size="sm" onClick={clearData}>
              清空数据
            </Button>
          </div>
        </div>

        {/* 均线周期选择 */}
        <div className="space-y-3">
          <Label>选择均线周期</Label>
          <div className="flex flex-wrap gap-2">
            {availablePeriods.map(({ period, label, color }) => (
              <Badge
                key={period}
                variant={selectedPeriods.includes(period) ? "default" : "outline"}
                className={`cursor-pointer transition-colors ${
                  selectedPeriods.includes(period) ? color + ' text-white' : ''
                }`}
                onClick={() => togglePeriod(period)}
              >
                {label}
              </Badge>
            ))}
          </div>
        </div>

        {/* 计算结果展示 */}
        {maResults.length > 0 && (
          <div className="space-y-4">
            <Separator />
            
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <h4 className="font-semibold">均线计算结果</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {maResults.map(({ period, value, label, color }) => (
                  <div key={period} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${color}`}></div>
                      <span className="font-medium">{label}</span>
                    </div>
                    <span className="text-lg font-bold text-blue-600">
                      ¥{value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* 计算说明 */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 text-blue-600 mt-0.5" />
                <div className="space-y-2">
                  <h5 className="font-semibold text-blue-800">计算说明</h5>
                  <div className="text-sm text-blue-700 space-y-1">
                    <p>• 均线计算公式：n日均线 = (最近n天收盘价之和) ÷ n</p>
                    <p>• 数据量：当前输入了 {priceData.length} 天的价格数据</p>
                    <p>• 有效均线：只显示数据量足够的均线周期</p>
                    <p>• 颜色标识：不同颜色代表不同周期的均线</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 数据不足提示 */}
            {selectedPeriods.some(period => priceData.length < period) && (
              <div className="bg-yellow-50 p-4 rounded-lg">
                <div className="flex items-start gap-2">
                  <BarChart3 className="h-4 w-4 text-yellow-600 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-semibold text-yellow-800">数据不足提示</h5>
                    <p className="text-sm text-yellow-700">
                      部分均线周期需要更多数据才能计算。例如60日线需要至少60天的价格数据。
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 使用说明 */}
        {priceData.length === 0 && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="space-y-2">
              <h5 className="font-semibold text-gray-800">使用说明</h5>
              <div className="text-sm text-gray-600 space-y-1">
                <p>1. 在输入框中输入股价数据，用逗号分隔</p>
                <p>2. 选择要计算的均线周期</p>
                <p>3. 点击"计算"按钮查看结果</p>
                <p>4. 可以使用示例数据快速体验功能</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MovingAverageCalculator;