/**
 * 两根K线组合形态识别器组件
 * 根据用户输入的两根K线OHLC数据自动识别组合形态类型
 * 提供详细的形态分析、市场含义解释和交易建议
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertTriangle, 
  CheckCircle,
  BarChart3,
  Activity,
  Target,
  Eye
} from 'lucide-react';

/**
 * 单根K线数据接口定义
 */
interface KLineData {
  open: number;    // 开盘价
  high: number;    // 最高价
  low: number;     // 最低价
  close: number;   // 收盘价
  volume?: number; // 成交量（可选）
}

/**
 * 两根K线组合数据接口
 */
interface TwoKLineData {
  first: KLineData;   // 第一根K线
  second: KLineData;  // 第二根K线
  trend: 'uptrend' | 'downtrend' | 'sideways'; // 前期趋势
}

/**
 * 组合形态分析结果接口
 */
interface PatternAnalysis {
  patternName: string;           // 形态名称
  patternType: 'bullish' | 'bearish' | 'neutral'; // 形态类型
  confidence: number;            // 可信度 (0-100)
  description: string;           // 形态描述
  marketMeaning: string;         // 市场含义
  tradingAdvice: string;         // 交易建议
  keyFeatures: string[];         // 关键特征
  riskLevel: 'low' | 'medium' | 'high'; // 风险等级
  validityFactors: {             // 有效性因素
    position: string;            // 位置要求
    volume: string;              // 成交量要求
    confirmation: string;        // 确认要求
  };
}

/**
 * 两根K线组合形态识别器主组件
 */
export const TwoKLinePatternRecognizer: React.FC = () => {
  // 状态管理
  const [klineData, setKlineData] = useState<TwoKLineData>({
    first: { open: 0, high: 0, low: 0, close: 0, volume: 0 },
    second: { open: 0, high: 0, low: 0, close: 0, volume: 0 },
    trend: 'sideways'
  });
  
  const [analysis, setAnalysis] = useState<PatternAnalysis | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  /**
   * 验证K线数据的有效性
   * @param data K线数据
   * @param label K线标签（用于错误提示）
   * @returns 错误信息数组
   */
  const validateKLineData = (data: KLineData, label: string): string[] => {
    const errors: string[] = [];
    
    // 检查基本数值有效性
    if (data.open <= 0) errors.push(`${label}开盘价必须大于0`);
    if (data.high <= 0) errors.push(`${label}最高价必须大于0`);
    if (data.low <= 0) errors.push(`${label}最低价必须大于0`);
    if (data.close <= 0) errors.push(`${label}收盘价必须大于0`);
    
    // 检查价格逻辑关系
    if (data.high < Math.max(data.open, data.close)) {
      errors.push(`${label}最高价不能低于开盘价和收盘价的最大值`);
    }
    if (data.low > Math.min(data.open, data.close)) {
      errors.push(`${label}最低价不能高于开盘价和收盘价的最小值`);
    }
    if (data.high < data.low) {
      errors.push(`${label}最高价不能低于最低价`);
    }
    
    return errors;
  };

  /**
   * 计算K线的基本指标
   * @param data K线数据
   * @returns 计算结果
   */
  const calculateKLineMetrics = (data: KLineData) => {
    const bodySize = Math.abs(data.close - data.open);
    const upperShadow = data.high - Math.max(data.open, data.close);
    const lowerShadow = Math.min(data.open, data.close) - data.low;
    const totalRange = data.high - data.low;
    const isRed = data.close < data.open; // 阴线
    const isGreen = data.close > data.open; // 阳线
    
    return {
      bodySize,
      upperShadow,
      lowerShadow,
      totalRange,
      isRed,
      isGreen,
      bodyRatio: totalRange > 0 ? bodySize / totalRange : 0,
      upperShadowRatio: totalRange > 0 ? upperShadow / totalRange : 0,
      lowerShadowRatio: totalRange > 0 ? lowerShadow / totalRange : 0
    };
  };

  /**
   * 识别两根K线组合形态
   * @param data 两根K线数据
   * @returns 形态分析结果
   */
  const recognizePattern = (data: TwoKLineData): PatternAnalysis => {
    const first = calculateKLineMetrics(data.first);
    const second = calculateKLineMetrics(data.second);
    
    // 计算穿透和包含关系
    const firstBody = {
      top: Math.max(data.first.open, data.first.close),
      bottom: Math.min(data.first.open, data.first.close)
    };
    
    const secondBody = {
      top: Math.max(data.second.open, data.second.close),
      bottom: Math.min(data.second.open, data.second.close)
    };
    
    // 计算穿透程度
    const penetrationRatio = firstBody.top > firstBody.bottom ? 
      Math.max(0, Math.min(1, (secondBody.top - firstBody.bottom) / (firstBody.top - firstBody.bottom))) : 0;
    
    // 检查是否为吞没形态
    const isEngulfing = secondBody.top > firstBody.top && secondBody.bottom < firstBody.bottom;
    
    // 检查是否为孕线形态
    const isHarami = firstBody.top > secondBody.top && firstBody.bottom < secondBody.bottom;
    
    // 检查跳空情况
    const isGapUp = data.second.low > data.first.high;
    const isGapDown = data.second.high < data.first.low;

    // 根据形态特征识别具体形态
    if (first.isRed && second.isGreen && penetrationRatio > 0.5 && data.trend === 'downtrend') {
      // 曙光初现
      return {
        patternName: '曙光初现',
        patternType: 'bullish',
        confidence: Math.min(95, 60 + penetrationRatio * 30),
        description: `第二根阳线穿透第一根阴线实体的${(penetrationRatio * 100).toFixed(1)}%，形成曙光初现形态`,
        marketMeaning: '空方力量衰竭，多方开始反击，可能的底部反转信号',
        tradingAdvice: '可考虑小仓位试探性买入，等待第三根K线确认',
        keyFeatures: [
          '第一根为阴线（最好是大阴线）',
          '第二根为阳线，低开',
          `阳线穿透阴线实体${(penetrationRatio * 100).toFixed(1)}%`,
          '出现在下跌趋势中'
        ],
        riskLevel: penetrationRatio > 0.7 ? 'low' : 'medium',
        validityFactors: {
          position: '必须出现在下跌趋势末期或重要支撑位',
          volume: '第二日成交量放大效果更佳',
          confirmation: '需要第三根K线继续上涨确认'
        }
      };
    }
    
    if (first.isGreen && second.isRed && penetrationRatio > 0.5 && data.trend === 'uptrend') {
      // 乌云盖顶
      return {
        patternName: '乌云盖顶',
        patternType: 'bearish',
        confidence: Math.min(95, 60 + penetrationRatio * 30),
        description: `第二根阴线覆盖第一根阳线实体的${(penetrationRatio * 100).toFixed(1)}%，形成乌云盖顶形态`,
        marketMeaning: '多方力量衰竭，空方开始反击，可能的顶部反转信号',
        tradingAdvice: '应考虑减仓或止盈，谨慎观察后续走势',
        keyFeatures: [
          '第一根为阳线（最好是大阳线）',
          '第二根为阴线，高开',
          `阴线覆盖阳线实体${(penetrationRatio * 100).toFixed(1)}%`,
          '出现在上涨趋势中'
        ],
        riskLevel: penetrationRatio > 0.7 ? 'high' : 'medium',
        validityFactors: {
          position: '必须出现在上涨趋势高位或重要阻力位',
          volume: '第二日成交量放大风险更大',
          confirmation: '需要第三根K线继续下跌确认'
        }
      };
    }
    
    if (isEngulfing && second.isGreen && data.trend === 'downtrend') {
      // 看涨吞没
      return {
        patternName: '看涨吞没',
        patternType: 'bullish',
        confidence: 85,
        description: '第二根大阳线完全包含第一根阴线实体，形成看涨吞没形态',
        marketMeaning: '多方力量强势反击，完全否定前日空方成果，强烈的看涨信号',
        tradingAdvice: '可积极考虑买入，但需要成交量配合验证',
        keyFeatures: [
          '第一根为阴线',
          '第二根为大阳线',
          '阳线实体完全包含阴线实体',
          '出现在下跌趋势中'
        ],
        riskLevel: 'low',
        validityFactors: {
          position: '底部出现为强烈反转信号，上涨途中为继续上涨确认',
          volume: '需要成交量配合验证',
          confirmation: '形态本身信号较强，但仍需后续确认'
        }
      };
    }
    
    if (isEngulfing && second.isRed && data.trend === 'uptrend') {
      // 看跌吞没
      return {
        patternName: '看跌吞没',
        patternType: 'bearish',
        confidence: 85,
        description: '第二根大阴线完全包含第一根阳线实体，形成看跌吞没形态',
        marketMeaning: '空方力量强势反击，完全否定前日多方成果，强烈的看跌信号',
        tradingAdvice: '应立即考虑减仓或止损，高位放量吞没风险极大',
        keyFeatures: [
          '第一根为阳线',
          '第二根为大阴线',
          '阴线实体完全包含阳线实体',
          '出现在上涨趋势中'
        ],
        riskLevel: 'high',
        validityFactors: {
          position: '顶部出现为强烈反转信号，下跌途中为继续下跌确认',
          volume: '高位放量吞没风险极大',
          confirmation: '形态本身信号较强，建议及时行动'
        }
      };
    }
    
    if (isHarami && first.isRed && data.trend === 'downtrend') {
      // 看涨孕线
      return {
        patternName: '看涨孕线',
        patternType: 'bullish',
        confidence: 65,
        description: '第二根小K线完全在第一根大阴线实体内部，形成看涨孕线形态',
        marketMeaning: '空方力量衰竭，市场开始犹豫，可能的反转信号',
        tradingAdvice: '保持观察，等待第三根K线确认方向后再行动',
        keyFeatures: [
          '第一根为大阴线',
          '第二根为小K线（阴线或阳线）',
          '第二根K线实体完全在第一根实体内部',
          '出现在下跌趋势中'
        ],
        riskLevel: 'medium',
        validityFactors: {
          position: '需要出现在下跌趋势末期',
          volume: '成交量通常会萎缩',
          confirmation: '需要第三根K线确认方向'
        }
      };
    }
    
    if (isHarami && first.isGreen && data.trend === 'uptrend') {
      // 看跌孕线
      return {
        patternName: '看跌孕线',
        patternType: 'bearish',
        confidence: 65,
        description: '第二根小K线完全在第一根大阳线实体内部，形成看跌孕线形态',
        marketMeaning: '多方力量衰竭，市场开始犹豫，可能的反转信号',
        tradingAdvice: '保持谨慎，等待第三根K线确认方向后再决定',
        keyFeatures: [
          '第一根为大阳线',
          '第二根为小K线（阴线或阳线）',
          '第二根K线实体完全在第一根实体内部',
          '出现在上涨趋势中'
        ],
        riskLevel: 'medium',
        validityFactors: {
          position: '需要出现在上涨趋势高位',
          volume: '成交量通常会萎缩',
          confirmation: '需要第三根K线确认方向'
        }
      };
    }
    
    if (isGapUp && second.isGreen) {
      // 向上跳空
      return {
        patternName: '向上跳空',
        patternType: 'bullish',
        confidence: 75,
        description: '第二根K线向上跳空，形成价格空白区域',
        marketMeaning: '多方力量强劲，市场情绪乐观，通常是强烈的看涨信号',
        tradingAdvice: '可考虑跟进买入，但需注意缺口类型和后续走势',
        keyFeatures: [
          '第二根K线最低价高于第一根最高价',
          '形成价格空白区域',
          '通常伴随成交量放大',
          '显示强烈的买盘意愿'
        ],
        riskLevel: 'medium',
        validityFactors: {
          position: '突破重要阻力位的跳空更有意义',
          volume: '需要成交量配合确认',
          confirmation: '观察缺口是否会被回补'
        }
      };
    }
    
    if (isGapDown && second.isRed) {
      // 向下跳空
      return {
        patternName: '向下跳空',
        patternType: 'bearish',
        confidence: 75,
        description: '第二根K线向下跳空，形成价格空白区域',
        marketMeaning: '空方力量强劲，市场情绪悲观，通常是强烈的看跌信号',
        tradingAdvice: '应考虑减仓或止损，避免进一步损失',
        keyFeatures: [
          '第二根K线最高价低于第一根最低价',
          '形成价格空白区域',
          '通常伴随成交量放大',
          '显示强烈的卖盘压力'
        ],
        riskLevel: 'high',
        validityFactors: {
          position: '跌破重要支撑位的跳空风险更大',
          volume: '需要成交量配合确认',
          confirmation: '观察缺口是否会被回补'
        }
      };
    }
    
    // 默认情况：无明显形态
    return {
      patternName: '无明显形态',
      patternType: 'neutral',
      confidence: 30,
      description: '两根K线未形成明显的技术形态，或形态不够标准',
      marketMeaning: '市场处于整理状态，多空力量相对平衡',
      tradingAdvice: '保持观察，等待更明确的信号出现',
      keyFeatures: [
        '未形成标准的技术形态',
        '市场方向不明确',
        '需要更多K线确认趋势'
      ],
      riskLevel: 'medium',
      validityFactors: {
        position: '关注重要技术位的突破',
        volume: '观察成交量变化',
        confirmation: '等待更多信号确认'
      }
    };
  };

  /**
   * 处理分析按钮点击
   */
  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setErrors([]);
    
    // 验证数据
    const firstErrors = validateKLineData(klineData.first, '第一根K线');
    const secondErrors = validateKLineData(klineData.second, '第二根K线');
    const allErrors = [...firstErrors, ...secondErrors];
    
    if (allErrors.length > 0) {
      setErrors(allErrors);
      setIsAnalyzing(false);
      return;
    }
    
    // 模拟分析过程
    setTimeout(() => {
      const result = recognizePattern(klineData);
      setAnalysis(result);
      setIsAnalyzing(false);
    }, 1000);
  };

  /**
   * 处理输入变化
   */
  const handleInputChange = (
    klineIndex: 'first' | 'second',
    field: keyof KLineData,
    value: string
  ) => {
    const numValue = parseFloat(value) || 0;
    setKlineData(prev => ({
      ...prev,
      [klineIndex]: {
        ...prev[klineIndex],
        [field]: numValue
      }
    }));
  };

  /**
   * 处理趋势选择变化
   */
  const handleTrendChange = (trend: 'uptrend' | 'downtrend' | 'sideways') => {
    setKlineData(prev => ({ ...prev, trend }));
  };

  /**
   * 重置表单
   */
  const handleReset = () => {
    setKlineData({
      first: { open: 0, high: 0, low: 0, close: 0, volume: 0 },
      second: { open: 0, high: 0, low: 0, close: 0, volume: 0 },
      trend: 'sideways'
    });
    setAnalysis(null);
    setErrors([]);
  };

  /**
   * 加载示例数据
   */
  const loadExample = (exampleType: 'bullish' | 'bearish') => {
    if (exampleType === 'bullish') {
      // 曙光初现示例
      setKlineData({
        first: { open: 20.0, high: 20.2, low: 17.8, close: 18.0, volume: 1200 },
        second: { open: 17.5, high: 19.5, low: 17.4, close: 19.2, volume: 1800 },
        trend: 'downtrend'
      });
    } else {
      // 乌云盖顶示例
      setKlineData({
        first: { open: 18.0, high: 20.2, low: 17.8, close: 20.0, volume: 800 },
        second: { open: 20.5, high: 20.8, low: 18.6, close: 18.8, volume: 1500 },
        trend: 'uptrend'
      });
    }
    setAnalysis(null);
    setErrors([]);
  };

  /**
   * 获取形态类型对应的图标
   */
  const getPatternIcon = (type: string) => {
    switch (type) {
      case 'bullish': return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'bearish': return <TrendingDown className="h-5 w-5 text-red-600" />;
      default: return <Minus className="h-5 w-5 text-gray-600" />;
    }
  };

  /**
   * 获取风险等级对应的颜色
   */
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-6 w-6" />
          两根K线组合形态识别器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          输入两根K线的OHLC数据，智能识别组合形态并提供详细分析
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 错误提示 */}
        {errors.length > 0 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <ul className="list-disc list-inside space-y-1">
                {errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {/* 前期趋势选择 */}
        <div className="space-y-2">
          <Label className="text-base font-medium">前期趋势</Label>
          <div className="flex gap-2">
            {[
              { value: 'uptrend', label: '上涨趋势', icon: TrendingUp },
              { value: 'downtrend', label: '下跌趋势', icon: TrendingDown },
              { value: 'sideways', label: '横盘整理', icon: Minus }
            ].map(({ value, label, icon: Icon }) => (
              <Button
                key={value}
                variant={klineData.trend === value ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleTrendChange(value as any)}
                className="flex items-center gap-1"
              >
                <Icon className="h-4 w-4" />
                {label}
              </Button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* 第一根K线输入 */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              第一根K线
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="first-open">开盘价</Label>
                <Input
                  id="first-open"
                  type="number"
                  step="0.01"
                  value={klineData.first.open || ''}
                  onChange={(e) => handleInputChange('first', 'open', e.target.value)}
                  placeholder="开盘价"
                />
              </div>
              <div>
                <Label htmlFor="first-high">最高价</Label>
                <Input
                  id="first-high"
                  type="number"
                  step="0.01"
                  value={klineData.first.high || ''}
                  onChange={(e) => handleInputChange('first', 'high', e.target.value)}
                  placeholder="最高价"
                />
              </div>
              <div>
                <Label htmlFor="first-low">最低价</Label>
                <Input
                  id="first-low"
                  type="number"
                  step="0.01"
                  value={klineData.first.low || ''}
                  onChange={(e) => handleInputChange('first', 'low', e.target.value)}
                  placeholder="最低价"
                />
              </div>
              <div>
                <Label htmlFor="first-close">收盘价</Label>
                <Input
                  id="first-close"
                  type="number"
                  step="0.01"
                  value={klineData.first.close || ''}
                  onChange={(e) => handleInputChange('first', 'close', e.target.value)}
                  placeholder="收盘价"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="first-volume">成交量（万手）</Label>
                <Input
                  id="first-volume"
                  type="number"
                  step="1"
                  value={klineData.first.volume || ''}
                  onChange={(e) => handleInputChange('first', 'volume', e.target.value)}
                  placeholder="成交量（可选）"
                />
              </div>
            </div>
          </div>

          {/* 第二根K线输入 */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              第二根K线
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="second-open">开盘价</Label>
                <Input
                  id="second-open"
                  type="number"
                  step="0.01"
                  value={klineData.second.open || ''}
                  onChange={(e) => handleInputChange('second', 'open', e.target.value)}
                  placeholder="开盘价"
                />
              </div>
              <div>
                <Label htmlFor="second-high">最高价</Label>
                <Input
                  id="second-high"
                  type="number"
                  step="0.01"
                  value={klineData.second.high || ''}
                  onChange={(e) => handleInputChange('second', 'high', e.target.value)}
                  placeholder="最高价"
                />
              </div>
              <div>
                <Label htmlFor="second-low">最低价</Label>
                <Input
                  id="second-low"
                  type="number"
                  step="0.01"
                  value={klineData.second.low || ''}
                  onChange={(e) => handleInputChange('second', 'low', e.target.value)}
                  placeholder="最低价"
                />
              </div>
              <div>
                <Label htmlFor="second-close">收盘价</Label>
                <Input
                  id="second-close"
                  type="number"
                  step="0.01"
                  value={klineData.second.close || ''}
                  onChange={(e) => handleInputChange('second', 'close', e.target.value)}
                  placeholder="收盘价"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="second-volume">成交量（万手）</Label>
                <Input
                  id="second-volume"
                  type="number"
                  step="1"
                  value={klineData.second.volume || ''}
                  onChange={(e) => handleInputChange('second', 'volume', e.target.value)}
                  placeholder="成交量（可选）"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-wrap gap-2">
          <Button 
            onClick={handleAnalyze} 
            disabled={isAnalyzing}
            className="flex items-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                分析中...
              </>
            ) : (
              <>
                <Target className="h-4 w-4" />
                识别形态
              </>
            )}
          </Button>
          
          <Button variant="outline" onClick={handleReset}>
            重置
          </Button>
          
          <Button variant="outline" onClick={() => loadExample('bullish')}>
            看涨示例
          </Button>
          
          <Button variant="outline" onClick={() => loadExample('bearish')}>
            看跌示例
          </Button>
        </div>

        {/* 分析结果 */}
        {analysis && (
          <div className="space-y-4">
            <Separator />
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold flex items-center gap-2">
                  {getPatternIcon(analysis.patternType)}
                  {analysis.patternName}
                </h3>
                <div className="flex items-center gap-2">
                  <Badge className={getRiskColor(analysis.riskLevel)}>
                    风险等级: {analysis.riskLevel === 'low' ? '低' : analysis.riskLevel === 'medium' ? '中' : '高'}
                  </Badge>
                  <Badge variant="outline">
                    可信度: {analysis.confidence}%
                  </Badge>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">形态描述</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{analysis.description}</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">市场含义</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{analysis.marketMeaning}</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">交易建议</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{analysis.tradingAdvice}</p>
                </CardContent>
              </Card>

              <div className="grid md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">关键特征</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {analysis.keyFeatures.map((feature, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">有效性要求</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <p className="text-sm font-medium">位置要求</p>
                      <p className="text-xs text-muted-foreground">{analysis.validityFactors.position}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">成交量要求</p>
                      <p className="text-xs text-muted-foreground">{analysis.validityFactors.volume}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium">确认要求</p>
                      <p className="text-xs text-muted-foreground">{analysis.validityFactors.confirmation}</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};