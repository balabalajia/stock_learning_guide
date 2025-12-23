/**
 * 价格计算器组件
 * 提供涨跌额、涨跌幅、涨跌停价格的计算功能
 * 帮助用户理解价格计算的基本方法和规则
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calculator, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

/**
 * 股票类型枚举
 */
type StockType = 'main' | 'gem' | 'star' | 'st';

/**
 * 价格计算结果接口
 */
interface PriceCalculationResult {
  changeAmount: number;        // 涨跌额
  changePercent: number;       // 涨跌幅
  upperLimit: number;          // 涨停价
  lowerLimit: number;          // 跌停价
  limitPercent: number;        // 涨跌停幅度
}

/**
 * 股票类型配置
 */
const STOCK_TYPE_CONFIG = {
  main: { name: '主板股票', limitPercent: 10, description: '沪深主板，涨跌幅限制10%' },
  gem: { name: '创业板股票', limitPercent: 20, description: '创业板，涨跌幅限制20%' },
  star: { name: '科创板股票', limitPercent: 20, description: '科创板，涨跌幅限制20%' },
  st: { name: 'ST股票', limitPercent: 5, description: '特别处理股票，涨跌幅限制5%' }
};

/**
 * 价格计算器组件
 * 提供交互式的价格计算功能，帮助用户理解价格计算规则
 */
export const PriceCalculator: React.FC = () => {
  // 组件状态管理
  const [prevClosePrice, setPrevClosePrice] = useState<string>('');
  const [currentPrice, setCurrentPrice] = useState<string>('');
  const [stockType, setStockType] = useState<StockType>('main');
  const [result, setResult] = useState<PriceCalculationResult | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  /**
   * 四舍五入到分
   * 按照交易所规则进行价格四舍五入
   * 
   * @param price - 原始价格
   * @returns 四舍五入后的价格
   */
  const roundToTwoDecimals = useCallback((price: number): number => {
    return Math.round(price * 100) / 100;
  }, []);

  /**
   * 验证输入数据
   * 检查价格输入的有效性
   * 
   * @param prevPrice - 前收盘价
   * @param currPrice - 当前价格
   * @returns 验证错误信息数组
   */
  const validateInputs = useCallback((prevPrice: number, currPrice: number): string[] => {
    const validationErrors: string[] = [];

    if (prevPrice <= 0) {
      validationErrors.push('前收盘价必须大于0');
    }

    if (currPrice <= 0) {
      validationErrors.push('当前价格必须大于0');
    }

    if (prevPrice > 10000) {
      validationErrors.push('前收盘价不能超过10000元');
    }

    if (currPrice > 10000) {
      validationErrors.push('当前价格不能超过10000元');
    }

    return validationErrors;
  }, []);

  /**
   * 计算价格指标
   * 根据输入的价格和股票类型计算各项价格指标
   * 
   * @param prevPrice - 前收盘价
   * @param currPrice - 当前价格
   * @param type - 股票类型
   * @returns 计算结果
   */
  const calculatePriceMetrics = useCallback((
    prevPrice: number,
    currPrice: number,
    type: StockType
  ): PriceCalculationResult => {
    const limitPercent = STOCK_TYPE_CONFIG[type].limitPercent;

    // 计算涨跌额
    const changeAmount = currPrice - prevPrice;

    // 计算涨跌幅
    const changePercent = (changeAmount / prevPrice) * 100;

    // 计算涨跌停价格
    const upperLimit = roundToTwoDecimals(prevPrice * (1 + limitPercent / 100));
    const lowerLimit = roundToTwoDecimals(prevPrice * (1 - limitPercent / 100));

    return {
      changeAmount: roundToTwoDecimals(changeAmount),
      changePercent: roundToTwoDecimals(changePercent),
      upperLimit,
      lowerLimit,
      limitPercent
    };
  }, [roundToTwoDecimals]);

  /**
   * 处理计算操作
   * 执行价格计算并更新结果状态
   */
  const handleCalculate = useCallback(() => {
    const prevPrice = parseFloat(prevClosePrice);
    const currPrice = parseFloat(currentPrice);

    // 验证输入
    const validationErrors = validateInputs(prevPrice, currPrice);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setResult(null);
      return;
    }

    // 清除错误信息
    setErrors([]);

    // 执行计算
    const calculationResult = calculatePriceMetrics(prevPrice, currPrice, stockType);
    setResult(calculationResult);
  }, [prevClosePrice, currentPrice, stockType, validateInputs, calculatePriceMetrics]);

  /**
   * 重置计算器
   * 清空所有输入和结果
   */
  const handleReset = useCallback(() => {
    setPrevClosePrice('');
    setCurrentPrice('');
    setStockType('main');
    setResult(null);
    setErrors([]);
  }, []);

  /**
   * 获取涨跌状态样式
   * 根据涨跌情况返回对应的样式类名
   */
  const getChangeStyle = useCallback((changeAmount: number) => {
    if (changeAmount > 0) return 'text-red-600';
    if (changeAmount < 0) return 'text-green-600';
    return 'text-gray-600';
  }, []);

  /**
   * 获取涨跌状态图标
   * 根据涨跌情况返回对应的图标
   */
  const getChangeIcon = useCallback((changeAmount: number) => {
    if (changeAmount > 0) return <TrendingUp className="w-4 h-4" />;
    if (changeAmount < 0) return <TrendingDown className="w-4 h-4" />;
    return null;
  }, []);

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="w-5 h-5" />
          价格计算器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          计算股票的涨跌额、涨跌幅和涨跌停价格，理解价格计算的基本规则
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 输入区域 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="prevPrice">前收盘价（元）</Label>
            <Input
              id="prevPrice"
              type="number"
              step="0.01"
              min="0"
              max="10000"
              placeholder="请输入前收盘价"
              value={prevClosePrice}
              onChange={(e) => setPrevClosePrice(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="currentPrice">当前价格（元）</Label>
            <Input
              id="currentPrice"
              type="number"
              step="0.01"
              min="0"
              max="10000"
              placeholder="请输入当前价格"
              value={currentPrice}
              onChange={(e) => setCurrentPrice(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="stockType">股票类型</Label>
            <Select value={stockType} onValueChange={(value: StockType) => setStockType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="选择股票类型" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STOCK_TYPE_CONFIG).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {STOCK_TYPE_CONFIG[stockType].description}
            </p>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2">
          <Button onClick={handleCalculate} className="flex-1">
            计算价格指标
          </Button>
          <Button variant="outline" onClick={handleReset}>
            重置
          </Button>
        </div>

        {/* 错误信息显示 */}
        {errors.length > 0 && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-800 font-medium mb-2">
              <AlertCircle className="w-4 h-4" />
              输入错误
            </div>
            <ul className="text-sm text-red-700 space-y-1">
              {errors.map((error, index) => (
                <li key={index}>• {error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* 计算结果显示 */}
        {result && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">计算结果</h3>
            
            {/* 涨跌指标 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">涨跌额</span>
                    <div className={`flex items-center gap-1 font-medium ${getChangeStyle(result.changeAmount)}`}>
                      {getChangeIcon(result.changeAmount)}
                      {result.changeAmount > 0 ? '+' : ''}{result.changeAmount.toFixed(2)}元
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">涨跌幅</span>
                    <div className={`flex items-center gap-1 font-medium ${getChangeStyle(result.changeAmount)}`}>
                      {getChangeIcon(result.changeAmount)}
                      {result.changePercent > 0 ? '+' : ''}{result.changePercent.toFixed(2)}%
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 涨跌停价格 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">涨停价</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-red-600">{result.upperLimit.toFixed(2)}元</span>
                      <Badge variant="destructive" className="text-xs">
                        +{result.limitPercent}%
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">跌停价</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-green-600">{result.lowerLimit.toFixed(2)}元</span>
                      <Badge variant="secondary" className="text-xs">
                        -{result.limitPercent}%
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* 计算公式说明 */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <h4 className="font-medium text-blue-900 mb-2">计算公式说明</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  <p>• 涨跌额 = 当前价格 - 前收盘价</p>
                  <p>• 涨跌幅 = (当前价格 - 前收盘价) ÷ 前收盘价 × 100%</p>
                  <p>• 涨停价 = 前收盘价 × (1 + {result.limitPercent}%)</p>
                  <p>• 跌停价 = 前收盘价 × (1 - {result.limitPercent}%)</p>
                  <p className="text-xs mt-2 text-blue-600">
                    * 价格计算结果按照交易所规则四舍五入到分
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
};