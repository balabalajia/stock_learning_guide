/**
 * 多指标组合分析器组件
 * 
 * 功能说明：
 * - 提供多种技术指标的组合分析功能
 * - 支持用户自定义指标组合
 * - 实时显示各指标的当前状态和信号
 * - 提供综合分析结果和操作建议
 * 
 * 设计理念：
 * - 模块化设计，每个指标独立计算
 * - 直观的可视化展示
 * - 教育性强，帮助用户理解指标组合的意义
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  BarChart3, 
  Target,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';

// 技术指标类型定义
interface TechnicalIndicator {
  id: string;
  name: string;
  category: 'trend' | 'oscillator' | 'volume' | 'support_resistance';
  description: string;
  icon: React.ReactNode;
}

// 指标信号类型
interface IndicatorSignal {
  indicator: string;
  signal: 'buy' | 'sell' | 'hold' | 'neutral';
  strength: number; // 1-5 强度评级
  description: string;
  value?: number;
}

// 分析结果类型
interface AnalysisResult {
  overallSignal: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
  confidence: number; // 0-100 置信度
  signals: IndicatorSignal[];
  recommendation: string;
  riskLevel: 'low' | 'medium' | 'high';
}

// 可用的技术指标配置
const AVAILABLE_INDICATORS: TechnicalIndicator[] = [
  {
    id: 'ma',
    name: '移动平均线',
    category: 'trend',
    description: '判断趋势方向和支撑阻力',
    icon: <TrendingUp className="w-4 h-4" />
  },
  {
    id: 'macd',
    name: 'MACD',
    category: 'trend',
    description: '趋势动能分析',
    icon: <Activity className="w-4 h-4" />
  },
  {
    id: 'rsi',
    name: 'RSI',
    category: 'oscillator',
    description: '超买超卖判断',
    icon: <BarChart3 className="w-4 h-4" />
  },
  {
    id: 'kdj',
    name: 'KDJ',
    category: 'oscillator',
    description: '短期买卖时机',
    icon: <Target className="w-4 h-4" />
  },
  {
    id: 'volume',
    name: '成交量',
    category: 'volume',
    description: '资金流向确认',
    icon: <BarChart3 className="w-4 h-4" />
  },
  {
    id: 'bollinger',
    name: '布林带',
    category: 'support_resistance',
    description: '支撑阻力位判断',
    icon: <TrendingUp className="w-4 h-4" />
  }
];

// 模拟股票数据
const MOCK_STOCK_DATA = {
  price: 25.68,
  change: 0.85,
  changePercent: 3.42,
  volume: 1250000,
  ma5: 24.85,
  ma20: 23.92,
  ma60: 22.15,
  macd: 0.15,
  macdSignal: 0.08,
  rsi: 65.2,
  kdjK: 72.5,
  kdjD: 68.3,
  kdjJ: 80.9,
  bollingerUpper: 26.85,
  bollingerLower: 22.45
};

export const MultiIndicatorAnalyzer: React.FC = () => {
  // 状态管理
  const [selectedIndicators, setSelectedIndicators] = useState<string[]>(['ma', 'macd', 'rsi']);
  const [stockCode, setStockCode] = useState('000001');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  /**
   * 计算单个指标的信号
   * 基于模拟数据计算各指标的买卖信号
   */
  const calculateIndicatorSignal = useCallback((indicatorId: string): IndicatorSignal => {
    const data = MOCK_STOCK_DATA;
    
    switch (indicatorId) {
      case 'ma':
        const maSignal = data.price > data.ma20 && data.ma20 > data.ma60 ? 'buy' : 
                        data.price < data.ma20 && data.ma20 < data.ma60 ? 'sell' : 'hold';
        return {
          indicator: '移动平均线',
          signal: maSignal,
          strength: maSignal === 'buy' ? 4 : maSignal === 'sell' ? 3 : 2,
          description: `价格${data.price > data.ma20 ? '站上' : '跌破'}20日均线`,
          value: data.ma20
        };
        
      case 'macd':
        const macdSignal = data.macd > data.macdSignal && data.macd > 0 ? 'buy' :
                          data.macd < data.macdSignal && data.macd < 0 ? 'sell' : 'hold';
        return {
          indicator: 'MACD',
          signal: macdSignal,
          strength: Math.abs(data.macd - data.macdSignal) > 0.1 ? 4 : 3,
          description: data.macd > data.macdSignal ? 'MACD金叉' : 'MACD死叉',
          value: data.macd
        };
        
      case 'rsi':
        const rsiSignal = data.rsi < 30 ? 'buy' : data.rsi > 70 ? 'sell' : 'hold';
        return {
          indicator: 'RSI',
          signal: rsiSignal,
          strength: data.rsi < 25 || data.rsi > 75 ? 5 : data.rsi < 35 || data.rsi > 65 ? 3 : 2,
          description: data.rsi < 30 ? '超卖区域' : data.rsi > 70 ? '超买区域' : '正常区域',
          value: data.rsi
        };
        
      case 'kdj':
        const kdjSignal = data.kdjK < 20 && data.kdjK > data.kdjD ? 'buy' :
                         data.kdjK > 80 && data.kdjK < data.kdjD ? 'sell' : 'hold';
        return {
          indicator: 'KDJ',
          signal: kdjSignal,
          strength: Math.abs(data.kdjK - data.kdjD) > 10 ? 4 : 3,
          description: data.kdjK > data.kdjD ? 'KDJ金叉' : 'KDJ死叉',
          value: data.kdjK
        };
        
      case 'volume':
        const volumeSignal = data.volume > 1000000 && data.changePercent > 0 ? 'buy' :
                           data.volume > 1000000 && data.changePercent < 0 ? 'sell' : 'hold';
        return {
          indicator: '成交量',
          signal: volumeSignal,
          strength: data.volume > 1500000 ? 4 : 3,
          description: data.volume > 1000000 ? '放量' : '缩量',
          value: data.volume
        };
        
      case 'bollinger':
        const bollSignal = data.price < data.bollingerLower ? 'buy' :
                          data.price > data.bollingerUpper ? 'sell' : 'hold';
        return {
          indicator: '布林带',
          signal: bollSignal,
          strength: 3,
          description: data.price < data.bollingerLower ? '触及下轨' : 
                      data.price > data.bollingerUpper ? '触及上轨' : '在中轨附近',
          value: data.price
        };
        
      default:
        return {
          indicator: '未知指标',
          signal: 'neutral',
          strength: 1,
          description: '无信号'
        };
    }
  }, []);

  /**
   * 执行综合分析
   * 基于选中的指标计算综合分析结果
   */
  const performAnalysis = useCallback(async () => {
    setIsAnalyzing(true);
    
    // 模拟分析延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 计算各指标信号
    const signals = selectedIndicators.map(calculateIndicatorSignal);
    
    // 计算综合信号
    const buySignals = signals.filter(s => s.signal === 'buy').length;
    const sellSignals = signals.filter(s => s.signal === 'sell').length;
    const totalStrength = signals.reduce((sum, s) => sum + s.strength, 0);
    const avgStrength = totalStrength / signals.length;
    
    let overallSignal: AnalysisResult['overallSignal'];
    let confidence: number;
    let recommendation: string;
    let riskLevel: AnalysisResult['riskLevel'];
    
    if (buySignals >= sellSignals * 2 && avgStrength >= 3.5) {
      overallSignal = 'strong_buy';
      confidence = Math.min(90, 60 + buySignals * 10);
      recommendation = '多个指标发出强烈买入信号，建议积极关注，但需注意风险控制';
      riskLevel = 'medium';
    } else if (buySignals > sellSignals) {
      overallSignal = 'buy';
      confidence = Math.min(80, 50 + buySignals * 8);
      recommendation = '指标偏向买入，可考虑适量建仓，密切关注后续变化';
      riskLevel = 'medium';
    } else if (sellSignals > buySignals) {
      overallSignal = 'sell';
      confidence = Math.min(80, 50 + sellSignals * 8);
      recommendation = '指标偏向卖出，建议谨慎操作，可考虑减仓';
      riskLevel = 'high';
    } else {
      overallSignal = 'hold';
      confidence = 60;
      recommendation = '指标信号分歧，建议观望等待更明确信号';
      riskLevel = 'low';
    }
    
    setAnalysisResult({
      overallSignal,
      confidence,
      signals,
      recommendation,
      riskLevel
    });
    
    setIsAnalyzing(false);
  }, [selectedIndicators, calculateIndicatorSignal]);

  /**
   * 处理指标选择变化
   */
  const handleIndicatorToggle = useCallback((indicatorId: string, checked: boolean) => {
    setSelectedIndicators(prev => 
      checked 
        ? [...prev, indicatorId]
        : prev.filter(id => id !== indicatorId)
    );
  }, []);

  /**
   * 获取信号颜色样式
   */
  const getSignalColor = useCallback((signal: string) => {
    switch (signal) {
      case 'buy':
      case 'strong_buy':
        return 'text-green-600 bg-green-50';
      case 'sell':
      case 'strong_sell':
        return 'text-red-600 bg-red-50';
      case 'hold':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  }, []);

  /**
   * 获取信号图标
   */
  const getSignalIcon = useCallback((signal: string) => {
    switch (signal) {
      case 'buy':
      case 'strong_buy':
        return <CheckCircle className="w-4 h-4" />;
      case 'sell':
      case 'strong_sell':
        return <XCircle className="w-4 h-4" />;
      case 'hold':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  }, []);

  /**
   * 按类别分组的指标
   */
  const indicatorsByCategory = useMemo(() => {
    return AVAILABLE_INDICATORS.reduce((acc, indicator) => {
      if (!acc[indicator.category]) {
        acc[indicator.category] = [];
      }
      acc[indicator.category].push(indicator);
      return acc;
    }, {} as Record<string, TechnicalIndicator[]>);
  }, []);

  const categoryNames = {
    trend: '趋势类指标',
    oscillator: '震荡类指标',
    volume: '成交量指标',
    support_resistance: '支撑阻力指标'
  };

  return (
    <div className="space-y-6">
      {/* 股票选择和指标配置 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            多指标组合分析器
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 股票代码输入 */}
          <div className="space-y-2">
            <Label htmlFor="stock-code">股票代码</Label>
            <div className="flex gap-2">
              <Input
                id="stock-code"
                placeholder="输入股票代码（如：000001）"
                value={stockCode}
                onChange={(e) => setStockCode(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={performAnalysis}
                disabled={selectedIndicators.length === 0 || isAnalyzing}
                className="min-w-[100px]"
              >
                {isAnalyzing ? '分析中...' : '开始分析'}
              </Button>
            </div>
          </div>

          {/* 指标选择 */}
          <div className="space-y-4">
            <Label>选择技术指标（至少选择2个）</Label>
            {Object.entries(indicatorsByCategory).map(([category, indicators]) => (
              <div key={category} className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">
                  {categoryNames[category as keyof typeof categoryNames]}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {indicators.map((indicator) => (
                    <div key={indicator.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                      <Checkbox
                        id={indicator.id}
                        checked={selectedIndicators.includes(indicator.id)}
                        onCheckedChange={(checked) => 
                          handleIndicatorToggle(indicator.id, checked as boolean)
                        }
                      />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          {indicator.icon}
                          <Label htmlFor={indicator.id} className="text-sm font-medium">
                            {indicator.name}
                          </Label>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {indicator.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="text-sm text-muted-foreground">
            已选择 {selectedIndicators.length} 个指标
            {selectedIndicators.length < 2 && (
              <span className="text-orange-600 ml-2">（至少需要选择2个指标）</span>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 分析结果 */}
      {analysisResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              综合分析结果
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 综合信号 */}
            <div className="p-4 border rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {getSignalIcon(analysisResult.overallSignal)}
                  <span className="font-semibold">综合信号</span>
                </div>
                <Badge className={getSignalColor(analysisResult.overallSignal)}>
                  {analysisResult.overallSignal.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>置信度</span>
                  <span className="font-medium">{analysisResult.confidence}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${analysisResult.confidence}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm">
                  <span>风险等级</span>
                  <Badge variant={analysisResult.riskLevel === 'high' ? 'destructive' : 
                                 analysisResult.riskLevel === 'medium' ? 'default' : 'secondary'}>
                    {analysisResult.riskLevel === 'high' ? '高风险' : 
                     analysisResult.riskLevel === 'medium' ? '中等风险' : '低风险'}
                  </Badge>
                </div>
              </div>
            </div>

            {/* 各指标详细信号 */}
            <div className="space-y-3">
              <h4 className="font-medium">各指标信号详情</h4>
              <div className="grid gap-3">
                {analysisResult.signals.map((signal, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getSignalIcon(signal.signal)}
                      <div>
                        <div className="font-medium">{signal.indicator}</div>
                        <div className="text-sm text-muted-foreground">{signal.description}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge className={getSignalColor(signal.signal)}>
                        {signal.signal.toUpperCase()}
                      </Badge>
                      <div className="text-xs text-muted-foreground mt-1">
                        强度: {'★'.repeat(signal.strength)}{'☆'.repeat(5 - signal.strength)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* 操作建议 */}
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="font-medium text-yellow-800 mb-2">操作建议</h4>
              <p className="text-sm text-yellow-700">{analysisResult.recommendation}</p>
            </div>

            {/* 风险提示 */}
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <h4 className="font-medium text-red-800 mb-2">⚠️ 风险提示</h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>• 技术分析仅供参考，不构成投资建议</li>
                <li>• 市场存在不确定性，请合理控制仓位</li>
                <li>• 建议结合基本面分析和市场环境综合判断</li>
                <li>• 设置合理的止损位，控制投资风险</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 使用说明 */}
      <Card>
        <CardHeader>
          <CardTitle>使用说明</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div>
            <strong>1. 指标选择：</strong>建议选择不同类型的指标进行组合分析，如趋势类+震荡类+成交量指标
          </div>
          <div>
            <strong>2. 信号强度：</strong>★越多表示信号越强，5星为最强信号
          </div>
          <div>
            <strong>3. 置信度：</strong>基于指标一致性和信号强度计算，越高表示可靠性越强
          </div>
          <div>
            <strong>4. 风险控制：</strong>无论信号如何，都应设置合理的止损位和仓位管理
          </div>
        </CardContent>
      </Card>
    </div>
  );
};