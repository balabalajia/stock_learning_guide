import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, TrendingUp, TrendingDown } from "lucide-react";

/**
 * 费用计算结果接口
 * 定义单次交易的各项费用明细
 */
interface FeeCalculation {
  /** 佣金费用 */
  commission: number;
  /** 印花税费用 */
  stampTax: number;
  /** 过户费费用 */
  transferFee: number;
  /** 总费用 */
  total: number;
}

/**
 * 交易费用计算器组件
 * 
 * 功能特性：
 * - 实时计算买入和卖出费用
 * - 支持不同佣金费率选择
 * - 显示盈亏平衡点分析
 * - 提供费用明细和优化建议
 * 
 * @returns React组件
 */
const TradingFeeCalculator = () => {
  // 交易金额状态，默认10000元
  const [amount, setAmount] = useState<number>(10000);
  // 佣金费率状态，默认万2.5
  const [commissionRate, setCommissionRate] = useState<number>(0.00025);

  /**
   * 计算交易费用
   * 
   * @param tradingAmount - 交易金额
   * @param isSelling - 是否为卖出交易
   * @returns 费用计算结果
   */
  const calculateFees = (tradingAmount: number, isSelling: boolean = false): FeeCalculation => {
    // 佣金计算：交易金额 × 佣金费率，最低5元
    const commission = Math.max(tradingAmount * commissionRate, 5);
    
    // 过户费计算：交易金额 × 0.002%
    const transferFee = tradingAmount * 0.00002;
    
    // 印花税计算：仅卖出时收取，交易金额 × 0.1%
    const stampTax = isSelling ? tradingAmount * 0.001 : 0;
    
    // 总费用
    const total = commission + transferFee + stampTax;

    return {
      commission: Number(commission.toFixed(2)),
      stampTax: Number(stampTax.toFixed(2)),
      transferFee: Number(transferFee.toFixed(2)),
      total: Number(total.toFixed(2))
    };
  };

  // 使用useMemo优化性能，避免不必要的重复计算
  const buyFees = useMemo(() => calculateFees(amount, false), [amount, commissionRate]);
  const sellFees = useMemo(() => calculateFees(amount, true), [amount, commissionRate]);
  
  // 往返总费用（买入+卖出）
  const roundTripFees = buyFees.total + sellFees.total;
  
  // 盈亏平衡点：需要上涨的百分比
  const breakEvenPoint = (roundTripFees / amount * 100).toFixed(3);

  // 费用明细配置
  const feeBreakdown = [
    { 
      name: "佣金", 
      buy: buyFees.commission, 
      sell: sellFees.commission, 
      description: "券商收取", 
      rate: `万${(commissionRate * 10000).toFixed(1)}` 
    },
    { 
      name: "印花税", 
      buy: buyFees.stampTax, 
      sell: sellFees.stampTax, 
      description: "国家税收", 
      rate: "千分之1" 
    },
    { 
      name: "过户费", 
      buy: buyFees.transferFee, 
      sell: sellFees.transferFee, 
      description: "交易所收取", 
      rate: "万分之0.2" 
    }
  ];

  return (
    <Card className="shadow-lg border-0 bg-gradient-to-br from-card to-muted/30">
      <CardHeader className="pb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Calculator className="w-5 h-5 text-primary" />
          </div>
          <CardTitle className="text-xl font-semibold">交易费用计算器</CardTitle>
        </div>
        <CardDescription>
          输入交易金额和佣金费率，实时计算买入和卖出的各项费用明细
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* 输入参数区域 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="amount" className="text-sm font-medium">
              交易金额 (元)
            </Label>
            <Input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="text-base h-12"
              placeholder="请输入交易金额"
              min="0"
              step="100"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="commission" className="text-sm font-medium">
              佣金费率
            </Label>
            <select
              id="commission"
              value={commissionRate}
              onChange={(e) => setCommissionRate(Number(e.target.value))}
              className="flex h-12 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            >
              <option value={0.0003}>万3 (传统券商)</option>
              <option value={0.00025}>万2.5 (主流券商)</option>
              <option value={0.0002}>万2 (互联网券商)</option>
              <option value={0.00015}>万1.5 (低佣券商)</option>
            </select>
          </div>
        </div>

        {/* 费用明细区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 买入费用 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-600 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              买入费用明细
            </h3>
            <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-4 space-y-3">
              {feeBreakdown.map((fee) => (
                <div key={`buy-${fee.name}`} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{fee.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {fee.rate}
                    </Badge>
                  </div>
                  <span className="font-mono text-base font-medium">¥{fee.buy}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between items-center font-bold text-base">
                <span>买入总费用</span>
                <span className="text-green-600">¥{buyFees.total}</span>
              </div>
            </div>
          </div>

          {/* 卖出费用 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-red-600 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              卖出费用明细
            </h3>
            <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-4 space-y-3">
              {feeBreakdown.map((fee) => (
                <div key={`sell-${fee.name}`} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{fee.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {fee.rate}
                    </Badge>
                  </div>
                  <span className="font-mono text-base font-medium">¥{fee.sell}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between items-center font-bold text-base">
                <span>卖出总费用</span>
                <span className="text-red-600">¥{sellFees.total}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 盈亏平衡点分析 */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-lg p-6">
          <h3 className="text-base font-semibold mb-4 text-center">盈亏平衡点分析</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="space-y-2">
              <div className="text-2xl font-bold text-primary">
                ¥{roundTripFees.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">往返总费用</div>
              <div className="text-xs text-muted-foreground">
                买入 + 卖出费用
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-2xl font-bold text-orange-600">
                +{breakEvenPoint}%
              </div>
              <div className="text-sm text-muted-foreground">盈亏平衡点</div>
              <div className="text-xs text-muted-foreground">
                需要上涨的百分比
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-2xl font-bold text-green-600">
                ¥{(amount * (1 + Number(breakEvenPoint) / 100)).toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">目标卖出价值</div>
              <div className="text-xs text-muted-foreground">
                保本所需金额
              </div>
            </div>
          </div>
          
          {/* 优化提示 */}
          <div className="mt-4 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-sm text-center text-muted-foreground">
              💡 <strong>优化建议：</strong>
              {roundTripFees > amount * 0.003 
                ? "费用率偏高，建议增加单次交易金额或选择更低佣金的券商" 
                : "费用率合理，适合当前投资策略"}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TradingFeeCalculator;