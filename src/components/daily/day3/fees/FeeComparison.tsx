import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PieChart, TrendingUp, AlertCircle, CheckCircle, Info } from "lucide-react";

/**
 * 费用对比数据接口
 * 定义不同金额的费用对比信息
 */
interface ComparisonData {
  /** 投资金额 */
  amount: number;
  /** 往返费用 */
  roundTripFee: number;
  /** 费用率百分比 */
  feeRate: number;
  /** 盈亏平衡点 */
  breakEvenPoint: number;
  /** 推荐等级 */
  recommendation: 'optimal' | 'acceptable' | 'poor';
}

/**
 * 券商佣金对比数据接口
 */
interface BrokerComparison {
  /** 券商类型 */
  type: string;
  /** 佣金费率描述 */
  rate: string;
  /** 年费用（基于24万交易额） */
  annualCost: number;
  /** 相比最高费用的节省金额 */
  savings: number;
  /** 服务质量评级 */
  serviceLevel: string;
}

/**
 * 不同金额费用对比组件
 * 
 * 功能特性：
 * - 展示不同投资金额的费用率对比
 * - 提供券商佣金费率对比
 * - 显示优化建议和最佳实践
 * - 交互式选择和高亮显示
 * 
 * @returns React组件
 */
const FeeComparison = () => {
  const [selectedAmount, setSelectedAmount] = useState<number>(10000);
  const [activeTab, setActiveTab] = useState<'amount' | 'broker'>('amount');

  /**
   * 计算指定金额的费用信息
   * 
   * @param amount - 投资金额
   * @returns 费用对比数据
   */
  const calculateFeeData = (amount: number): ComparisonData => {
    const commissionRate = 0.00025; // 万2.5
    
    // 买入费用计算
    const buyCommission = Math.max(amount * commissionRate, 5);
    const buyTransferFee = amount * 0.00002;
    const buyTotal = buyCommission + buyTransferFee;
    
    // 卖出费用计算
    const sellCommission = Math.max(amount * commissionRate, 5);
    const sellTransferFee = amount * 0.00002;
    const sellStampTax = amount * 0.001;
    const sellTotal = sellCommission + sellTransferFee + sellStampTax;
    
    const roundTripFee = buyTotal + sellTotal;
    const feeRate = (roundTripFee / amount) * 100;
    
    // 推荐等级判断
    let recommendation: 'optimal' | 'acceptable' | 'poor';
    if (feeRate <= 0.20) recommendation = 'optimal';
    else if (feeRate <= 0.40) recommendation = 'acceptable';
    else recommendation = 'poor';
    
    return {
      amount,
      roundTripFee: Number(roundTripFee.toFixed(2)),
      feeRate: Number(feeRate.toFixed(3)),
      breakEvenPoint: Number(feeRate.toFixed(3)),
      recommendation
    };
  };

  // 预设的对比金额数据
  const comparisonAmounts = [1000, 3000, 5000, 10000, 20000, 50000, 100000];
  const comparisonData = comparisonAmounts.map(calculateFeeData);

  // 券商佣金对比数据（基于年交易24万元）
  const brokerComparisons: BrokerComparison[] = [
    {
      type: "传统券商",
      rate: "万3",
      annualCost: 72,
      savings: 0,
      serviceLevel: "优秀"
    },
    {
      type: "主流券商", 
      rate: "万2.5",
      annualCost: 60,
      savings: 12,
      serviceLevel: "良好"
    },
    {
      type: "互联网券商",
      rate: "万2", 
      annualCost: 48,
      savings: 24,
      serviceLevel: "基础"
    },
    {
      type: "低佣券商",
      rate: "万1.5",
      annualCost: 36,
      savings: 36,
      serviceLevel: "基础"
    }
  ];

  /**
   * 获取推荐等级对应的样式类名
   */
  const getRecommendationStyle = (recommendation: string) => {
    switch (recommendation) {
      case 'optimal':
        return 'border-green-200 bg-green-50 dark:bg-green-950/20';
      case 'acceptable':
        return 'border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20';
      case 'poor':
        return 'border-red-200 bg-red-50 dark:bg-red-950/20';
      default:
        return 'border-gray-200 bg-gray-50 dark:bg-gray-950/20';
    }
  };

  /**
   * 获取推荐等级对应的图标
   */
  const getRecommendationIcon = (recommendation: string) => {
    switch (recommendation) {
      case 'optimal':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'acceptable':
        return <Info className="w-4 h-4 text-yellow-600" />;
      case 'poor':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Info className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <Card className="shadow-lg border-0">
      <CardHeader>
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-accent/10 rounded-lg">
            <PieChart className="w-5 h-5 text-accent" />
          </div>
          <CardTitle className="text-xl font-semibold">不同金额费用对比</CardTitle>
        </div>
        <CardDescription>
          了解投资金额对交易费用率的影响，找到最优的投资策略
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 标签切换 */}
        <div className="flex gap-2">
          <Button
            variant={activeTab === 'amount' ? 'default' : 'outline'}
            onClick={() => setActiveTab('amount')}
            className="flex-1"
          >
            金额对比
          </Button>
          <Button
            variant={activeTab === 'broker' ? 'default' : 'outline'}
            onClick={() => setActiveTab('broker')}
            className="flex-1"
          >
            券商对比
          </Button>
        </div>

        {/* 金额对比视图 */}
        {activeTab === 'amount' && (
          <div className="space-y-6">
            {/* 对比卡片网格 */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {comparisonData.map((data) => (
                <div
                  key={data.amount}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                    selectedAmount === data.amount
                      ? 'border-primary bg-primary/5 shadow-lg'
                      : getRecommendationStyle(data.recommendation)
                  }`}
                  onClick={() => setSelectedAmount(data.amount)}
                >
                  <div className="text-center space-y-2">
                    {/* 投资金额 */}
                    <div className="text-lg font-bold">
                      ¥{data.amount.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">投资金额</div>
                    
                    <Separator />
                    
                    {/* 往返费用 */}
                    <div className="text-sm font-medium">
                      ¥{data.roundTripFee}
                    </div>
                    <div className="text-xs text-muted-foreground">往返费用</div>
                    
                    {/* 费用率徽章 */}
                    <div className="flex items-center justify-center gap-1">
                      {getRecommendationIcon(data.recommendation)}
                      <Badge
                        variant={
                          data.recommendation === 'optimal' ? 'default' :
                          data.recommendation === 'acceptable' ? 'secondary' : 'destructive'
                        }
                        className="text-xs"
                      >
                        {data.feeRate}%
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 选中金额的详细分析 */}
            {selectedAmount && (
              <div className="bg-muted/30 rounded-lg p-6">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  ¥{selectedAmount.toLocaleString()} 投资分析
                </h4>
                
                {(() => {
                  const selectedData = comparisonData.find(d => d.amount === selectedAmount)!;
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="text-center p-3 bg-card rounded-lg">
                        <div className="text-xl font-bold text-primary">
                          ¥{selectedData.roundTripFee}
                        </div>
                        <div className="text-sm text-muted-foreground">往返总费用</div>
                      </div>
                      
                      <div className="text-center p-3 bg-card rounded-lg">
                        <div className="text-xl font-bold text-orange-600">
                          {selectedData.feeRate}%
                        </div>
                        <div className="text-sm text-muted-foreground">费用率</div>
                      </div>
                      
                      <div className="text-center p-3 bg-card rounded-lg">
                        <div className="text-xl font-bold text-green-600">
                          +{selectedData.breakEvenPoint}%
                        </div>
                        <div className="text-sm text-muted-foreground">盈亏平衡点</div>
                      </div>
                    </div>
                  );
                })()}
                
                {/* 投资建议 */}
                <div className="space-y-2">
                  <h5 className="font-medium">💡 投资建议</h5>
                  <div className="text-sm text-muted-foreground space-y-1">
                    {selectedAmount >= 10000 && (
                      <p>✅ 优秀选择：费用率低于0.2%，适合长期投资</p>
                    )}
                    {selectedAmount >= 5000 && selectedAmount < 10000 && (
                      <p>⚠️ 可接受：费用率适中，建议积累资金后增加单次投资额</p>
                    )}
                    {selectedAmount < 5000 && (
                      <p>❌ 不推荐：费用率过高，建议积累更多资金后再投资</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 优化建议总结 */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-lg p-4">
              <h4 className="font-semibold mb-3">📊 费用优化策略</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="space-y-1">
                  <div className="font-medium text-green-600">最优区间</div>
                  <div>¥10,000以上</div>
                  <div className="text-xs text-muted-foreground">费用率 ≤ 0.2%</div>
                </div>
                <div className="space-y-1">
                  <div className="font-medium text-yellow-600">可接受区间</div>
                  <div>¥5,000-10,000</div>
                  <div className="text-xs text-muted-foreground">费用率 0.2%-0.4%</div>
                </div>
                <div className="space-y-1">
                  <div className="font-medium text-red-600">不推荐区间</div>
                  <div>¥5,000以下</div>
                  <div className="text-xs text-muted-foreground">费用率 &gt; 0.4%</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 券商对比视图 */}
        {activeTab === 'broker' && (
          <div className="space-y-6">
            <div className="text-sm text-muted-foreground text-center">
              基于年交易金额24万元的费用对比
            </div>
            
            {/* 券商对比表格 */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b-2">
                    <th className="text-left p-3 font-semibold">券商类型</th>
                    <th className="text-left p-3 font-semibold">佣金费率</th>
                    <th className="text-left p-3 font-semibold">年费用</th>
                    <th className="text-left p-3 font-semibold">节省金额</th>
                    <th className="text-left p-3 font-semibold">服务质量</th>
                  </tr>
                </thead>
                <tbody>
                  {brokerComparisons.map((broker, index) => (
                    <tr key={index} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-medium">{broker.type}</td>
                      <td className="p-3">{broker.rate}</td>
                      <td className="p-3 font-mono">¥{broker.annualCost}</td>
                      <td className="p-3">
                        {broker.savings > 0 ? (
                          <span className="text-green-600 font-medium">
                            -¥{broker.savings}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="p-3">
                        <Badge 
                          variant={
                            broker.serviceLevel === '优秀' ? 'default' :
                            broker.serviceLevel === '良好' ? 'secondary' : 'outline'
                          }
                        >
                          {broker.serviceLevel}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 选择建议 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg">
                <h5 className="font-semibold text-green-700 mb-2">大资金投资者</h5>
                <p className="text-sm text-muted-foreground mb-2">资金量 &gt; 50万</p>
                <p className="text-sm">选择万1.5的低佣券商，年节省可观</p>
              </div>
              
              <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                <h5 className="font-semibold text-blue-700 mb-2">中等资金投资者</h5>
                <p className="text-sm text-muted-foreground mb-2">资金量 10-50万</p>
                <p className="text-sm">平衡费用和服务，选择万2至万2.5券商</p>
              </div>
              
              <div className="bg-orange-50 dark:bg-orange-950/20 p-4 rounded-lg">
                <h5 className="font-semibold text-orange-700 mb-2">小资金投资者</h5>
                <p className="text-sm text-muted-foreground mb-2">资金量 &lt; 10万</p>
                <p className="text-sm">重点关注服务质量和投资教育资源</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FeeComparison;