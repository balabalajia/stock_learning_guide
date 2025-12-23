/**
 * K线形态识别器组件
 * 根据用户输入的OHLC数据自动识别K线形态类型
 * 提供详细的形态分析和市场含义解释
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
  Activity
} from 'lucide-react';

/**
 * K线数据接口定义
 */
interface KLineData {
  open: number;    // 开盘价
  high: number;    // 最高价
  low: number;     // 最低价
  close: number;   // 收盘价
  volume?: number; // 成交量（可选）
}

/**
 * K线形态分析结果接口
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
}

/**
 * K线形态识别器主组件
 */
export const KLinePatternRecognizer: React.FC = () => {
  // 状态管理
  const [klineData, setKlineData] = useState<KLineData>({
    open: 0,
    high: 0,
    low: 0,
    close: 0,
    volume: 0
  });
  
  const [analysis, setAnalysis] = useState<PatternAnalysis | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  /**
   * 验证K线数据的有效性
   * @param data K线数据
   * @returns 错误信息数组
   */
  const validateKLineData = (data: KLineData): string[] => {
    const errors: string[] = [];
    
    // 检查基本数值有效性
    if (data.open <= 0) errors.push('开盘价必须大于0');
    if (data.high <= 0) errors.push('最高价必须大于0');
    if (data.low <= 0) errors.push('最低价必须大于0');
    if (data.close <= 0) errors.push('收盘价必须大于0');
    
    // 检查价格逻辑关系
    if (data.high < Math.max(data.open, data.close)) {
      errors.push('最高价不能低于开盘价和收盘价的最大值');
    }
    if (data.low > Math.min(data.open, data.close)) {
      errors.push('最低价不能高于开盘价和收盘价的最小值');
    }
    if (data.high < data.low) {
      errors.push('最高价不能低于最低价');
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
    const bodyRatio = totalRange > 0 ? (bodySize / totalRange) * 100 : 0;
    const upperShadowRatio = totalRange > 0 ? (upperShadow / totalRange) * 100 : 0;
    const lowerShadowRatio = totalRange > 0 ? (lowerShadow / totalRange) * 100 : 0;
    
    return {
      bodySize,
      upperShadow,
      lowerShadow,
      totalRange,
      bodyRatio,
      upperShadowRatio,
      lowerShadowRatio,
      isRed: data.close > data.open,  // 阳线
      isGreen: data.close < data.open // 阴线
    };
  };

  /**
   * 识别K线形态
   * @param data K线数据
   * @returns 形态分析结果
   */
  const recognizePattern = (data: KLineData): PatternAnalysis => {
    const metrics = calculateKLineMetrics(data);
    
    // 大阳线识别
    if (metrics.isRed && metrics.bodyRatio >= 70 && metrics.upperShadowRatio <= 15 && metrics.lowerShadowRatio <= 15) {
      return {
        patternName: '大阳线',
        patternType: 'bullish',
        confidence: 85,
        description: '实体较长的阳线，收盘价接近最高价，开盘价接近最低价',
        marketMeaning: '多方力量强劲，买盘积极，市场情绪乐观',
        tradingAdvice: '看涨信号，但需要结合位置和成交量分析',
        keyFeatures: [
          `实体占比${metrics.bodyRatio.toFixed(1)}%`,
          '上下影线较短',
          '收盘价接近最高价'
        ],
        riskLevel: 'low'
      };
    }
    
    // 大阴线识别
    if (metrics.isGreen && metrics.bodyRatio >= 70 && metrics.upperShadowRatio <= 15 && metrics.lowerShadowRatio <= 15) {
      return {
        patternName: '大阴线',
        patternType: 'bearish',
        confidence: 85,
        description: '实体较长的阴线，收盘价接近最低价，开盘价接近最高价',
        marketMeaning: '空方力量强劲，卖盘汹涌，市场情绪悲观',
        tradingAdvice: '看跌信号，注意风险控制',
        keyFeatures: [
          `实体占比${metrics.bodyRatio.toFixed(1)}%`,
          '上下影线较短',
          '收盘价接近最低价'
        ],
        riskLevel: 'medium'
      };
    }
    
    // 十字星识别
    if (metrics.bodyRatio <= 5) {
      return {
        patternName: '十字星',
        patternType: 'neutral',
        confidence: 90,
        description: '开盘价与收盘价相等或非常接近，实体很小',
        marketMeaning: '多空力量基本平衡，市场犹豫不决',
        tradingAdvice: '可能是趋势转折信号，需要后续确认',
        keyFeatures: [
          `实体占比仅${metrics.bodyRatio.toFixed(1)}%`,
          '多空力量平衡',
          '方向不明确'
        ],
        riskLevel: 'medium'
      };
    }
    
    // 锤子线/上吊线识别
    if (metrics.bodyRatio <= 30 && metrics.lowerShadowRatio >= 50 && metrics.upperShadowRatio <= 10) {
      const patternName = metrics.isRed ? '锤子线' : '锤子线';
      return {
        patternName,
        patternType: 'bullish',
        confidence: 80,
        description: '实体较小，下影线很长，上影线很短或没有',
        marketMeaning: '下方有强力支撑，空方力量衰竭',
        tradingAdvice: '可能的底部反转信号，需要在下跌趋势中出现才有效',
        keyFeatures: [
          `下影线占比${metrics.lowerShadowRatio.toFixed(1)}%`,
          '实体较小',
          '下方支撑强劲'
        ],
        riskLevel: 'low'
      };
    }
    
    // 流星线识别
    if (metrics.bodyRatio <= 30 && metrics.upperShadowRatio >= 50 && metrics.lowerShadowRatio <= 10) {
      return {
        patternName: '流星线',
        patternType: 'bearish',
        confidence: 80,
        description: '实体较小，上影线很长，下影线很短或没有',
        marketMeaning: '上方阻力强劲，多方冲高回落',
        tradingAdvice: '可能的顶部反转信号，需要在上涨趋势中出现才有效',
        keyFeatures: [
          `上影线占比${metrics.upperShadowRatio.toFixed(1)}%`,
          '实体较小',
          '上方阻力强劲'
        ],
        riskLevel: 'medium'
      };
    }
    
    // 纺锤线识别
    if (metrics.bodyRatio <= 25 && metrics.upperShadowRatio >= 25 && metrics.lowerShadowRatio >= 25) {
      return {
        patternName: '纺锤线',
        patternType: 'neutral',
        confidence: 75,
        description: '实体很小，上下影线都比较长',
        marketMeaning: '多空力量均衡，市场方向不明',
        tradingAdvice: '可能是整理信号，等待方向选择',
        keyFeatures: [
          `上影线占比${metrics.upperShadowRatio.toFixed(1)}%`,
          `下影线占比${metrics.lowerShadowRatio.toFixed(1)}%`,
          '多空争夺激烈'
        ],
        riskLevel: 'medium'
      };
    }
    
    // 普通阳线/阴线
    if (metrics.isRed) {
      return {
        patternName: '普通阳线',
        patternType: 'bullish',
        confidence: 60,
        description: '收盘价高于开盘价的普通阳线',
        marketMeaning: '多方略占优势，但力量不够强劲',
        tradingAdvice: '温和看涨，需要结合趋势分析',
        keyFeatures: [
          `实体占比${metrics.bodyRatio.toFixed(1)}%`,
          '多方略占优势',
          '涨幅温和'
        ],
        riskLevel: 'low'
      };
    } else {
      return {
        patternName: '普通阴线',
        patternType: 'bearish',
        confidence: 60,
        description: '收盘价低于开盘价的普通阴线',
        marketMeaning: '空方略占优势，但力量不够强劲',
        tradingAdvice: '温和看跌，需要结合趋势分析',
        keyFeatures: [
          `实体占比${metrics.bodyRatio.toFixed(1)}%`,
          '空方略占优势',
          '跌幅温和'
        ],
        riskLevel: 'low'
      };
    }
  };

  /**
   * 处理分析按钮点击
   */
  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setErrors([]);
    
    // 验证数据
    const validationErrors = validateKLineData(klineData);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setIsAnalyzing(false);
      return;
    }
    
    // 模拟分析延迟
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // 执行形态识别
    const result = recognizePattern(klineData);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  /**
   * 处理输入变化
   */
  const handleInputChange = (field: keyof KLineData, value: string) => {
    const numValue = parseFloat(value) || 0;
    setKlineData(prev => ({
      ...prev,
      [field]: numValue
    }));
  };

  /**
   * 获取形态类型对应的图标
   */
  const getPatternIcon = (type: string) => {
    switch (type) {
      case 'bullish': return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'bearish': return <TrendingDown className="h-5 w-5 text-red-600" />;
      case 'neutral': return <Minus className="h-5 w-5 text-yellow-600" />;
      default: return <BarChart3 className="h-5 w-5 text-gray-600" />;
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
    <div className="space-y-6">
      {/* 数据输入区域 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            K线数据输入
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            请输入K线的四个价格数据，系统将自动识别K线形态
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="open">开盘价</Label>
              <Input
                id="open"
                type="number"
                step="0.01"
                placeholder="10.00"
                value={klineData.open || ''}
                onChange={(e) => handleInputChange('open', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="high">最高价</Label>
              <Input
                id="high"
                type="number"
                step="0.01"
                placeholder="10.50"
                value={klineData.high || ''}
                onChange={(e) => handleInputChange('high', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="low">最低价</Label>
              <Input
                id="low"
                type="number"
                step="0.01"
                placeholder="9.80"
                value={klineData.low || ''}
                onChange={(e) => handleInputChange('low', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="close">收盘价</Label>
              <Input
                id="close"
                type="number"
                step="0.01"
                placeholder="10.20"
                value={klineData.close || ''}
                onChange={(e) => handleInputChange('close', e.target.value)}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="volume">成交量（可选）</Label>
            <Input
              id="volume"
              type="number"
              placeholder="1000000"
              value={klineData.volume || ''}
              onChange={(e) => handleInputChange('volume', e.target.value)}
            />
          </div>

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

          <Button 
            onClick={handleAnalyze} 
            disabled={isAnalyzing}
            className="w-full"
          >
            {isAnalyzing ? (
              <>
                <Activity className="mr-2 h-4 w-4 animate-spin" />
                分析中...
              </>
            ) : (
              <>
                <CheckCircle className="mr-2 h-4 w-4" />
                识别K线形态
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* 分析结果区域 */}
      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getPatternIcon(analysis.patternType)}
              形态识别结果
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 形态基本信息 */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{analysis.patternName}</h3>
                <p className="text-sm text-muted-foreground">{analysis.description}</p>
              </div>
              <div className="text-right space-y-2">
                <Badge className={getRiskColor(analysis.riskLevel)}>
                  风险等级: {analysis.riskLevel === 'low' ? '低' : analysis.riskLevel === 'medium' ? '中' : '高'}
                </Badge>
                <div className="text-sm text-muted-foreground">
                  可信度: {analysis.confidence}%
                </div>
              </div>
            </div>

            <Separator />

            {/* 市场含义 */}
            <div>
              <h4 className="font-medium mb-2">市场含义</h4>
              <p className="text-sm text-muted-foreground">{analysis.marketMeaning}</p>
            </div>

            {/* 交易建议 */}
            <div>
              <h4 className="font-medium mb-2">交易建议</h4>
              <p className="text-sm text-muted-foreground">{analysis.tradingAdvice}</p>
            </div>

            {/* 关键特征 */}
            <div>
              <h4 className="font-medium mb-2">关键特征</h4>
              <div className="flex flex-wrap gap-2">
                {analysis.keyFeatures.map((feature, index) => (
                  <Badge key={index} variant="outline">
                    {feature}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};