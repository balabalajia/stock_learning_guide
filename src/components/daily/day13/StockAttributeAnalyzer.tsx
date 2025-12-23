/**
 * 股票属性分析器组件
 * 
 * 功能说明：
 * - 输入股票代码和当前价格，分析股票的基本属性
 * - 展示面值、发行价、市价的关系和意义
 * - 提供股票属性的详细解释和投资建议
 * 
 *
 * 
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, TrendingUp, Info } from 'lucide-react';

/**
 * 股票属性分析结果接口
 */
interface StockAttributeResult {
  code: string;
  currentPrice: number;
  parValue: number;
  issuePrice: number;
  premium: number;
  priceType: 'undervalued' | 'fair' | 'overvalued';
  analysis: string;
  suggestions: string[];
}

/**
 * 股票属性分析器组件
 * 
 * @returns {JSX.Element} 股票属性分析器组件
 */
export const StockAttributeAnalyzer: React.FC = () => {
  const [stockCode, setStockCode] = useState('');
  const [currentPrice, setCurrentPrice] = useState('');
  const [issuePrice, setIssuePrice] = useState('');
  const [result, setResult] = useState<StockAttributeResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  /**
   * 分析股票属性
   * 根据输入的股票信息进行属性分析
   */
  const analyzeStock = () => {
    if (!stockCode || !currentPrice || !issuePrice) {
      return;
    }

    setIsAnalyzing(true);
    
    // 模拟分析过程
    setTimeout(() => {
      const price = parseFloat(currentPrice);
      const issue = parseFloat(issuePrice);
      const parValue = 1; // A股面值统一为1元
      const premium = issue - parValue;
      
      // 判断价格类型
      let priceType: 'undervalued' | 'fair' | 'overvalued';
      let analysis: string;
      let suggestions: string[];
      
      const priceRatio = price / issue;
      
      if (priceRatio < 0.8) {
        priceType = 'undervalued';
        analysis = '当前股价相对发行价有较大折扣，可能存在投资机会，但需要分析基本面原因。';
        suggestions = [
          '深入研究公司基本面变化',
          '关注行业发展趋势',
          '评估市场情绪影响',
          '考虑分批建仓策略'
        ];
      } else if (priceRatio <= 1.5) {
        priceType = 'fair';
        analysis = '当前股价相对发行价处于合理区间，反映了公司的成长价值。';
        suggestions = [
          '持续关注公司业绩表现',
          '对比同行业估值水平',
          '关注重大事件影响',
          '制定合理的投资计划'
        ];
      } else {
        priceType = 'overvalued';
        analysis = '当前股价相对发行价有较大溢价，投资需要谨慎评估风险。';
        suggestions = [
          '评估高估值的合理性',
          '关注业绩是否支撑估值',
          '注意市场风险偏好变化',
          '考虑适当的风险控制'
        ];
      }

      const analysisResult: StockAttributeResult = {
        code: stockCode,
        currentPrice: price,
        parValue,
        issuePrice: issue,
        premium,
        priceType,
        analysis,
        suggestions
      };

      setResult(analysisResult);
      setIsAnalyzing(false);
    }, 1000);
  };

  /**
   * 重置分析结果
   */
  const resetAnalysis = () => {
    setResult(null);
    setStockCode('');
    setCurrentPrice('');
    setIssuePrice('');
  };

  /**
   * 获取价格类型对应的颜色
   */
  const getPriceTypeColor = (type: string) => {
    switch (type) {
      case 'undervalued':
        return 'bg-green-100 text-green-800';
      case 'fair':
        return 'bg-blue-100 text-blue-800';
      case 'overvalued':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取价格类型对应的文本
   */
  const getPriceTypeText = (type: string) => {
    switch (type) {
      case 'undervalued':
        return '相对低估';
      case 'fair':
        return '估值合理';
      case 'overvalued':
        return '相对高估';
      default:
        return '未知';
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* 输入区域 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            股票属性分析器
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            输入股票信息，分析面值、发行价、市价的关系和投资价值
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">股票代码</label>
              <Input
                placeholder="如：000001"
                value={stockCode}
                onChange={(e) => setStockCode(e.target.value)}
                maxLength={6}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">当前股价（元）</label>
              <Input
                type="number"
                placeholder="如：25.50"
                value={currentPrice}
                onChange={(e) => setCurrentPrice(e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">发行价（元）</label>
              <Input
                type="number"
                placeholder="如：15.00"
                value={issuePrice}
                onChange={(e) => setIssuePrice(e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button 
              onClick={analyzeStock}
              disabled={!stockCode || !currentPrice || !issuePrice || isAnalyzing}
              className="flex-1"
            >
              {isAnalyzing ? '分析中...' : '开始分析'}
            </Button>
            <Button variant="outline" onClick={resetAnalysis}>
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 分析结果 */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              分析结果：{result.code}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 基本属性对比 */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-blue-600">¥1.00</div>
                <div className="text-sm text-muted-foreground">面值</div>
                <div className="text-xs mt-1">法定票面价值</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  ¥{result.issuePrice.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">发行价</div>
                <div className="text-xs mt-1">IPO定价</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  ¥{result.currentPrice.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">当前市价</div>
                <div className="text-xs mt-1">实时交易价格</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  ¥{result.premium.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">发行溢价</div>
                <div className="text-xs mt-1">发行价-面值</div>
              </div>
            </div>

            {/* 价格分析 */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h4 className="font-semibold">价格分析</h4>
                <Badge className={getPriceTypeColor(result.priceType)}>
                  {getPriceTypeText(result.priceType)}
                </Badge>
              </div>
              
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm">{result.analysis}</p>
              </div>

              <div className="space-y-2">
                <h5 className="font-medium">投资建议</h5>
                <ul className="space-y-1">
                  {result.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <AlertCircle className="h-4 w-4 mt-0.5 text-blue-500 flex-shrink-0" />
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 计算说明 */}
            <div className="border-t pt-4">
              <h4 className="font-semibold mb-2">计算说明</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>发行溢价率：</strong>
                  {((result.premium / result.parValue) * 100).toFixed(1)}%
                </div>
                <div>
                  <strong>市价/发行价：</strong>
                  {(result.currentPrice / result.issuePrice).toFixed(2)}倍
                </div>
                <div>
                  <strong>市价/面值：</strong>
                  {(result.currentPrice / result.parValue).toFixed(2)}倍
                </div>
                <div>
                  <strong>相对发行价涨跌：</strong>
                  {((result.currentPrice - result.issuePrice) / result.issuePrice * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 知识提示 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">💡 知识要点</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <strong>面值：</strong>股票票面标明的金额，A股统一为1元，主要用于法律和会计核算。
          </div>
          <div>
            <strong>发行价：</strong>公司IPO时确定的每股价格，通常高于面值，反映公司的初始估值。
          </div>
          <div>
            <strong>市价：</strong>股票在二级市场的实时交易价格，由供求关系决定，反映市场对公司价值的认知。
          </div>
          <div>
            <strong>投资提示：</strong>股票投资应综合考虑公司基本面、行业前景、市场环境等多个因素，不能仅凭价格高低判断投资价值。
          </div>
        </CardContent>
      </Card>
    </div>
  );
};