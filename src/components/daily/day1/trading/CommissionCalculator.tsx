/**
 * 佣金计算器组件
 * 帮助用户计算不同券商佣金费率下的实际交易成本
 */

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calculator, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

/**
 * 佣金计算结果接口
 */
interface CommissionResult {
  /** 理论佣金（按费率计算） */
  theoretical: number;
  /** 实际佣金（考虑最低收费） */
  actual: number;
  /** 实际费率 */
  effectiveRate: string;
}

/**
 * 佣金计算器组件属性接口
 */
interface CommissionCalculatorProps {
  /** 默认交易金额 */
  defaultAmount?: string;
  /** 默认佣金费率 */
  defaultRate?: string;
  /** 最低收费金额 */
  minimumFee?: number;
}

/**
 * 佣金计算器组件
 * 提供交互式的佣金计算功能
 * 
 * @param props - 组件属性
 * @returns 佣金计算器组件
 */
export function CommissionCalculator({ 
  defaultAmount = "",
  defaultRate = "2.5",
  minimumFee = 5
}: CommissionCalculatorProps) {
  // 状态管理
  const [amount, setAmount] = useState(defaultAmount);
  const [commissionRate, setCommissionRate] = useState(defaultRate);
  const [result, setResult] = useState<CommissionResult | null>(null);

  /**
   * 计算佣金费用
   * 考虑最低收费限制和实际费率
   */
  const calculateCommission = () => {
    const tradeAmount = parseFloat(amount);
    const rate = parseFloat(commissionRate);
    
    // 输入验证
    if (!tradeAmount || !rate || tradeAmount <= 0 || rate <= 0) {
      return;
    }
    
    // 计算理论佣金和实际佣金
    const theoretical = tradeAmount * (rate / 10000);
    const actual = Math.max(theoretical, minimumFee);
    const effectiveRate = ((actual / tradeAmount) * 10000).toFixed(1);
    
    setResult({
      theoretical,
      actual,
      effectiveRate
    });
  };

  /**
   * 处理输入框回车事件
   */
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      calculateCommission();
    }
  };

  // 判断是否为小额交易（实际费率显著高于宣传费率）
  const isSmallAmount = result && parseFloat(amount) < 20000;

  return (
    <Card className="shadow-card">
      <CardHeader></CardHeader>
      <CardContent className="space-y-4">
        {/* 输入区域 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="amount">交易金额（元）</Label>
            <Input
              id="amount"
              type="number"
              placeholder="10000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onKeyPress={handleKeyPress}
              min="0"
              step="100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rate">佣金费率（万分之）</Label>
            <Input
              id="rate"
              type="number"
              placeholder="2.5"
              value={commissionRate}
              onChange={(e) => setCommissionRate(e.target.value)}
              onKeyPress={handleKeyPress}
              min="0"
              step="0.1"
            />
          </div>
        </div>

        {/* 计算按钮 */}
        <Button 
          onClick={calculateCommission}
          className="w-full bg-gradient-primary hover:opacity-90"
          disabled={!amount || !commissionRate}
        >
          计算佣金
        </Button>

        {/* 计算结果 */}
        {result && (
          <div className="space-y-3 p-4 bg-gradient-subtle rounded-lg border border-border animate-fade-in">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-sm text-muted-foreground">理论佣金</div>
                <div className="text-lg font-semibold text-primary">
                  ¥{result.theoretical.toFixed(2)}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">实际佣金</div>
                <div className="text-lg font-semibold text-accent">
                  ¥{result.actual.toFixed(2)}
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <div className="text-sm text-muted-foreground">实际费率</div>
              <Badge 
                variant="outline" 
                className={`text-sm ${
                  isSmallAmount 
                    ? 'border-accent text-accent' 
                    : 'border-success text-success'
                }`}
              >
                万{result.effectiveRate}
              </Badge>
            </div>

            {/* 小额交易提示 */}
            {isSmallAmount && (
              <div className="flex items-start gap-2 p-3 bg-accent-light rounded-lg">
                <AlertTriangle className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="font-medium text-accent-foreground">小额交易提示</div>
                  <div className="text-accent-foreground/80 mt-1">
                    由于最低收费{minimumFee}元限制，小额交易的实际费率会显著高于宣传费率。建议单次交易金额不少于10000元。
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 计算说明 */}
        <div className="text-xs text-muted-foreground space-y-1">
          <div>• 最低收费：{minimumFee}元/笔</div>
          <div>• 计算公式：实际佣金 = max(交易金额 × 费率, {minimumFee}元)</div>
          <div>• 双向收费：买入和卖出都需要支付佣金</div>
        </div>
      </CardContent>
    </Card>
  );
}