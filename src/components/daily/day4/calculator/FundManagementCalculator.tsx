/**
 * 资金管理计算器组件
 * 帮助用户进行资金配置、风险管理和投资规划
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calculator, 
  PieChart, 
  TrendingUp, 
  Shield, 
  AlertTriangle,
  DollarSign,
  Target,
  BarChart3
} from 'lucide-react';

/**
 * 资金配置接口定义
 */
interface FundAllocation {
  stocks: number;
  bonds: number;
  cash: number;
  other: number;
}

/**
 * 风险评估结果接口
 */
interface RiskAssessment {
  level: 'conservative' | 'moderate' | 'aggressive';
  score: number;
  description: string;
  recommendation: string;
}

/**
 * 投资计划接口
 */
interface InvestmentPlan {
  totalAmount: number;
  monthlyInvestment: number;
  targetReturn: number;
  timeHorizon: number;
  allocation: FundAllocation;
}

/**
 * 资金管理计算器组件
 * 提供资金配置、风险评估和投资规划功能
 * 
 * @returns {JSX.Element} 资金管理计算器组件
 */
export const FundManagementCalculator: React.FC = () => {
  const [totalFunds, setTotalFunds] = useState<number>(100000);
  const [riskTolerance, setRiskTolerance] = useState<number>(50);
  const [investmentGoal, setInvestmentGoal] = useState<number>(200000);
  const [timeHorizon, setTimeHorizon] = useState<number>(5);
  const [monthlyIncome, setMonthlyIncome] = useState<number>(10000);
  const [monthlyExpense, setMonthlyExpense] = useState<number>(6000);
  
  const [allocation, setAllocation] = useState<FundAllocation>({
    stocks: 60,
    bonds: 30,
    cash: 10,
    other: 0
  });

  const [riskAssessment, setRiskAssessment] = useState<RiskAssessment>({
    level: 'moderate',
    score: 50,
    description: '中等风险',
    recommendation: '建议均衡配置股票和债券'
  });

  /**
   * 根据风险承受能力计算推荐配置
   */
  const calculateRecommendedAllocation = (riskScore: number): FundAllocation => {
    if (riskScore <= 30) {
      // 保守型
      return { stocks: 20, bonds: 60, cash: 20, other: 0 };
    } else if (riskScore <= 70) {
      // 稳健型
      return { stocks: 50, bonds: 35, cash: 15, other: 0 };
    } else {
      // 激进型
      return { stocks: 80, bonds: 15, cash: 5, other: 0 };
    }
  };

  /**
   * 更新风险评估
   */
  useEffect(() => {
    let level: 'conservative' | 'moderate' | 'aggressive';
    let description: string;
    let recommendation: string;

    if (riskTolerance <= 30) {
      level = 'conservative';
      description = '保守型投资者';
      recommendation = '建议以债券和现金为主，少量配置优质股票';
    } else if (riskTolerance <= 70) {
      level = 'moderate';
      description = '稳健型投资者';
      recommendation = '建议股债均衡配置，适度承担风险';
    } else {
      level = 'aggressive';
      description = '激进型投资者';
      recommendation = '可以较多配置股票，追求更高收益';
    }

    setRiskAssessment({
      level,
      score: riskTolerance,
      description,
      recommendation
    });

    // 自动更新推荐配置
    const recommended = calculateRecommendedAllocation(riskTolerance);
    setAllocation(recommended);
  }, [riskTolerance]);

  /**
   * 计算预期收益
   */
  const calculateExpectedReturn = (): number => {
    const stockReturn = 0.08; // 股票预期年化收益8%
    const bondReturn = 0.04; // 债券预期年化收益4%
    const cashReturn = 0.02; // 现金预期年化收益2%
    const otherReturn = 0.06; // 其他投资预期年化收益6%

    return (
      (allocation.stocks / 100) * stockReturn +
      (allocation.bonds / 100) * bondReturn +
      (allocation.cash / 100) * cashReturn +
      (allocation.other / 100) * otherReturn
    );
  };

  /**
   * 计算投资计划
   */
  const calculateInvestmentPlan = (): InvestmentPlan => {
    const expectedReturn = calculateExpectedReturn();
    const monthlyInvestmentCapacity = monthlyIncome - monthlyExpense;
    
    return {
      totalAmount: totalFunds,
      monthlyInvestment: Math.max(0, monthlyInvestmentCapacity * 0.3), // 建议30%用于投资
      targetReturn: expectedReturn,
      timeHorizon,
      allocation
    };
  };

  /**
   * 计算复合收益
   */
  const calculateCompoundReturn = (principal: number, rate: number, years: number): number => {
    return principal * Math.pow(1 + rate, years);
  };

  /**
   * 更新配置比例
   */
  const updateAllocation = (type: keyof FundAllocation, value: number) => {
    const newAllocation = { ...allocation, [type]: value };
    
    // 确保总和为100%
    const total = Object.values(newAllocation).reduce((sum, val) => sum + val, 0);
    if (total <= 100) {
      setAllocation(newAllocation);
    }
  };

  /**
   * 重置为推荐配置
   */
  const resetToRecommended = () => {
    const recommended = calculateRecommendedAllocation(riskTolerance);
    setAllocation(recommended);
  };

  const investmentPlan = calculateInvestmentPlan();
  const expectedReturn = calculateExpectedReturn();
  const futureValue = calculateCompoundReturn(totalFunds, expectedReturn, timeHorizon);
  const totalAllocation = Object.values(allocation).reduce((sum, val) => sum + val, 0);

  return (
    <div className="space-y-6">
      <Tabs defaultValue="allocation" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="allocation">资产配置</TabsTrigger>
          <TabsTrigger value="planning">投资规划</TabsTrigger>
          <TabsTrigger value="analysis">收益分析</TabsTrigger>
        </TabsList>

        {/* 资产配置标签页 */}
        <TabsContent value="allocation" className="space-y-6">
          {/* 基础信息输入 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                基础信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="totalFunds">总资金（元）</Label>
                  <Input
                    id="totalFunds"
                    type="number"
                    value={totalFunds}
                    onChange={(e) => setTotalFunds(Number(e.target.value))}
                    placeholder="请输入总资金"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timeHorizon">投资期限（年）</Label>
                  <Input
                    id="timeHorizon"
                    type="number"
                    value={timeHorizon}
                    onChange={(e) => setTimeHorizon(Number(e.target.value))}
                    placeholder="请输入投资期限"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label>风险承受能力：{riskTolerance}%</Label>
                <Slider
                  value={[riskTolerance]}
                  onValueChange={(value) => setRiskTolerance(value[0])}
                  max={100}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>保守</span>
                  <span>稳健</span>
                  <span>激进</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 风险评估结果 */}
          <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-blue-700 dark:text-blue-300">
                      {riskAssessment.description}
                    </p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      风险评分：{riskAssessment.score}/100
                    </p>
                  </div>
                </div>
                <Badge variant="outline" className="border-blue-300 text-blue-700">
                  {riskAssessment.level.toUpperCase()}
                </Badge>
              </div>
              <p className="mt-3 text-sm text-blue-600 dark:text-blue-400">
                {riskAssessment.recommendation}
              </p>
            </CardContent>
          </Card>

          {/* 资产配置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                资产配置
                <Badge variant={totalAllocation === 100 ? 'default' : 'destructive'}>
                  {totalAllocation}%
                </Badge>
              </CardTitle>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={resetToRecommended}
                >
                  使用推荐配置
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>股票：{allocation.stocks}%</Label>
                  <Slider
                    value={[allocation.stocks]}
                    onValueChange={(value) => updateAllocation('stocks', value[0])}
                    max={100}
                    step={1}
                  />
                  <p className="text-xs text-muted-foreground">
                    金额：¥{((allocation.stocks / 100) * totalFunds).toLocaleString()}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label>债券：{allocation.bonds}%</Label>
                  <Slider
                    value={[allocation.bonds]}
                    onValueChange={(value) => updateAllocation('bonds', value[0])}
                    max={100}
                    step={1}
                  />
                  <p className="text-xs text-muted-foreground">
                    金额：¥{((allocation.bonds / 100) * totalFunds).toLocaleString()}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label>现金：{allocation.cash}%</Label>
                  <Slider
                    value={[allocation.cash]}
                    onValueChange={(value) => updateAllocation('cash', value[0])}
                    max={100}
                    step={1}
                  />
                  <p className="text-xs text-muted-foreground">
                    金额：¥{((allocation.cash / 100) * totalFunds).toLocaleString()}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label>其他：{allocation.other}%</Label>
                  <Slider
                    value={[allocation.other]}
                    onValueChange={(value) => updateAllocation('other', value[0])}
                    max={100}
                    step={1}
                  />
                  <p className="text-xs text-muted-foreground">
                    金额：¥{((allocation.other / 100) * totalFunds).toLocaleString()}
                  </p>
                </div>
              </div>
              
              {totalAllocation !== 100 && (
                <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <p className="text-sm text-yellow-700">
                    配置比例总和应为100%，当前为{totalAllocation}%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 投资规划标签页 */}
        <TabsContent value="planning" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                收支情况
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="monthlyIncome">月收入（元）</Label>
                  <Input
                    id="monthlyIncome"
                    type="number"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                    placeholder="请输入月收入"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="monthlyExpense">月支出（元）</Label>
                  <Input
                    id="monthlyExpense"
                    type="number"
                    value={monthlyExpense}
                    onChange={(e) => setMonthlyExpense(Number(e.target.value))}
                    placeholder="请输入月支出"
                  />
                </div>
              </div>
              
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-600">月结余</p>
                  <p className="text-lg font-semibold text-green-700">
                    ¥{(monthlyIncome - monthlyExpense).toLocaleString()}
                  </p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-600">建议投资</p>
                  <p className="text-lg font-semibold text-blue-700">
                    ¥{investmentPlan.monthlyInvestment.toLocaleString()}
                  </p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <p className="text-sm text-purple-600">投资比例</p>
                  <p className="text-lg font-semibold text-purple-700">
                    {((investmentPlan.monthlyInvestment / (monthlyIncome - monthlyExpense)) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                投资目标
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="investmentGoal">目标金额（元）</Label>
                <Input
                  id="investmentGoal"
                  type="number"
                  value={investmentGoal}
                  onChange={(e) => setInvestmentGoal(Number(e.target.value))}
                  placeholder="请输入投资目标"
                />
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="text-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <p className="text-sm text-orange-600">需要时间</p>
                  <p className="text-lg font-semibold text-orange-700">
                    {Math.ceil((investmentGoal - totalFunds) / (investmentPlan.monthlyInvestment * 12))} 年
                  </p>
                </div>
                <div className="text-center p-4 bg-teal-50 rounded-lg border border-teal-200">
                  <p className="text-sm text-teal-600">缺口金额</p>
                  <p className="text-lg font-semibold text-teal-700">
                    ¥{Math.max(0, investmentGoal - totalFunds).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 收益分析标签页 */}
        <TabsContent value="analysis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                收益预测
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm text-green-600">预期年化收益率</p>
                  <p className="text-lg font-semibold text-green-700">
                    {(expectedReturn * 100).toFixed(2)}%
                  </p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-600">{timeHorizon}年后价值</p>
                  <p className="text-lg font-semibold text-blue-700">
                    ¥{futureValue.toLocaleString()}
                  </p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <p className="text-sm text-purple-600">总收益</p>
                  <p className="text-lg font-semibold text-purple-700">
                    ¥{(futureValue - totalFunds).toLocaleString()}
                  </p>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium">各资产类别预期收益</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm">股票 ({allocation.stocks}%)</span>
                    <span className="text-sm font-medium">8.0% 年化</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm">债券 ({allocation.bonds}%)</span>
                    <span className="text-sm font-medium">4.0% 年化</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm">现金 ({allocation.cash}%)</span>
                    <span className="text-sm font-medium">2.0% 年化</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="text-sm">其他 ({allocation.other}%)</span>
                    <span className="text-sm font-medium">6.0% 年化</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
            <CardContent className="pt-6">
              <div className="space-y-3">
                <h4 className="font-medium text-yellow-700 dark:text-yellow-300 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  风险提示
                </h4>
                <ul className="space-y-2 text-sm text-yellow-600 dark:text-yellow-400">
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500 mt-0.5">•</span>
                    <span>以上收益预测仅供参考，实际收益可能存在差异</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500 mt-0.5">•</span>
                    <span>投资有风险，请根据自身情况谨慎决策</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500 mt-0.5">•</span>
                    <span>建议定期调整资产配置，适应市场变化</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-yellow-500 mt-0.5">•</span>
                    <span>保持充足的应急资金，避免过度投资</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};