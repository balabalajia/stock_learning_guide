/**
 * RSI背离分析器组件
 * 
 * 功能说明：
 * - 识别和分析RSI的顶背离和底背离现象
 * - 提供背离信号的可靠性评估
 * - 支持多种背离模式的检测
 * - 给出基于背离分析的操作建议
 * 
 * 教学目标：
 * - 理解RSI背离的形成原理
 * - 学会识别有效的背离信号
 * - 掌握背离分析的实战应用
 */

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle,
  BarChart3,
  Target,
  Zap,
  Eye
} from 'lucide-react';

/**
 * 价格点数据接口
 */
interface PricePoint {
  date: string;
  price: number;
  rsi: number;
  isHigh?: boolean;
  isLow?: boolean;
}

/**
 * 背离类型定义
 */
type DivergenceType = 'bullish' | 'bearish' | 'hidden_bullish' | 'hidden_bearish' | 'none';

/**
 * 背离分析结果接口
 */
interface DivergenceAnalysis {
  type: DivergenceType;
  strength: number; // 背离强度 0-100
  reliability: number; // 可靠性 0-100
  description: string;
  recommendation: string;
  riskLevel: 'low' | 'medium' | 'high';
  timeframe: string;
}

/**
 * RSI背离分析器主组件
 */
export const RSIDivergenceAnalyzer: React.FC = () => {
  // 组件状态管理
  const [selectedScenario, setSelectedScenario] = useState<string>('bullish');
  const [customData, setCustomData] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<DivergenceAnalysis | null>(null);

  /**
   * 预设的背离场景数据
   */
  const divergenceScenarios = {
    bullish: {
      name: '经典底背离',
      description: '股价创新低，RSI未创新低',
      data: [
        { date: '2024-01-15', price: 25.50, rsi: 35, isLow: false },
        { date: '2024-01-22', price: 24.80, rsi: 28, isLow: true },
        { date: '2024-01-29', price: 26.20, rsi: 42, isLow: false },
        { date: '2024-02-05', price: 24.20, rsi: 32, isLow: true },
        { date: '2024-02-12', price: 25.80, rsi: 45, isLow: false }
      ] as PricePoint[]
    },
    bearish: {
      name: '经典顶背离',
      description: '股价创新高，RSI未创新高',
      data: [
        { date: '2024-01-15', price: 28.50, rsi: 65, isHigh: false },
        { date: '2024-01-22', price: 30.20, rsi: 78, isHigh: true },
        { date: '2024-01-29', price: 29.10, rsi: 58, isHigh: false },
        { date: '2024-02-05', price: 31.50, rsi: 72, isHigh: true },
        { date: '2024-02-12', price: 29.80, rsi: 62, isHigh: false }
      ] as PricePoint[]
    },
    hidden_bullish: {
      name: '隐藏底背离',
      description: '价格高点抬高，RSI高点降低',
      data: [
        { date: '2024-01-15', price: 22.50, rsi: 45, isHigh: false },
        { date: '2024-01-22', price: 24.80, rsi: 58, isHigh: true },
        { date: '2024-01-29', price: 23.20, rsi: 42, isHigh: false },
        { date: '2024-02-05', price: 25.20, rsi: 52, isHigh: true },
        { date: '2024-02-12', price: 24.10, rsi: 48, isHigh: false }
      ] as PricePoint[]
    },
    hidden_bearish: {
      name: '隐藏顶背离',
      description: '价格低点降低，RSI低点抬高',
      data: [
        { date: '2024-01-15', price: 28.50, rsi: 55, isLow: false },
        { date: '2024-01-22', price: 26.20, rsi: 42, isLow: true },
        { date: '2024-01-29', price: 27.80, rsi: 52, isLow: false },
        { date: '2024-02-05', price: 25.50, rsi: 48, isLow: true },
        { date: '2024-02-12', price: 27.20, rsi: 55, isLow: false }
      ] as PricePoint[]
    },
    no_divergence: {
      name: '无背离',
      description: '价格和RSI同步运动',
      data: [
        { date: '2024-01-15', price: 25.50, rsi: 50, isHigh: false },
        { date: '2024-01-22', price: 27.20, rsi: 62, isHigh: true },
        { date: '2024-01-29', price: 26.10, rsi: 48, isHigh: false },
        { date: '2024-02-05', price: 28.50, rsi: 68, isHigh: true },
        { date: '2024-02-12', price: 27.80, rsi: 58, isHigh: false }
      ] as PricePoint[]
    }
  };

  /**
   * 分析背离现象
   * 检测价格和RSI之间的背离关系
   */
  const analyzeDivergence = (data: PricePoint[]): DivergenceAnalysis => {
    if (data.length < 4) {
      return {
        type: 'none',
        strength: 0,
        reliability: 0,
        description: '数据不足，无法分析背离',
        recommendation: '需要更多数据点进行分析',
        riskLevel: 'low',
        timeframe: '不适用'
      };
    }

    // 找出高点和低点
    const highs = data.filter(point => point.isHigh);
    const lows = data.filter(point => point.isLow);

    // 分析顶背离
    if (highs.length >= 2) {
      const lastTwo = highs.slice(-2);
      const priceDirection = lastTwo[1].price > lastTwo[0].price ? 'up' : 'down';
      const rsiDirection = lastTwo[1].rsi > lastTwo[0].rsi ? 'up' : 'down';

      if (priceDirection === 'up' && rsiDirection === 'down') {
        // 经典顶背离
        const strength = Math.min(90, 60 + Math.abs(lastTwo[1].rsi - lastTwo[0].rsi));
        const reliability = lastTwo[0].rsi > 70 && lastTwo[1].rsi > 70 ? 85 : 70;
        
        return {
          type: 'bearish',
          strength,
          reliability,
          description: `价格从${lastTwo[0].price.toFixed(2)}涨至${lastTwo[1].price.toFixed(2)}，但RSI从${lastTwo[0].rsi.toFixed(1)}降至${lastTwo[1].rsi.toFixed(1)}`,
          recommendation: '出现顶背离信号，建议减仓或卖出，设置止损保护利润',
          riskLevel: 'high',
          timeframe: '短中期'
        };
      }

      if (priceDirection === 'down' && rsiDirection === 'up') {
        // 隐藏顶背离
        return {
          type: 'hidden_bearish',
          strength: 65,
          reliability: 60,
          description: `价格从${lastTwo[0].price.toFixed(2)}跌至${lastTwo[1].price.toFixed(2)}，但RSI从${lastTwo[0].rsi.toFixed(1)}升至${lastTwo[1].rsi.toFixed(1)}`,
          recommendation: '隐藏顶背离，趋势可能继续下跌，谨慎操作',
          riskLevel: 'medium',
          timeframe: '中期'
        };
      }
    }

    // 分析底背离
    if (lows.length >= 2) {
      const lastTwo = lows.slice(-2);
      const priceDirection = lastTwo[1].price > lastTwo[0].price ? 'up' : 'down';
      const rsiDirection = lastTwo[1].rsi > lastTwo[0].rsi ? 'up' : 'down';

      if (priceDirection === 'down' && rsiDirection === 'up') {
        // 经典底背离
        const strength = Math.min(90, 60 + Math.abs(lastTwo[1].rsi - lastTwo[0].rsi));
        const reliability = lastTwo[0].rsi < 30 && lastTwo[1].rsi < 30 ? 85 : 70;
        
        return {
          type: 'bullish',
          strength,
          reliability,
          description: `价格从${lastTwo[0].price.toFixed(2)}跌至${lastTwo[1].price.toFixed(2)}，但RSI从${lastTwo[0].rsi.toFixed(1)}升至${lastTwo[1].rsi.toFixed(1)}`,
          recommendation: '出现底背离信号，可考虑分批买入，但需确认趋势反转',
          riskLevel: 'medium',
          timeframe: '短中期'
        };
      }

      if (priceDirection === 'up' && rsiDirection === 'down') {
        // 隐藏底背离
        return {
          type: 'hidden_bullish',
          strength: 65,
          reliability: 60,
          description: `价格从${lastTwo[0].price.toFixed(2)}涨至${lastTwo[1].price.toFixed(2)}，但RSI从${lastTwo[0].rsi.toFixed(1)}降至${lastTwo[1].rsi.toFixed(1)}`,
          recommendation: '隐藏底背离，上升趋势可能继续，可考虑逢低买入',
          riskLevel: 'low',
          timeframe: '中期'
        };
      }
    }

    // 无背离
    return {
      type: 'none',
      strength: 0,
      reliability: 50,
      description: '价格和RSI走势基本同步，未发现明显背离',
      recommendation: '暂无背离信号，继续观察价格和RSI的走势',
      riskLevel: 'low',
      timeframe: '不适用'
    };
  };

  /**
   * 当前分析结果
   */
  const currentAnalysis = useMemo(() => {
    const scenario = divergenceScenarios[selectedScenario as keyof typeof divergenceScenarios];
    return analyzeDivergence(scenario.data);
  }, [selectedScenario]);

  /**
   * 获取背离类型的显示信息
   */
  const getDivergenceInfo = (type: DivergenceType) => {
    switch (type) {
      case 'bullish':
        return {
          name: '底背离',
          icon: <TrendingUp className="h-5 w-5 text-green-600" />,
          color: 'bg-green-600',
          textColor: 'text-green-600'
        };
      case 'bearish':
        return {
          name: '顶背离',
          icon: <TrendingDown className="h-5 w-5 text-red-600" />,
          color: 'bg-red-600',
          textColor: 'text-red-600'
        };
      case 'hidden_bullish':
        return {
          name: '隐藏底背离',
          icon: <TrendingUp className="h-5 w-5 text-blue-600" />,
          color: 'bg-blue-600',
          textColor: 'text-blue-600'
        };
      case 'hidden_bearish':
        return {
          name: '隐藏顶背离',
          icon: <TrendingDown className="h-5 w-5 text-orange-600" />,
          color: 'bg-orange-600',
          textColor: 'text-orange-600'
        };
      default:
        return {
          name: '无背离',
          icon: <BarChart3 className="h-5 w-5 text-gray-600" />,
          color: 'bg-gray-600',
          textColor: 'text-gray-600'
        };
    }
  };

  /**
   * 获取可靠性等级
   */
  const getReliabilityLevel = (reliability: number) => {
    if (reliability >= 80) return { level: '高', color: 'default' as const };
    if (reliability >= 60) return { level: '中', color: 'secondary' as const };
    return { level: '低', color: 'destructive' as const };
  };

  /**
   * 解析自定义数据
   */
  const parseCustomData = () => {
    try {
      const lines = customData.trim().split('\n');
      const data: PricePoint[] = [];
      
      lines.forEach((line, index) => {
        const parts = line.split(',').map(p => p.trim());
        if (parts.length >= 3) {
          data.push({
            date: parts[0] || `Day ${index + 1}`,
            price: parseFloat(parts[1]),
            rsi: parseFloat(parts[2]),
            isHigh: parts[3] === 'H',
            isLow: parts[3] === 'L'
          });
        }
      });
      
      if (data.length >= 4) {
        const analysis = analyzeDivergence(data);
        setAnalysisResult(analysis);
      } else {
        alert('请输入至少4行数据');
      }
    } catch (error) {
      alert('数据格式错误，请检查输入');
    }
  };

  const divergenceInfo = getDivergenceInfo(currentAnalysis.type);
  const reliabilityInfo = getReliabilityLevel(currentAnalysis.reliability);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="h-5 w-5" />
          RSI背离分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          识别和分析RSI背离现象，提供基于背离的交易信号
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        <Tabs value={selectedScenario} onValueChange={setSelectedScenario}>
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-5">
            <TabsTrigger value="bullish">底背离</TabsTrigger>
            <TabsTrigger value="bearish">顶背离</TabsTrigger>
            <TabsTrigger value="hidden_bullish">隐藏底背离</TabsTrigger>
            <TabsTrigger value="hidden_bearish">隐藏顶背离</TabsTrigger>
            <TabsTrigger value="no_divergence">无背离</TabsTrigger>
          </TabsList>

          {Object.entries(divergenceScenarios).map(([key, scenario]) => (
            <TabsContent key={key} value={key} className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">{scenario.name}</h4>
                <p className="text-sm text-muted-foreground mb-3">{scenario.description}</p>
                
                {/* 数据表格 */}
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">日期</th>
                        <th className="text-left p-2">价格</th>
                        <th className="text-left p-2">RSI</th>
                        <th className="text-left p-2">标记</th>
                      </tr>
                    </thead>
                    <tbody>
                      {scenario.data.map((point, index) => (
                        <tr key={index} className="border-b">
                          <td className="p-2">{point.date}</td>
                          <td className="p-2">¥{point.price.toFixed(2)}</td>
                          <td className="p-2">{point.rsi.toFixed(1)}</td>
                          <td className="p-2">
                            {point.isHigh && <Badge variant="destructive">高点</Badge>}
                            {point.isLow && <Badge variant="secondary">低点</Badge>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {/* 分析结果显示 */}
        <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {divergenceInfo.icon}
              <div>
                <h3 className="text-lg font-semibold">{divergenceInfo.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {currentAnalysis.description}
                </p>
              </div>
            </div>
            <div className="text-right">
              <Badge variant={reliabilityInfo.color}>
                可靠性: {reliabilityInfo.level}
              </Badge>
              <div className="text-sm text-muted-foreground mt-1">
                {currentAnalysis.timeframe}
              </div>
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-sm font-medium">背离强度：</span>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${divergenceInfo.color}`}
                      style={{ width: `${currentAnalysis.strength}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{currentAnalysis.strength}%</span>
                </div>
              </div>
              
              <div>
                <span className="text-sm font-medium">可靠性：</span>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full bg-blue-600"
                      style={{ width: `${currentAnalysis.reliability}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{currentAnalysis.reliability}%</span>
                </div>
              </div>
            </div>
            
            <div className="p-3 bg-white rounded border-l-4 border-blue-500">
              <p className="text-sm">
                <strong>操作建议：</strong>{currentAnalysis.recommendation}
              </p>
            </div>
          </div>
        </div>

        <Separator />

        {/* 自定义数据分析 */}
        <div className="space-y-4">
          <h4 className="font-semibold">自定义数据分析</h4>
          <div className="space-y-3">
            <Label htmlFor="custom-data">
              输入数据 (格式: 日期,价格,RSI,标记)
            </Label>
            <textarea
              id="custom-data"
              className="w-full h-32 p-3 border rounded-md resize-none"
              value={customData}
              onChange={(e) => setCustomData(e.target.value)}
              placeholder={`2024-01-15,25.50,35,L
2024-01-22,24.80,28,L
2024-01-29,26.20,42
2024-02-05,24.20,32,L
标记: H=高点, L=低点`}
            />
            <Button onClick={parseCustomData} className="w-full">
              <Target className="h-4 w-4 mr-2" />
              分析自定义数据
            </Button>
          </div>
          
          {analysisResult && (
            <div className="p-4 bg-muted rounded-lg">
              <h5 className="font-semibold mb-2">自定义数据分析结果</h5>
              <div className="space-y-2 text-sm">
                <p><strong>背离类型：</strong>{getDivergenceInfo(analysisResult.type).name}</p>
                <p><strong>描述：</strong>{analysisResult.description}</p>
                <p><strong>建议：</strong>{analysisResult.recommendation}</p>
                <p><strong>强度：</strong>{analysisResult.strength}%</p>
                <p><strong>可靠性：</strong>{analysisResult.reliability}%</p>
              </div>
            </div>
          )}
        </div>

        {/* 背离类型说明 */}
        <div className="space-y-3 p-4 bg-muted rounded-lg">
          <h4 className="font-semibold">背离类型说明</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                <strong>经典底背离</strong>
              </div>
              <p>价格创新低，RSI未创新低，预示可能反弹</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-red-600" />
                <strong>经典顶背离</strong>
              </div>
              <p>价格创新高，RSI未创新高，预示可能回调</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <strong>隐藏底背离</strong>
              </div>
              <p>上升趋势中的回调，趋势可能继续</p>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-orange-600" />
                <strong>隐藏顶背离</strong>
              </div>
              <p>下降趋势中的反弹，趋势可能继续</p>
            </div>
          </div>
        </div>

        {/* 使用提示 */}
        <div className="space-y-2 p-4 bg-yellow-50 rounded-lg">
          <h4 className="font-semibold text-yellow-900 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            背离分析要点
          </h4>
          <ul className="text-sm text-yellow-800 space-y-1">
            <li>• 背离信号需要在超买超卖区域确认更可靠</li>
            <li>• 多次背离比单次背离更有说服力</li>
            <li>• 背离只是预警信号，需要等待价格确认</li>
            <li>• 结合成交量和其他技术指标提高准确率</li>
            <li>• 隐藏背离通常确认趋势延续</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};