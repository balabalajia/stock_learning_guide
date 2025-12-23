/**
 * PB计算器组件
 * 
 * 功能说明：
 * - 计算基础市净率（PB = 股价 ÷ 每股净资产）
 * - 计算总市值与净资产比率
 * - 提供详细的计算过程和结果解释
 * - 支持不同输入方式的PB计算
 * 
 * 教学目标：
 * - 理解市净率的计算方法和经济含义
 * - 掌握PB指标的实际应用
 * - 学会分析PB的合理性
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, TrendingUp, BarChart3, Info, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * PB计算结果接口
 */
interface PBResult {
  pb: number;
  marketValue: number;
  netAssets: number;
  isValid: boolean;
  analysis: string;
  riskLevel: 'low' | 'medium' | 'high';
  recommendation: string;
}

/**
 * 行业PB参考范围
 */
const industryPBRanges = {
  '银行': { min: 0.8, max: 2.0, optimal: 1.2 },
  '房地产': { min: 1.0, max: 3.0, optimal: 1.8 },
  '保险': { min: 1.0, max: 2.5, optimal: 1.5 },
  '公用事业': { min: 1.2, max: 2.5, optimal: 1.8 },
  '制造业': { min: 1.5, max: 4.0, optimal: 2.5 },
  '零售业': { min: 2.0, max: 5.0, optimal: 3.0 },
  '科技': { min: 2.0, max: 8.0, optimal: 4.0 },
  '医药': { min: 3.0, max: 10.0, optimal: 5.0 }
};

/**
 * PB计算器主组件
 */
export const PBCalculator: React.FC = () => {
  // 基础数据状态
  const [stockPrice, setStockPrice] = useState<string>('');
  const [bookValuePerShare, setBookValuePerShare] = useState<string>('');
  const [totalShares, setTotalShares] = useState<string>('');
  const [totalNetAssets, setTotalNetAssets] = useState<string>('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('银行');

  // 计算结果状态
  const [result, setResult] = useState<PBResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('basic');

  /**
   * 计算PB指标
   * 根据输入的数据计算市净率
   */
  const calculatePB = useCallback(() => {
    const price = parseFloat(stockPrice);
    const bookValue = parseFloat(bookValuePerShare);

    // 数据验证
    if (isNaN(price) || price <= 0) {
      alert('请输入有效的股票价格');
      return;
    }

    if (isNaN(bookValue) || bookValue <= 0) {
      alert('请输入有效的每股净资产');
      return;
    }

    // 计算PB
    const pb = price / bookValue;
    const shares = parseFloat(totalShares) || 0;
    const marketValue = shares > 0 ? price * shares : 0;
    const netAssets = shares > 0 ? bookValue * shares : 0;

    // 获取行业参考范围
    const industryRange = industryPBRanges[selectedIndustry as keyof typeof industryPBRanges];
    
    // 分析PB水平
    let analysis = '';
    let riskLevel: 'low' | 'medium' | 'high' = 'medium';
    let recommendation = '';

    if (pb < 1) {
      analysis = `PB=${pb.toFixed(2)}倍，股价低于净资产，属于破净股。可能存在投资机会，但需要分析破净原因。`;
      riskLevel = 'high';
      recommendation = '谨慎分析破净原因，关注资产质量和盈利能力';
    } else if (pb >= industryRange.min && pb <= industryRange.max) {
      analysis = `PB=${pb.toFixed(2)}倍，处于${selectedIndustry}行业合理估值范围内（${industryRange.min}-${industryRange.max}倍）。`;
      riskLevel = pb <= industryRange.optimal ? 'low' : 'medium';
      recommendation = pb <= industryRange.optimal ? '估值合理，可以考虑投资' : '估值适中，需结合其他指标分析';
    } else if (pb > industryRange.max) {
      analysis = `PB=${pb.toFixed(2)}倍，高于${selectedIndustry}行业合理范围（${industryRange.min}-${industryRange.max}倍），估值偏高。`;
      riskLevel = 'high';
      recommendation = '估值偏高，投资风险较大，建议谨慎';
    } else {
      analysis = `PB=${pb.toFixed(2)}倍，低于${selectedIndustry}行业合理范围，可能被低估。`;
      riskLevel = 'low';
      recommendation = '可能存在投资机会，建议深入分析';
    }

    setResult({
      pb,
      marketValue,
      netAssets,
      isValid: true,
      analysis,
      riskLevel,
      recommendation
    });
  }, [stockPrice, bookValuePerShare, totalShares, selectedIndustry]);

  /**
   * 通过总市值计算PB
   */
  const calculatePBByMarketValue = useCallback(() => {
    const marketVal = parseFloat(stockPrice); // 这里复用stockPrice字段作为总市值
    const netAssets = parseFloat(totalNetAssets);

    if (isNaN(marketVal) || marketVal <= 0) {
      alert('请输入有效的总市值');
      return;
    }

    if (isNaN(netAssets) || netAssets <= 0) {
      alert('请输入有效的净资产总额');
      return;
    }

    const pb = marketVal / netAssets;
    const industryRange = industryPBRanges[selectedIndustry as keyof typeof industryPBRanges];
    
    let analysis = `通过总市值计算：PB = ${marketVal.toFixed(2)}亿 ÷ ${netAssets.toFixed(2)}亿 = ${pb.toFixed(2)}倍`;
    let riskLevel: 'low' | 'medium' | 'high' = 'medium';
    let recommendation = '';

    if (pb >= industryRange.min && pb <= industryRange.max) {
      analysis += `，处于${selectedIndustry}行业合理范围内。`;
      riskLevel = 'low';
      recommendation = '估值水平合理';
    } else if (pb > industryRange.max) {
      analysis += `，高于行业合理范围，估值偏高。`;
      riskLevel = 'high';
      recommendation = '估值偏高，需谨慎投资';
    } else {
      analysis += `，低于行业合理范围，可能被低估。`;
      riskLevel = 'low';
      recommendation = '可能存在投资机会';
    }

    setResult({
      pb,
      marketValue: marketVal,
      netAssets,
      isValid: true,
      analysis,
      riskLevel,
      recommendation
    });
  }, [stockPrice, totalNetAssets, selectedIndustry]);

  /**
   * 重置计算器
   */
  const resetCalculator = () => {
    setStockPrice('');
    setBookValuePerShare('');
    setTotalShares('');
    setTotalNetAssets('');
    setResult(null);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          市净率（PB）计算器
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="basic">基础计算</TabsTrigger>
            <TabsTrigger value="market-value">市值计算</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock-price">股票价格（元）</Label>
                <Input
                  id="stock-price"
                  type="number"
                  placeholder="如：15.50"
                  value={stockPrice}
                  onChange={(e) => setStockPrice(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="book-value">每股净资产（元）</Label>
                <Input
                  id="book-value"
                  type="number"
                  placeholder="如：12.30"
                  value={bookValuePerShare}
                  onChange={(e) => setBookValuePerShare(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="total-shares">总股本（亿股，可选）</Label>
                <Input
                  id="total-shares"
                  type="number"
                  placeholder="如：10.5"
                  value={totalShares}
                  onChange={(e) => setTotalShares(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="industry">所属行业</Label>
                <select
                  id="industry"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={selectedIndustry}
                  onChange={(e) => setSelectedIndustry(e.target.value)}
                >
                  {Object.keys(industryPBRanges).map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={calculatePB} className="flex-1">
                <Calculator className="h-4 w-4 mr-2" />
                计算PB
              </Button>
              <Button variant="outline" onClick={resetCalculator}>
                重置
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="market-value" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="market-value">总市值（亿元）</Label>
                <Input
                  id="market-value"
                  type="number"
                  placeholder="如：150.5"
                  value={stockPrice}
                  onChange={(e) => setStockPrice(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="net-assets">净资产总额（亿元）</Label>
                <Input
                  id="net-assets"
                  type="number"
                  placeholder="如：120.8"
                  value={totalNetAssets}
                  onChange={(e) => setTotalNetAssets(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="industry-mv">所属行业</Label>
                <select
                  id="industry-mv"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  value={selectedIndustry}
                  onChange={(e) => setSelectedIndustry(e.target.value)}
                >
                  {Object.keys(industryPBRanges).map(industry => (
                    <option key={industry} value={industry}>{industry}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={calculatePBByMarketValue} className="flex-1">
                <BarChart3 className="h-4 w-4 mr-2" />
                计算PB
              </Button>
              <Button variant="outline" onClick={resetCalculator}>
                重置
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {result && (
          <div className="mt-6 space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                计算结果
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="text-center p-3 bg-background rounded border">
                  <div className="text-2xl font-bold text-primary">{result.pb.toFixed(2)}倍</div>
                  <div className="text-muted-foreground">市净率（PB）</div>
                </div>
                {result.marketValue > 0 && (
                  <div className="text-center p-3 bg-background rounded border">
                    <div className="text-lg font-semibold">{result.marketValue.toFixed(2)}亿</div>
                    <div className="text-muted-foreground">总市值</div>
                  </div>
                )}
                {result.netAssets > 0 && (
                  <div className="text-center p-3 bg-background rounded border">
                    <div className="text-lg font-semibold">{result.netAssets.toFixed(2)}亿</div>
                    <div className="text-muted-foreground">净资产总额</div>
                  </div>
                )}
              </div>
            </div>

            <div className={cn(
              "p-4 rounded-lg border-l-4",
              result.riskLevel === 'low' && "bg-green-50 border-green-500",
              result.riskLevel === 'medium' && "bg-yellow-50 border-yellow-500",
              result.riskLevel === 'high' && "bg-red-50 border-red-500"
            )}>
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <Info className="h-4 w-4" />
                分析结果
              </h4>
              <p className="text-sm mb-2">{result.analysis}</p>
              <div className="flex items-center gap-2 text-sm">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">投资建议：</span>
                <span>{result.recommendation}</span>
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold mb-2">行业PB参考范围</h4>
              <div className="text-sm">
                <p><strong>{selectedIndustry}行业：</strong></p>
                <p>• 合理范围：{industryPBRanges[selectedIndustry as keyof typeof industryPBRanges].min} - {industryPBRanges[selectedIndustry as keyof typeof industryPBRanges].max}倍</p>
                <p>• 理想水平：{industryPBRanges[selectedIndustry as keyof typeof industryPBRanges].optimal}倍左右</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};