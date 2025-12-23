/**
 * 价格形态分析器组件
 * 分析开盘价、收盘价、最高价、最低价的关系
 * 提供K线形态识别和价格行为分析功能
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, BarChart3, AlertTriangle, Target, Lightbulb } from 'lucide-react';

/**
 * 四价数据接口
 */
interface FourPriceData {
  open: number;    // 开盘价
  close: number;   // 收盘价
  high: number;    // 最高价
  low: number;     // 最低价
}

/**
 * K线形态类型枚举
 */
enum CandlePattern {
  DOJI = 'doji',                    // 十字星
  HAMMER = 'hammer',                // 锤子线
  HANGING_MAN = 'hanging_man',      // 上吊线
  SHOOTING_STAR = 'shooting_star',  // 流星线
  MARUBOZU_BULL = 'marubozu_bull',  // 大阳线
  MARUBOZU_BEAR = 'marubozu_bear',  // 大阴线
  SPINNING_TOP = 'spinning_top',    // 陀螺线
  NORMAL_BULL = 'normal_bull',      // 普通阳线
  NORMAL_BEAR = 'normal_bear'       // 普通阴线
}

/**
 * 价格形态分析结果接口
 */
interface PricePatternResult {
  // 基础指标
  priceChange: number;              // 涨跌额
  priceChangePercent: number;       // 涨跌幅
  amplitude: number;                // 振幅
  
  // K线形态
  candlePattern: CandlePattern;     // K线形态
  patternName: string;              // 形态名称
  patternDescription: string;       // 形态描述
  
  // 技术指标
  bodySize: number;                 // 实体大小
  upperShadow: number;              // 上影线长度
  lowerShadow: number;              // 下影线长度
  bodyRatio: number;                // 实体占比
  
  // 市场含义
  marketSignal: 'bullish' | 'bearish' | 'neutral';  // 市场信号
  strength: 'strong' | 'medium' | 'weak';           // 信号强度
  reliability: number;              // 可靠性评分（0-100）
  
  // 分析建议
  analysis: string[];               // 分析要点
  suggestions: string[];            // 操作建议
}

/**
 * 价格形态分析器组件
 * 提供专业的K线形态识别和价格行为分析
 */
export const PricePatternAnalyzer: React.FC = () => {
  // 四价数据状态
  const [priceData, setPriceData] = useState<FourPriceData>({
    open: 20.00,
    close: 20.50,
    high: 20.80,
    low: 19.90
  });

  // 分析结果状态
  const [analysisResult, setAnalysisResult] = useState<PricePatternResult | null>(null);

  // 输入验证状态
  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * 验证四价数据的合理性
   * 
   * @param data - 四价数据
   * @returns 验证结果和错误信息
   */
  const validatePriceData = useCallback((data: FourPriceData): { isValid: boolean; errors: Record<string, string> } => {
    const newErrors: Record<string, string> = {};

    // 检查价格是否为正数
    if (data.open <= 0) newErrors.open = '开盘价必须大于0';
    if (data.close <= 0) newErrors.close = '收盘价必须大于0';
    if (data.high <= 0) newErrors.high = '最高价必须大于0';
    if (data.low <= 0) newErrors.low = '最低价必须大于0';

    // 检查最高价和最低价的关系
    if (data.high < data.low) {
      newErrors.high = '最高价不能低于最低价';
      newErrors.low = '最低价不能高于最高价';
    }

    // 检查开盘价是否在合理范围内
    if (data.open > data.high) newErrors.open = '开盘价不能高于最高价';
    if (data.open < data.low) newErrors.open = '开盘价不能低于最低价';

    // 检查收盘价是否在合理范围内
    if (data.close > data.high) newErrors.close = '收盘价不能高于最高价';
    if (data.close < data.low) newErrors.close = '收盘价不能低于最低价';

    return {
      isValid: Object.keys(newErrors).length === 0,
      errors: newErrors
    };
  }, []);

  /**
   * 识别K线形态
   * 
   * @param data - 四价数据
   * @returns K线形态类型
   */
  const identifyCandlePattern = useCallback((data: FourPriceData): CandlePattern => {
    const { open, close, high, low } = data;
    
    // 计算实体大小和影线长度
    const bodySize = Math.abs(close - open);
    const totalRange = high - low;
    const upperShadow = high - Math.max(open, close);
    const lowerShadow = Math.min(open, close) - low;
    
    // 计算比例
    const bodyRatio = totalRange > 0 ? bodySize / totalRange : 0;
    const upperShadowRatio = totalRange > 0 ? upperShadow / totalRange : 0;
    const lowerShadowRatio = totalRange > 0 ? lowerShadow / totalRange : 0;

    // 十字星：实体很小
    if (bodyRatio < 0.1) {
      return CandlePattern.DOJI;
    }

    // 陀螺线：实体小，上下影线都较长
    if (bodyRatio < 0.3 && upperShadowRatio > 0.2 && lowerShadowRatio > 0.2) {
      return CandlePattern.SPINNING_TOP;
    }

    // 锤子线/上吊线：实体在上部，下影线很长
    if (lowerShadowRatio > 0.5 && upperShadowRatio < 0.1) {
      return close > open ? CandlePattern.HAMMER : CandlePattern.HANGING_MAN;
    }

    // 流星线：实体在下部，上影线很长
    if (upperShadowRatio > 0.5 && lowerShadowRatio < 0.1) {
      return CandlePattern.SHOOTING_STAR;
    }

    // 大阳线/大阴线：实体很大，影线很短
    if (bodyRatio > 0.8) {
      return close > open ? CandlePattern.MARUBOZU_BULL : CandlePattern.MARUBOZU_BEAR;
    }

    // 普通阳线/阴线
    return close > open ? CandlePattern.NORMAL_BULL : CandlePattern.NORMAL_BEAR;
  }, []);

  /**
   * 获取形态信息
   * 
   * @param pattern - K线形态
   * @returns 形态名称和描述
   */
  const getPatternInfo = useCallback((pattern: CandlePattern): { name: string; description: string } => {
    const patternMap = {
      [CandlePattern.DOJI]: {
        name: '十字星',
        description: '开盘价与收盘价几乎相等，表示多空力量平衡，市场犹豫不决'
      },
      [CandlePattern.HAMMER]: {
        name: '锤子线',
        description: '实体较小且位于上部，下影线很长，通常出现在下跌趋势末期，是看涨信号'
      },
      [CandlePattern.HANGING_MAN]: {
        name: '上吊线',
        description: '实体较小且位于上部，下影线很长，通常出现在上涨趋势末期，是看跌信号'
      },
      [CandlePattern.SHOOTING_STAR]: {
        name: '流星线',
        description: '实体较小且位于下部，上影线很长，通常是看跌信号，表示上涨乏力'
      },
      [CandlePattern.MARUBOZU_BULL]: {
        name: '大阳线',
        description: '实体很大，几乎没有影线，表示强烈的看涨情绪和买盘力量'
      },
      [CandlePattern.MARUBOZU_BEAR]: {
        name: '大阴线',
        description: '实体很大，几乎没有影线，表示强烈的看跌情绪和卖盘压力'
      },
      [CandlePattern.SPINNING_TOP]: {
        name: '陀螺线',
        description: '实体较小，上下影线都较长，表示市场不确定性较大，多空争夺激烈'
      },
      [CandlePattern.NORMAL_BULL]: {
        name: '普通阳线',
        description: '收盘价高于开盘价，表示当日买盘占优，价格上涨'
      },
      [CandlePattern.NORMAL_BEAR]: {
        name: '普通阴线',
        description: '收盘价低于开盘价，表示当日卖盘占优，价格下跌'
      }
    };

    return patternMap[pattern];
  }, []);

  /**
   * 分析价格形态
   * 
   * @param data - 四价数据
   * @returns 完整的价格形态分析结果
   */
  const analyzePricePattern = useCallback((data: FourPriceData): PricePatternResult => {
    const { open, close, high, low } = data;
    
    // 基础指标计算
    const priceChange = close - open;
    const priceChangePercent = (priceChange / open) * 100;
    const amplitude = ((high - low) / open) * 100;
    
    // K线形态识别
    const candlePattern = identifyCandlePattern(data);
    const patternInfo = getPatternInfo(candlePattern);
    
    // 技术指标计算
    const bodySize = Math.abs(close - open);
    const totalRange = high - low;
    const upperShadow = high - Math.max(open, close);
    const lowerShadow = Math.min(open, close) - low;
    const bodyRatio = totalRange > 0 ? (bodySize / totalRange) * 100 : 0;
    
    // 市场信号判断
    let marketSignal: 'bullish' | 'bearish' | 'neutral' = 'neutral';
    let strength: 'strong' | 'medium' | 'weak' = 'weak';
    let reliability = 50;
    
    // 根据形态判断市场信号
    switch (candlePattern) {
      case CandlePattern.MARUBOZU_BULL:
        marketSignal = 'bullish';
        strength = 'strong';
        reliability = 85;
        break;
      case CandlePattern.MARUBOZU_BEAR:
        marketSignal = 'bearish';
        strength = 'strong';
        reliability = 85;
        break;
      case CandlePattern.HAMMER:
        marketSignal = 'bullish';
        strength = 'medium';
        reliability = 70;
        break;
      case CandlePattern.HANGING_MAN:
      case CandlePattern.SHOOTING_STAR:
        marketSignal = 'bearish';
        strength = 'medium';
        reliability = 70;
        break;
      case CandlePattern.NORMAL_BULL:
        marketSignal = 'bullish';
        strength = bodyRatio > 60 ? 'medium' : 'weak';
        reliability = 60;
        break;
      case CandlePattern.NORMAL_BEAR:
        marketSignal = 'bearish';
        strength = bodyRatio > 60 ? 'medium' : 'weak';
        reliability = 60;
        break;
      default:
        marketSignal = 'neutral';
        strength = 'weak';
        reliability = 40;
    }
    
    // 生成分析要点
    const analysis: string[] = [
      `价格变动：${priceChange > 0 ? '上涨' : priceChange < 0 ? '下跌' : '平盘'} ${Math.abs(priceChange).toFixed(2)}元（${priceChangePercent.toFixed(2)}%）`,
      `振幅分析：当日振幅 ${amplitude.toFixed(2)}%，${amplitude > 5 ? '波动较大' : amplitude > 2 ? '波动适中' : '波动较小'}`,
      `实体分析：实体占比 ${bodyRatio.toFixed(1)}%，${bodyRatio > 70 ? '实体较大，趋势明确' : bodyRatio > 30 ? '实体适中' : '实体较小，趋势不明'}`,
      `影线分析：上影线 ${upperShadow.toFixed(2)}元，下影线 ${lowerShadow.toFixed(2)}元`
    ];
    
    // 生成操作建议
    const suggestions: string[] = [];
    
    if (marketSignal === 'bullish') {
      suggestions.push('看涨信号，可考虑逢低买入或持有');
      if (strength === 'strong') {
        suggestions.push('信号强烈，建议积极关注');
      }
    } else if (marketSignal === 'bearish') {
      suggestions.push('看跌信号，建议谨慎操作或减仓');
      if (strength === 'strong') {
        suggestions.push('信号强烈，建议及时止损');
      }
    } else {
      suggestions.push('信号不明确，建议观望等待');
    }
    
    suggestions.push('请结合其他技术指标和基本面分析综合判断');
    suggestions.push('注意风险控制，设置合理的止损位');

    return {
      priceChange: Math.round(priceChange * 100) / 100,
      priceChangePercent: Math.round(priceChangePercent * 100) / 100,
      amplitude: Math.round(amplitude * 100) / 100,
      candlePattern,
      patternName: patternInfo.name,
      patternDescription: patternInfo.description,
      bodySize: Math.round(bodySize * 100) / 100,
      upperShadow: Math.round(upperShadow * 100) / 100,
      lowerShadow: Math.round(lowerShadow * 100) / 100,
      bodyRatio: Math.round(bodyRatio * 10) / 10,
      marketSignal,
      strength,
      reliability,
      analysis,
      suggestions
    };
  }, [identifyCandlePattern, getPatternInfo]);

  /**
   * 处理价格数据变更
   */
  const handlePriceChange = useCallback((field: keyof FourPriceData, value: string) => {
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      setPriceData(prev => ({
        ...prev,
        [field]: Math.round(numValue * 100) / 100
      }));
    }
  }, []);

  /**
   * 执行价格形态分析
   */
  const handleAnalyze = useCallback(() => {
    const validation = validatePriceData(priceData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    
    setErrors({});
    const result = analyzePricePattern(priceData);
    setAnalysisResult(result);
  }, [priceData, validatePriceData, analyzePricePattern]);

  /**
   * 重置数据
   */
  const handleReset = useCallback(() => {
    setPriceData({
      open: 20.00,
      close: 20.50,
      high: 20.80,
      low: 19.90
    });
    setAnalysisResult(null);
    setErrors({});
  }, []);

  /**
   * 获取信号颜色样式
   */
  const getSignalColor = useMemo(() => {
    if (!analysisResult) return 'text-gray-500';
    
    switch (analysisResult.marketSignal) {
      case 'bullish':
        return 'text-green-600';
      case 'bearish':
        return 'text-red-600';
      default:
        return 'text-yellow-600';
    }
  }, [analysisResult]);

  /**
   * 获取强度图标
   */
  const getStrengthIcon = useMemo(() => {
    if (!analysisResult) return null;
    
    switch (analysisResult.strength) {
      case 'strong':
        return <TrendingUp className="w-4 h-4" />;
      case 'medium':
        return <BarChart3 className="w-4 h-4" />;
      default:
        return <TrendingDown className="w-4 h-4" />;
    }
  }, [analysisResult]);

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5" />
          价格形态分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          分析开盘价、收盘价、最高价、最低价的关系，识别K线形态并提供市场信号分析
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 四价数据输入 */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">四价数据输入</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="open" className="flex items-center gap-1">
                开盘价（元）
                {errors.open && <AlertTriangle className="w-4 h-4 text-red-500" />}
              </Label>
              <Input
                id="open"
                type="number"
                step="0.01"
                value={priceData.open}
                onChange={(e) => handlePriceChange('open', e.target.value)}
                className={errors.open ? 'border-red-500' : ''}
              />
              {errors.open && <p className="text-xs text-red-500">{errors.open}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="close" className="flex items-center gap-1">
                收盘价（元）
                {errors.close && <AlertTriangle className="w-4 h-4 text-red-500" />}
              </Label>
              <Input
                id="close"
                type="number"
                step="0.01"
                value={priceData.close}
                onChange={(e) => handlePriceChange('close', e.target.value)}
                className={errors.close ? 'border-red-500' : ''}
              />
              {errors.close && <p className="text-xs text-red-500">{errors.close}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="high" className="flex items-center gap-1">
                最高价（元）
                {errors.high && <AlertTriangle className="w-4 h-4 text-red-500" />}
              </Label>
              <Input
                id="high"
                type="number"
                step="0.01"
                value={priceData.high}
                onChange={(e) => handlePriceChange('high', e.target.value)}
                className={errors.high ? 'border-red-500' : ''}
              />
              {errors.high && <p className="text-xs text-red-500">{errors.high}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="low" className="flex items-center gap-1">
                最低价（元）
                {errors.low && <AlertTriangle className="w-4 h-4 text-red-500" />}
              </Label>
              <Input
                id="low"
                type="number"
                step="0.01"
                value={priceData.low}
                onChange={(e) => handlePriceChange('low', e.target.value)}
                className={errors.low ? 'border-red-500' : ''}
              />
              {errors.low && <p className="text-xs text-red-500">{errors.low}</p>}
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button onClick={handleAnalyze} className="flex items-center gap-1">
              <BarChart3 className="w-4 h-4" />
              分析价格形态
            </Button>
            <Button variant="outline" onClick={handleReset}>
              重置数据
            </Button>
          </div>
        </div>

        {/* 分析结果 */}
        {analysisResult && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">分析结果</h3>
            
            {/* 基础指标 */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${analysisResult.priceChange >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {analysisResult.priceChange >= 0 ? '+' : ''}{analysisResult.priceChange.toFixed(2)}
                    </div>
                    <div className="text-sm text-muted-foreground">涨跌额（元）</div>
                    <div className={`text-xs mt-1 ${analysisResult.priceChange >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {analysisResult.priceChangePercent >= 0 ? '+' : ''}{analysisResult.priceChangePercent.toFixed(2)}%
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {analysisResult.amplitude.toFixed(2)}%
                    </div>
                    <div className="text-sm text-muted-foreground">振幅</div>
                    <div className="text-xs text-blue-600 mt-1">
                      {analysisResult.amplitude > 5 ? '高波动' : analysisResult.amplitude > 2 ? '中波动' : '低波动'}
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {analysisResult.bodyRatio.toFixed(1)}%
                    </div>
                    <div className="text-sm text-muted-foreground">实体占比</div>
                    <div className="text-xs text-purple-600 mt-1">
                      {analysisResult.bodyRatio > 70 ? '大实体' : analysisResult.bodyRatio > 30 ? '中实体' : '小实体'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* K线形态识别 */}
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-blue-900">K线形态识别</h4>
                  <Badge variant="outline" className="text-blue-700 border-blue-300">
                    {analysisResult.patternName}
                  </Badge>
                </div>
                
                <p className="text-blue-800 mb-4">{analysisResult.patternDescription}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-blue-700">实体大小: </span>
                    <span className="font-medium">{analysisResult.bodySize.toFixed(2)}元</span>
                  </div>
                  <div>
                    <span className="text-blue-700">上影线: </span>
                    <span className="font-medium">{analysisResult.upperShadow.toFixed(2)}元</span>
                  </div>
                  <div>
                    <span className="text-blue-700">下影线: </span>
                    <span className="font-medium">{analysisResult.lowerShadow.toFixed(2)}元</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 市场信号分析 */}
            <Card className={`border-2 ${
              analysisResult.marketSignal === 'bullish' ? 'border-green-200 bg-green-50' :
              analysisResult.marketSignal === 'bearish' ? 'border-red-200 bg-red-50' :
              'border-yellow-200 bg-yellow-50'
            }`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold">市场信号分析</h4>
                  <div className="flex items-center gap-2">
                    {getStrengthIcon}
                    <Badge className={`${
                      analysisResult.marketSignal === 'bullish' ? 'bg-green-600' :
                      analysisResult.marketSignal === 'bearish' ? 'bg-red-600' :
                      'bg-yellow-600'
                    }`}>
                      {analysisResult.marketSignal === 'bullish' ? '看涨' :
                       analysisResult.marketSignal === 'bearish' ? '看跌' : '中性'}
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <span className="text-sm text-muted-foreground">信号强度: </span>
                    <span className={`font-medium ${getSignalColor}`}>
                      {analysisResult.strength === 'strong' ? '强' :
                       analysisResult.strength === 'medium' ? '中' : '弱'}
                    </span>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">可靠性: </span>
                    <span className={`font-medium ${getSignalColor}`}>
                      {analysisResult.reliability}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 分析要点 */}
            <Card>
              <CardContent className="p-6">
                <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  分析要点
                </h4>
                <ul className="space-y-2">
                  {analysisResult.analysis.map((point, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-600 mt-1">•</span>
                      <span className="text-sm">{point}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* 操作建议 */}
            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="p-6">
                <h4 className="text-lg font-semibold mb-4 text-amber-900 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  操作建议
                </h4>
                <ul className="space-y-2">
                  {analysisResult.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-amber-600 mt-1">•</span>
                      <span className="text-sm text-amber-800">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
};