/**
 * 股本结构计算器组件
 * 
 * 功能说明：
 * - 计算总股本、流通股本、限售股本的关系
 * - 分析股本结构对股票流动性的影响
 * - 计算各种市值指标和股本分类
 * 
 *
 * 
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { PieChart, BarChart3, Calculator, AlertTriangle } from 'lucide-react';

/**
 * 股本结构分析结果接口
 */
interface EquityStructureResult {
  totalShares: number;
  circulatingShares: number;
  restrictedShares: number;
  stockPrice: number;
  totalMarketCap: number;
  circulatingMarketCap: number;
  circulatingRatio: number;
  restrictedRatio: number;
  stockCategory: 'small' | 'medium' | 'large';
  liquidityLevel: 'low' | 'medium' | 'high';
  analysis: string;
  risks: string[];
  advantages: string[];
}

/**
 * 股本结构计算器组件
 * 
 * @returns {JSX.Element} 股本结构计算器组件
 */
export const EquityStructureCalculator: React.FC = () => {
  const [totalShares, setTotalShares] = useState('');
  const [circulatingShares, setCirculatingShares] = useState('');
  const [stockPrice, setStockPrice] = useState('');
  const [result, setResult] = useState<EquityStructureResult | null>(null);

  /**
   * 计算股本结构
   * 根据输入的股本数据进行结构分析
   */
  const calculateStructure = () => {
    if (!totalShares || !circulatingShares || !stockPrice) {
      return;
    }

    const total = parseFloat(totalShares);
    const circulating = parseFloat(circulatingShares);
    const price = parseFloat(stockPrice);

    // 验证数据合理性
    if (circulating > total) {
      alert('流通股本不能大于总股本');
      return;
    }

    const restricted = total - circulating;
    const totalMarketCap = total * price;
    const circulatingMarketCap = circulating * price;
    const circulatingRatio = (circulating / total) * 100;
    const restrictedRatio = (restricted / total) * 100;

    // 判断股票类别（以亿股为单位）
    let stockCategory: 'small' | 'medium' | 'large';
    const totalInYi = total / 100000000; // 转换为亿股
    
    if (totalInYi < 3) {
      stockCategory = 'small';
    } else if (totalInYi < 10) {
      stockCategory = 'medium';
    } else {
      stockCategory = 'large';
    }

    // 判断流动性水平
    let liquidityLevel: 'low' | 'medium' | 'high';
    if (circulatingRatio < 30) {
      liquidityLevel = 'low';
    } else if (circulatingRatio < 70) {
      liquidityLevel = 'medium';
    } else {
      liquidityLevel = 'high';
    }

    // 生成分析结果
    let analysis: string;
    let risks: string[] = [];
    let advantages: string[] = [];

    if (circulatingRatio < 30) {
      analysis = '流通股比例较低，股票流动性有限，适合长期投资者，但可能面临较大的价格波动。';
      risks = [
        '流动性不足，买卖可能存在困难',
        '价格波动可能较大',
        '机构投资者参与度可能较低',
        '未来解禁压力需要关注'
      ];
      advantages = [
        '股权结构相对稳定',
        '控制权集中，决策效率高',
        '适合长期价值投资',
        '抗恶意收购能力强'
      ];
    } else if (circulatingRatio < 70) {
      analysis = '流通股比例适中，股票具有一定的流动性，股权结构相对平衡，适合多种投资策略。';
      risks = [
        '需要关注限售股解禁时间',
        '股权结构可能发生变化',
        '市场波动影响相对明显'
      ];
      advantages = [
        '流动性较好，便于买卖',
        '股权结构相对平衡',
        '机构投资者参与度适中',
        '价格发现机制较为有效'
      ];
    } else {
      analysis = '流通股比例较高，股票流动性良好，市场化程度高，价格发现机制有效。';
      risks = [
        '股价波动可能受市场情绪影响较大',
        '控制权相对分散',
        '可能面临恶意收购风险'
      ];
      advantages = [
        '流动性充足，交易便利',
        '价格发现机制有效',
        '机构投资者参与度高',
        '市场化程度高'
      ];
    }

    const calculationResult: EquityStructureResult = {
      totalShares: total,
      circulatingShares: circulating,
      restrictedShares: restricted,
      stockPrice: price,
      totalMarketCap,
      circulatingMarketCap,
      circulatingRatio,
      restrictedRatio,
      stockCategory,
      liquidityLevel,
      analysis,
      risks,
      advantages
    };

    setResult(calculationResult);
  };

  /**
   * 重置计算结果
   */
  const resetCalculation = () => {
    setResult(null);
    setTotalShares('');
    setCirculatingShares('');
    setStockPrice('');
  };

  /**
   * 自动计算限售股本
   */
  useEffect(() => {
    if (totalShares && circulatingShares) {
      const total = parseFloat(totalShares);
      const circulating = parseFloat(circulatingShares);
      if (circulating <= total) {
        // 自动更新限售股本显示
      }
    }
  }, [totalShares, circulatingShares]);

  /**
   * 格式化数字显示
   */
  const formatNumber = (num: number, unit: string = '') => {
    if (num >= 100000000) {
      return `${(num / 100000000).toFixed(2)}亿${unit}`;
    } else if (num >= 10000) {
      return `${(num / 10000).toFixed(2)}万${unit}`;
    } else {
      return `${num.toFixed(2)}${unit}`;
    }
  };

  /**
   * 获取股票类别文本
   */
  const getStockCategoryText = (category: string) => {
    switch (category) {
      case 'small':
        return '小盘股';
      case 'medium':
        return '中盘股';
      case 'large':
        return '大盘股';
      default:
        return '未知';
    }
  };

  /**
   * 获取流动性水平文本
   */
  const getLiquidityLevelText = (level: string) => {
    switch (level) {
      case 'low':
        return '流动性较低';
      case 'medium':
        return '流动性适中';
      case 'high':
        return '流动性良好';
      default:
        return '未知';
    }
  };

  /**
   * 获取流动性水平颜色
   */
  const getLiquidityLevelColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* 输入区域 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            股本结构计算器
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            输入股本数据，分析股本结构和流动性特征
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">总股本（万股）</label>
              <Input
                type="number"
                placeholder="如：100000"
                value={totalShares}
                onChange={(e) => setTotalShares(e.target.value)}
                min="0"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">流通股本（万股）</label>
              <Input
                type="number"
                placeholder="如：80000"
                value={circulatingShares}
                onChange={(e) => setCirculatingShares(e.target.value)}
                min="0"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">股价（元）</label>
              <Input
                type="number"
                placeholder="如：25.50"
                value={stockPrice}
                onChange={(e) => setStockPrice(e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
          </div>

          {/* 限售股本显示 */}
          {totalShares && circulatingShares && (
            <div className="p-3 bg-muted rounded-lg">
              <div className="text-sm">
                <strong>限售股本：</strong>
                {formatNumber((parseFloat(totalShares) - parseFloat(circulatingShares)) * 10000, '股')}
                （{((parseFloat(totalShares) - parseFloat(circulatingShares)) / parseFloat(totalShares) * 100).toFixed(1)}%）
              </div>
            </div>
          )}
          
          <div className="flex gap-2">
            <Button 
              onClick={calculateStructure}
              disabled={!totalShares || !circulatingShares || !stockPrice}
              className="flex-1"
            >
              计算分析
            </Button>
            <Button variant="outline" onClick={resetCalculation}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 计算结果 */}
      {result && (
        <div className="space-y-6">
          {/* 基本指标 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                股本结构分析
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 股本构成可视化 */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">股本构成</span>
                  <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-blue-500 rounded"></div>
                      <span>流通股</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-red-500 rounded"></div>
                      <span>限售股</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Progress value={result.circulatingRatio} className="h-6">
                    <div className="h-full bg-blue-500 rounded-l" style={{width: `${result.circulatingRatio}%`}}></div>
                  </Progress>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>流通股：{result.circulatingRatio.toFixed(1)}%</span>
                    <span>限售股：{result.restrictedRatio.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              {/* 关键指标 */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-lg font-bold text-blue-600">
                    {formatNumber(result.totalShares * 10000, '股')}
                  </div>
                  <div className="text-sm text-muted-foreground">总股本</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {formatNumber(result.circulatingShares * 10000, '股')}
                  </div>
                  <div className="text-sm text-muted-foreground">流通股本</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-lg font-bold text-purple-600">
                    {formatNumber(result.totalMarketCap, '元')}
                  </div>
                  <div className="text-sm text-muted-foreground">总市值</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-lg font-bold text-orange-600">
                    {formatNumber(result.circulatingMarketCap, '元')}
                  </div>
                  <div className="text-sm text-muted-foreground">流通市值</div>
                </div>
              </div>

              {/* 分类标签 */}
              <div className="flex gap-2 flex-wrap">
                <Badge variant="outline">
                  {getStockCategoryText(result.stockCategory)}
                </Badge>
                <Badge className={getLiquidityLevelColor(result.liquidityLevel)}>
                  {getLiquidityLevelText(result.liquidityLevel)}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* 分析结果 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                结构分析
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm">{result.analysis}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 优势分析 */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-green-700">✅ 结构优势</h4>
                  <ul className="space-y-2">
                    {result.advantages.map((advantage, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                        {advantage}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 风险提示 */}
                <div className="space-y-3">
                  <h4 className="font-semibold text-red-700 flex items-center gap-1">
                    <AlertTriangle className="h-4 w-4" />
                    风险提示
                  </h4>
                  <ul className="space-y-2">
                    {result.risks.map((risk, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                        {risk}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 知识提示 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">📊 股本结构知识</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <strong>总股本：</strong>公司发行的全部股票数量，包括流通股和限售股。
          </div>
          <div>
            <strong>流通股本：</strong>可以在二级市场自由买卖的股票数量，直接影响股票流动性。
          </div>
          <div>
            <strong>限售股：</strong>在一定期限内不能流通的股票，解禁时可能对股价产生影响。
          </div>
          <div>
            <strong>投资建议：</strong>关注股本结构变化，特别是限售股解禁时间表，合理评估流动性风险。
          </div>
        </CardContent>
      </Card>
    </div>
  );
};