/**
 * 分红税收计算器组件
 * 
 * 功能说明：
 * - 根据持股时间计算分红税收
 * - 展示不同持股期限的税率差异
 * - 帮助投资者优化持股策略
 * - 提供税后实际收益计算
 * 
 *
 * 
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Calculator, 
  TrendingUp, 
  AlertTriangle, 
  Clock,
  DollarSign,
  Percent,
  Calendar
} from 'lucide-react';

/**
 * 税率配置接口
 */
interface TaxRate {
  /** 持股期限描述 */
  period: string;
  /** 税率百分比 */
  rate: number;
  /** 期限范围（天数） */
  days: {
    min: number;
    max: number;
  };
  /** 颜色主题 */
  color: string;
}

/**
 * 税收计算结果接口
 */
interface TaxResult {
  /** 应纳税额 */
  taxAmount: number;
  /** 税后收益 */
  afterTaxDividend: number;
  /** 适用税率 */
  taxRate: number;
  /** 持股期限描述 */
  periodDescription: string;
  /** 节税建议 */
  suggestion?: string;
}

/**
 * 分红税收计算器组件
 */
export const TaxCalculator: React.FC = () => {
  // 输入状态
  const [dividendAmount, setDividendAmount] = useState<string>('1000');
  const [holdingDays, setHoldingDays] = useState<string>('180');
  const [calculationMode, setCalculationMode] = useState<'days' | 'period'>('days');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('');
  
  // 计算结果状态
  const [result, setResult] = useState<TaxResult | null>(null);

  /**
   * 税率配置数据
   */
  const taxRates: TaxRate[] = [
    {
      period: '1个月以内',
      rate: 20,
      days: { min: 0, max: 30 },
      color: 'red'
    },
    {
      period: '1个月至1年',
      rate: 10,
      days: { min: 31, max: 365 },
      color: 'orange'
    },
    {
      period: '超过1年',
      rate: 0,
      days: { min: 366, max: Infinity },
      color: 'green'
    }
  ];

  /**
   * 根据持股天数获取税率信息
   */
  const getTaxRateByDays = useCallback((days: number): TaxRate => {
    return taxRates.find(rate => 
      days >= rate.days.min && days <= rate.days.max
    ) || taxRates[0];
  }, [taxRates]);

  /**
   * 计算分红税收
   */
  const calculateTax = useCallback((): TaxResult => {
    const dividend = parseFloat(dividendAmount) || 0;
    let days = 0;
    
    if (calculationMode === 'days') {
      days = parseInt(holdingDays) || 0;
    } else {
      const selectedRate = taxRates.find(rate => rate.period === selectedPeriod);
      if (selectedRate) {
        // 使用期间的中位数作为示例
        days = selectedRate.days.max === Infinity ? 400 : 
               Math.floor((selectedRate.days.min + selectedRate.days.max) / 2);
      }
    }

    const taxRateInfo = getTaxRateByDays(days);
    const taxAmount = dividend * (taxRateInfo.rate / 100);
    const afterTaxDividend = dividend - taxAmount;

    // 生成节税建议
    let suggestion = '';
    if (taxRateInfo.rate > 0) {
      const nextBetterRate = taxRates.find(rate => 
        rate.rate < taxRateInfo.rate && rate.days.min > days
      );
      if (nextBetterRate) {
        const daysToWait = nextBetterRate.days.min - days;
        const potentialSavings = dividend * ((taxRateInfo.rate - nextBetterRate.rate) / 100);
        suggestion = `持有${daysToWait}天后再卖出，可节省税费¥${potentialSavings.toFixed(2)}`;
      }
    }

    return {
      taxAmount: Math.round(taxAmount * 100) / 100,
      afterTaxDividend: Math.round(afterTaxDividend * 100) / 100,
      taxRate: taxRateInfo.rate,
      periodDescription: taxRateInfo.period,
      suggestion
    };
  }, [dividendAmount, holdingDays, calculationMode, selectedPeriod, getTaxRateByDays, taxRates]);

  /**
   * 处理计算按钮点击
   */
  const handleCalculate = useCallback(() => {
    const calculationResult = calculateTax();
    setResult(calculationResult);
  }, [calculateTax]);

  /**
   * 重置计算器
   */
  const handleReset = useCallback(() => {
    setDividendAmount('1000');
    setHoldingDays('180');
    setSelectedPeriod('');
    setResult(null);
  }, []);

  /**
   * 格式化数字显示
   */
  const formatNumber = useCallback((num: number, decimals: number = 2): string => {
    return num.toLocaleString('zh-CN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }, []);

  /**
   * 验证输入是否有效
   */
  const isInputValid = useMemo(() => {
    const dividend = parseFloat(dividendAmount);
    if (calculationMode === 'days') {
      const days = parseInt(holdingDays);
      return dividend > 0 && days >= 0;
    } else {
      return dividend > 0 && selectedPeriod !== '';
    }
  }, [dividendAmount, holdingDays, calculationMode, selectedPeriod]);

  /**
   * 获取税率颜色样式
   */
  const getTaxRateColor = useCallback((rate: number) => {
    if (rate === 0) return 'text-green-600 bg-green-50';
    if (rate === 10) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  }, []);

  return (
    <div className="w-full space-y-6">
      {/* 计算器输入区域 */}
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-blue-600" />
            分红税收计算器
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            根据持股时间计算分红税收，优化投资策略
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 分红金额输入 */}
          <div>
            <Label htmlFor="dividendAmount">分红金额（元）</Label>
            <Input
              id="dividendAmount"
              type="number"
              step="0.01"
              min="0"
              value={dividendAmount}
              onChange={(e) => setDividendAmount(e.target.value)}
              placeholder="请输入分红金额"
            />
          </div>

          {/* 计算模式选择 */}
          <div className="space-y-3">
            <Label>计算方式</Label>
            <div className="flex gap-4">
              <Button
                variant={calculationMode === 'days' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCalculationMode('days')}
              >
                <Clock className="h-4 w-4 mr-2" />
                按天数计算
              </Button>
              <Button
                variant={calculationMode === 'period' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCalculationMode('period')}
              >
                <Calendar className="h-4 w-4 mr-2" />
                按期间选择
              </Button>
            </div>
          </div>

          {/* 持股时间输入 */}
          {calculationMode === 'days' ? (
            <div>
              <Label htmlFor="holdingDays">持股天数</Label>
              <Input
                id="holdingDays"
                type="number"
                min="0"
                value={holdingDays}
                onChange={(e) => setHoldingDays(e.target.value)}
                placeholder="请输入持股天数"
              />
            </div>
          ) : (
            <div>
              <Label htmlFor="period">持股期间</Label>
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择持股期间" />
                </SelectTrigger>
                <SelectContent>
                  {taxRates.map((rate) => (
                    <SelectItem key={rate.period} value={rate.period}>
                      {rate.period} (税率: {rate.rate}%)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* 操作按钮 */}
          <div className="flex gap-3 pt-4">
            <Button 
              onClick={handleCalculate}
              disabled={!isInputValid}
              className="flex-1"
            >
              计算税收
            </Button>
            <Button 
              variant="outline" 
              onClick={handleReset}
            >
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 税率说明 */}
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="h-5 w-5 text-green-600" />
            分红税率说明
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {taxRates.map((rate) => (
              <div key={rate.period} className="p-3 rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-sm">{rate.period}</span>
                  <Badge 
                    variant="secondary" 
                    className={getTaxRateColor(rate.rate)}
                  >
                    {rate.rate}%
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {rate.days.max === Infinity 
                    ? `${rate.days.min}天以上` 
                    : `${rate.days.min}-${rate.days.max}天`
                  }
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 计算结果展示 */}
      {result && (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              税收计算结果
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 基本结果 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">分红总额</span>
                </div>
                <p className="text-2xl font-bold text-blue-600">
                  ¥{formatNumber(parseFloat(dividendAmount))}
                </p>
              </div>

              <div className="bg-red-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Percent className="h-4 w-4 text-red-600" />
                  <span className="text-sm font-medium">应纳税额</span>
                </div>
                <p className="text-2xl font-bold text-red-600">
                  ¥{formatNumber(result.taxAmount)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  税率: {result.taxRate}% ({result.periodDescription})
                </p>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">税后收益</span>
                </div>
                <p className="text-2xl font-bold text-green-600">
                  ¥{formatNumber(result.afterTaxDividend)}
                </p>
              </div>
            </div>

            <Separator />

            {/* 详细分析 */}
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">税收分析</h4>
              <div className="bg-muted p-3 rounded-lg space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">分红总额</span>
                  <span className="font-mono">¥{formatNumber(parseFloat(dividendAmount))}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">减：个人所得税</span>
                  <span className="font-mono text-red-600">-¥{formatNumber(result.taxAmount)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm font-semibold">
                  <span>实际到手金额</span>
                  <span className="font-mono text-green-600">¥{formatNumber(result.afterTaxDividend)}</span>
                </div>
              </div>
            </div>

            {/* 节税建议 */}
            {result.suggestion && (
              <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-amber-800 mb-1">💡 节税建议</p>
                    <p className="text-sm text-amber-700">{result.suggestion}</p>
                  </div>
                </div>
              </div>
            )}

            {/* 重要提示 */}
            <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>📋 重要说明：</strong> 
                持股时间从买入日的下一个交易日开始计算。
                税收由证券公司代扣代缴，投资者无需主动申报。
                转增股本暂不征收个人所得税。
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};