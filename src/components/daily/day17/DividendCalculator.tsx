/**
 * 分红除权除息计算器组件
 * 
 * 功能说明：
 * - 计算除权除息价格
 * - 计算投资者获得的分红和股票
 * - 展示分红前后的资产变化
 * - 支持现金分红、送股、转增等多种分红形式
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
import { Calculator, TrendingDown, TrendingUp, DollarSign } from 'lucide-react';

/**
 * 分红计算结果接口
 */
interface DividendResult {
  /** 除权除息价 */
  adjustedPrice: number;
  /** 获得现金分红 */
  cashDividend: number;
  /** 获得送股数量 */
  bonusShares: number;
  /** 获得转增股数 */
  rightsShares: number;
  /** 除权后总股数 */
  totalShares: number;
  /** 除权后股票价值 */
  stockValue: number;
  /** 总资产价值 */
  totalValue: number;
  /** 资产变化 */
  valueChange: number;
}

/**
 * 分红除权除息计算器组件
 */
export const DividendCalculator: React.FC = () => {
  // 输入状态
  const [stockPrice, setStockPrice] = useState<string>('20.00');
  const [holdingShares, setHoldingShares] = useState<string>('1000');
  const [cashDividendPer10, setCashDividendPer10] = useState<string>('2.00');
  const [bonusSharesPer10, setBonusSharesPer10] = useState<string>('1');
  const [rightsSharesPer10, setRightsSharesPer10] = useState<string>('2');
  
  // 计算结果状态
  const [result, setResult] = useState<DividendResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  /**
   * 计算分红除权除息结果
   * 
   * @returns 计算结果对象
   */
  const calculateDividend = useCallback((): DividendResult => {
    const price = parseFloat(stockPrice) || 0;
    const shares = parseInt(holdingShares) || 0;
    const cashDiv = parseFloat(cashDividendPer10) || 0;
    const bonusShares = parseFloat(bonusSharesPer10) || 0;
    const rightsShares = parseFloat(rightsSharesPer10) || 0;

    // 计算每股现金分红
    const cashDividendPerShare = cashDiv / 10;
    
    // 计算送股和转增比例
    const bonusRatio = bonusShares / 10;
    const rightsRatio = rightsShares / 10;
    
    // 计算除权除息价
    const adjustedPrice = (price - cashDividendPerShare) / (1 + bonusRatio + rightsRatio);
    
    // 计算获得的分红和股票
    const totalCashDividend = shares * cashDividendPerShare;
    const totalBonusShares = shares * bonusRatio;
    const totalRightsShares = shares * rightsRatio;
    
    // 计算除权后总股数
    const totalSharesAfter = shares + totalBonusShares + totalRightsShares;
    
    // 计算除权后股票价值
    const stockValueAfter = totalSharesAfter * adjustedPrice;
    
    // 计算总资产价值
    const totalValueAfter = stockValueAfter + totalCashDividend;
    
    // 计算资产变化（理论上应该为0）
    const originalValue = shares * price;
    const valueChange = totalValueAfter - originalValue;

    return {
      adjustedPrice: Math.round(adjustedPrice * 100) / 100,
      cashDividend: Math.round(totalCashDividend * 100) / 100,
      bonusShares: totalBonusShares,
      rightsShares: totalRightsShares,
      totalShares: totalSharesAfter,
      stockValue: Math.round(stockValueAfter * 100) / 100,
      totalValue: Math.round(totalValueAfter * 100) / 100,
      valueChange: Math.round(valueChange * 100) / 100
    };
  }, [stockPrice, holdingShares, cashDividendPer10, bonusSharesPer10, rightsSharesPer10]);

  /**
   * 处理计算按钮点击事件
   */
  const handleCalculate = useCallback(async () => {
    setIsCalculating(true);
    
    // 模拟计算延迟，提升用户体验
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const calculationResult = calculateDividend();
    setResult(calculationResult);
    setIsCalculating(false);
  }, [calculateDividend]);

  /**
   * 重置计算器
   */
  const handleReset = useCallback(() => {
    setStockPrice('20.00');
    setHoldingShares('1000');
    setCashDividendPer10('2.00');
    setBonusSharesPer10('1');
    setRightsSharesPer10('2');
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
    const price = parseFloat(stockPrice);
    const shares = parseInt(holdingShares);
    return price > 0 && shares > 0;
  }, [stockPrice, holdingShares]);

  return (
    <div className="w-full space-y-6">
      {/* 计算器输入区域 */}
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-blue-600" />
            分红除权除息计算器
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            输入股票信息和分红方案，计算除权除息后的价格和资产变化
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 基础信息 */}
            <div className="space-y-3">
              <div>
                <Label htmlFor="stockPrice">股权登记日收盘价（元）</Label>
                <Input
                  id="stockPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={stockPrice}
                  onChange={(e) => setStockPrice(e.target.value)}
                  placeholder="请输入股票价格"
                />
              </div>
              <div>
                <Label htmlFor="holdingShares">持股数量（股）</Label>
                <Input
                  id="holdingShares"
                  type="number"
                  min="0"
                  value={holdingShares}
                  onChange={(e) => setHoldingShares(e.target.value)}
                  placeholder="请输入持股数量"
                />
              </div>
            </div>

            {/* 分红方案 */}
            <div className="space-y-3">
              <div>
                <Label htmlFor="cashDividend">现金分红（每10股派X元）</Label>
                <Input
                  id="cashDividend"
                  type="number"
                  step="0.01"
                  min="0"
                  value={cashDividendPer10}
                  onChange={(e) => setCashDividendPer10(e.target.value)}
                  placeholder="每10股派发现金"
                />
              </div>
              <div>
                <Label htmlFor="bonusShares">送股（每10股送X股）</Label>
                <Input
                  id="bonusShares"
                  type="number"
                  step="0.1"
                  min="0"
                  value={bonusSharesPer10}
                  onChange={(e) => setBonusSharesPer10(e.target.value)}
                  placeholder="每10股送股数量"
                />
              </div>
              <div>
                <Label htmlFor="rightsShares">转增（每10股转增X股）</Label>
                <Input
                  id="rightsShares"
                  type="number"
                  step="0.1"
                  min="0"
                  value={rightsSharesPer10}
                  onChange={(e) => setRightsSharesPer10(e.target.value)}
                  placeholder="每10股转增数量"
                />
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-3 pt-4">
            <Button 
              onClick={handleCalculate}
              disabled={!isInputValid || isCalculating}
              className="flex-1"
            >
              {isCalculating ? '计算中...' : '开始计算'}
            </Button>
            <Button 
              variant="outline" 
              onClick={handleReset}
              disabled={isCalculating}
            >
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 计算结果展示区域 */}
      {result && (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-green-600" />
              计算结果
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 价格调整 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">价格调整</h4>
                <div className="bg-muted p-3 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">除权除息价</span>
                    <Badge variant="secondary" className="text-lg font-mono">
                      ¥{formatNumber(result.adjustedPrice)}
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-sm">获得分红</h4>
                <div className="bg-muted p-3 rounded-lg space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">现金分红</span>
                    <span className="font-mono">¥{formatNumber(result.cashDividend)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">送股</span>
                    <span className="font-mono">{formatNumber(result.bonusShares, 0)}股</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">转增</span>
                    <span className="font-mono">{formatNumber(result.rightsShares, 0)}股</span>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* 资产变化 */}
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">资产变化明细</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">股票资产</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">持股数量</span>
                      <span className="font-mono">{formatNumber(result.totalShares, 0)}股</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">股票价值</span>
                      <span className="font-mono">¥{formatNumber(result.stockValue)}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">现金资产</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">现金分红</span>
                      <span className="font-mono">¥{formatNumber(result.cashDividend)}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Calculator className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium">总资产</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">总价值</span>
                      <span className="font-mono font-semibold">¥{formatNumber(result.totalValue)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">价值变化</span>
                      <span className={`font-mono ${result.valueChange === 0 ? 'text-muted-foreground' : result.valueChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {result.valueChange === 0 ? '无变化' : `${result.valueChange > 0 ? '+' : ''}¥${formatNumber(Math.abs(result.valueChange))}`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 说明提示 */}
            <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
              <p className="text-sm text-amber-800">
                <strong>💡 重要提示：</strong> 除权除息是技术性调整，理论上投资者的总资产价值不会发生变化。
                股价下跌是正常现象，不代表投资损失。
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};