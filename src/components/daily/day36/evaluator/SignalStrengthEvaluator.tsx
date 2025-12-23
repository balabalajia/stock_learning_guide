/**
 * 指标信号强度评估器组件
 * 
 * 功能说明：
 * - 评估技术指标信号的强度和可靠性
 * - 提供多维度的信号分析
 * - 识别强信号和弱信号的特征
 * - 给出信号质量评分和操作建议
 * 
 * 设计理念：
 * - 科学的评估体系，多维度分析
 * - 直观的可视化展示
 * - 教育性强，帮助用户理解信号质量
 * - 实用性强，提供具体的操作指导
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Target, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  BarChart3,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Star,
  Zap,
  Shield,
  Eye
} from 'lucide-react';

// 信号评估维度
interface SignalDimension {
  id: string;
  name: string;
  description: string;
  weight: number; // 权重
  score: number; // 得分 0-100
}

// 信号评估结果
interface SignalEvaluation {
  overallScore: number; // 总体得分 0-100
  strength: 'very_weak' | 'weak' | 'moderate' | 'strong' | 'very_strong';
  reliability: number; // 可靠性 0-100
  dimensions: SignalDimension[];
  recommendation: string;
  riskLevel: 'low' | 'medium' | 'high';
  actionSuggestion: string;
}

// 市场环境类型
interface MarketEnvironment {
  trend: 'bull' | 'bear' | 'sideways';
  volatility: 'low' | 'medium' | 'high';
  volume: 'low' | 'medium' | 'high';
}

// 技术信号输入
interface TechnicalSignalInput {
  maSignal: 'bullish' | 'bearish' | 'neutral';
  macdSignal: 'bullish' | 'bearish' | 'neutral';
  rsiValue: number;
  kdjSignal: 'bullish' | 'bearish' | 'neutral';
  volumeChange: number; // 成交量变化百分比
  pricePosition: 'support' | 'resistance' | 'middle';
  trendStrength: number; // 趋势强度 1-10
}

export const SignalStrengthEvaluator: React.FC = () => {
  // 状态管理
  const [signalInput, setSignalInput] = useState<TechnicalSignalInput>({
    maSignal: 'neutral',
    macdSignal: 'neutral',
    rsiValue: 50,
    kdjSignal: 'neutral',
    volumeChange: 0,
    pricePosition: 'middle',
    trendStrength: 5
  });
  
  const [marketEnv, setMarketEnv] = useState<MarketEnvironment>({
    trend: 'sideways',
    volatility: 'medium',
    volume: 'medium'
  });
  
  const [evaluation, setEvaluation] = useState<SignalEvaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  /**
   * 计算单个维度得分
   */
  const calculateDimensionScore = useCallback((dimension: string): number => {
    switch (dimension) {
      case 'consistency':
        // 一致性：多个指标是否发出相同信号
        const bullishSignals = [
          signalInput.maSignal === 'bullish',
          signalInput.macdSignal === 'bullish',
          signalInput.rsiValue < 30 || (signalInput.rsiValue > 50 && signalInput.rsiValue < 70),
          signalInput.kdjSignal === 'bullish'
        ].filter(Boolean).length;
        
        const bearishSignals = [
          signalInput.maSignal === 'bearish',
          signalInput.macdSignal === 'bearish',
          signalInput.rsiValue > 70 || (signalInput.rsiValue < 50 && signalInput.rsiValue > 30),
          signalInput.kdjSignal === 'bearish'
        ].filter(Boolean).length;
        
        const maxConsistency = Math.max(bullishSignals, bearishSignals);
        return (maxConsistency / 4) * 100;
        
      case 'timing':
        // 时机：基于RSI和KDJ的时机判断
        let timingScore = 50;
        if (signalInput.rsiValue < 30 || signalInput.rsiValue > 70) {
          timingScore += 30; // 极端区域，时机较好
        } else if (signalInput.rsiValue < 40 || signalInput.rsiValue > 60) {
          timingScore += 15; // 偏离中性区域
        }
        
        if (signalInput.kdjSignal !== 'neutral') {
          timingScore += 20; // KDJ有明确信号
        }
        
        return Math.min(timingScore, 100);
        
      case 'volume':
        // 成交量确认
        const absVolumeChange = Math.abs(signalInput.volumeChange);
        if (absVolumeChange > 50) return 90;
        if (absVolumeChange > 30) return 75;
        if (absVolumeChange > 15) return 60;
        if (absVolumeChange > 5) return 45;
        return 20;
        
      case 'position':
        // 价格位置
        if (signalInput.pricePosition === 'support') return 80;
        if (signalInput.pricePosition === 'resistance') return 75;
        return 40; // middle position
        
      case 'trend':
        // 趋势强度
        return signalInput.trendStrength * 10;
        
      case 'environment':
        // 市场环境适应性
        let envScore = 50;
        
        // 趋势环境加分
        if (marketEnv.trend === 'bull') envScore += 20;
        else if (marketEnv.trend === 'bear') envScore += 10;
        
        // 波动性影响
        if (marketEnv.volatility === 'low') envScore += 15;
        else if (marketEnv.volatility === 'high') envScore -= 10;
        
        // 成交量影响
        if (marketEnv.volume === 'high') envScore += 15;
        else if (marketEnv.volume === 'low') envScore -= 10;
        
        return Math.max(0, Math.min(100, envScore));
        
      default:
        return 50;
    }
  }, [signalInput, marketEnv]);

  /**
   * 执行信号强度评估
   */
  const evaluateSignal = useCallback(async () => {
    setIsEvaluating(true);
    
    // 模拟评估延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 定义评估维度
    const dimensions: SignalDimension[] = [
      {
        id: 'consistency',
        name: '信号一致性',
        description: '多个指标是否发出相同方向的信号',
        weight: 0.25,
        score: calculateDimensionScore('consistency')
      },
      {
        id: 'timing',
        name: '入场时机',
        description: '当前是否为较好的买卖时机',
        weight: 0.20,
        score: calculateDimensionScore('timing')
      },
      {
        id: 'volume',
        name: '成交量确认',
        description: '成交量是否支持价格走势',
        weight: 0.15,
        score: calculateDimensionScore('volume')
      },
      {
        id: 'position',
        name: '价格位置',
        description: '当前价格在关键位置的表现',
        weight: 0.15,
        score: calculateDimensionScore('position')
      },
      {
        id: 'trend',
        name: '趋势强度',
        description: '主要趋势的强弱程度',
        weight: 0.15,
        score: calculateDimensionScore('trend')
      },
      {
        id: 'environment',
        name: '市场环境',
        description: '当前市场环境对信号的影响',
        weight: 0.10,
        score: calculateDimensionScore('environment')
      }
    ];
    
    // 计算加权总分
    const overallScore = dimensions.reduce((sum, dim) => sum + dim.score * dim.weight, 0);
    
    // 确定信号强度等级
    let strength: SignalEvaluation['strength'];
    if (overallScore >= 80) strength = 'very_strong';
    else if (overallScore >= 65) strength = 'strong';
    else if (overallScore >= 50) strength = 'moderate';
    else if (overallScore >= 35) strength = 'weak';
    else strength = 'very_weak';
    
    // 计算可靠性
    const reliability = Math.min(100, overallScore + (dimensions[0].score * 0.3)); // 一致性权重更高
    
    // 生成建议和风险评估
    let recommendation: string;
    let riskLevel: SignalEvaluation['riskLevel'];
    let actionSuggestion: string;
    
    if (strength === 'very_strong') {
      recommendation = '信号质量极佳，多个维度都显示强烈信号，可以考虑积极操作';
      riskLevel = 'low';
      actionSuggestion = '建议适当加大仓位，但仍需设置止损';
    } else if (strength === 'strong') {
      recommendation = '信号质量良好，大部分维度支持操作，可以正常建仓';
      riskLevel = 'low';
      actionSuggestion = '按正常仓位操作，密切关注后续变化';
    } else if (strength === 'moderate') {
      recommendation = '信号质量一般，存在一定分歧，建议谨慎操作';
      riskLevel = 'medium';
      actionSuggestion = '可以小仓位试探，等待更明确信号';
    } else if (strength === 'weak') {
      recommendation = '信号质量较差，不建议大幅操作，以观望为主';
      riskLevel = 'high';
      actionSuggestion = '建议观望，或极小仓位操作';
    } else {
      recommendation = '信号质量很差，存在较大风险，不建议操作';
      riskLevel = 'high';
      actionSuggestion = '强烈建议观望，等待更好机会';
    }
    
    setEvaluation({
      overallScore,
      strength,
      reliability,
      dimensions,
      recommendation,
      riskLevel,
      actionSuggestion
    });
    
    setIsEvaluating(false);
  }, [calculateDimensionScore]);

  /**
   * 获取强度等级颜色
   */
  const getStrengthColor = useCallback((strength: string) => {
    switch (strength) {
      case 'very_strong': return 'text-green-700 bg-green-100';
      case 'strong': return 'text-green-600 bg-green-50';
      case 'moderate': return 'text-yellow-600 bg-yellow-50';
      case 'weak': return 'text-orange-600 bg-orange-50';
      case 'very_weak': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  }, []);

  /**
   * 获取强度等级图标
   */
  const getStrengthIcon = useCallback((strength: string) => {
    switch (strength) {
      case 'very_strong': return <Star className="w-4 h-4" />;
      case 'strong': return <CheckCircle className="w-4 h-4" />;
      case 'moderate': return <Activity className="w-4 h-4" />;
      case 'weak': return <AlertTriangle className="w-4 h-4" />;
      case 'very_weak': return <XCircle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  }, []);

  /**
   * 获取强度等级文本
   */
  const getStrengthText = useCallback((strength: string) => {
    switch (strength) {
      case 'very_strong': return '极强';
      case 'strong': return '强';
      case 'moderate': return '中等';
      case 'weak': return '弱';
      case 'very_weak': return '极弱';
      default: return '未知';
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* 信号输入配置 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            技术信号输入
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="indicators" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="indicators">技术指标</TabsTrigger>
              <TabsTrigger value="market">市场环境</TabsTrigger>
              <TabsTrigger value="position">价格位置</TabsTrigger>
            </TabsList>

            <TabsContent value="indicators" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>均线信号</Label>
                  <div className="flex gap-2">
                    {['bullish', 'neutral', 'bearish'].map((signal) => (
                      <Button
                        key={signal}
                        variant={signalInput.maSignal === signal ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSignalInput(prev => ({ ...prev, maSignal: signal as any }))}
                      >
                        {signal === 'bullish' ? '看涨' : signal === 'bearish' ? '看跌' : '中性'}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>MACD信号</Label>
                  <div className="flex gap-2">
                    {['bullish', 'neutral', 'bearish'].map((signal) => (
                      <Button
                        key={signal}
                        variant={signalInput.macdSignal === signal ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSignalInput(prev => ({ ...prev, macdSignal: signal as any }))}
                      >
                        {signal === 'bullish' ? '金叉' : signal === 'bearish' ? '死叉' : '中性'}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>RSI数值</Label>
                  <Input
                    type="number"
                    value={signalInput.rsiValue}
                    onChange={(e) => setSignalInput(prev => ({ 
                      ...prev, 
                      rsiValue: parseFloat(e.target.value) || 50 
                    }))}
                    min="0"
                    max="100"
                  />
                  <div className="text-xs text-muted-foreground">
                    {signalInput.rsiValue < 30 ? '超卖区域' : 
                     signalInput.rsiValue > 70 ? '超买区域' : '正常区域'}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>KDJ信号</Label>
                  <div className="flex gap-2">
                    {['bullish', 'neutral', 'bearish'].map((signal) => (
                      <Button
                        key={signal}
                        variant={signalInput.kdjSignal === signal ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSignalInput(prev => ({ ...prev, kdjSignal: signal as any }))}
                      >
                        {signal === 'bullish' ? '金叉' : signal === 'bearish' ? '死叉' : '中性'}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>成交量变化 (%)</Label>
                  <Input
                    type="number"
                    value={signalInput.volumeChange}
                    onChange={(e) => setSignalInput(prev => ({ 
                      ...prev, 
                      volumeChange: parseFloat(e.target.value) || 0 
                    }))}
                    placeholder="如：+25表示放量25%"
                  />
                </div>

                <div className="space-y-2">
                  <Label>趋势强度 (1-10)</Label>
                  <Input
                    type="number"
                    value={signalInput.trendStrength}
                    onChange={(e) => setSignalInput(prev => ({ 
                      ...prev, 
                      trendStrength: parseInt(e.target.value) || 5 
                    }))}
                    min="1"
                    max="10"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="market" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>市场趋势</Label>
                  <div className="flex flex-col gap-2">
                    {[
                      { value: 'bull', label: '牛市', icon: <TrendingUp className="w-4 h-4" /> },
                      { value: 'sideways', label: '震荡', icon: <Activity className="w-4 h-4" /> },
                      { value: 'bear', label: '熊市', icon: <TrendingDown className="w-4 h-4" /> }
                    ].map((trend) => (
                      <Button
                        key={trend.value}
                        variant={marketEnv.trend === trend.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setMarketEnv(prev => ({ ...prev, trend: trend.value as any }))}
                        className="justify-start"
                      >
                        {trend.icon}
                        {trend.label}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>市场波动性</Label>
                  <div className="flex flex-col gap-2">
                    {['low', 'medium', 'high'].map((vol) => (
                      <Button
                        key={vol}
                        variant={marketEnv.volatility === vol ? "default" : "outline"}
                        size="sm"
                        onClick={() => setMarketEnv(prev => ({ ...prev, volatility: vol as any }))}
                      >
                        {vol === 'low' ? '低波动' : vol === 'medium' ? '中波动' : '高波动'}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>整体成交量</Label>
                  <div className="flex flex-col gap-2">
                    {['low', 'medium', 'high'].map((vol) => (
                      <Button
                        key={vol}
                        variant={marketEnv.volume === vol ? "default" : "outline"}
                        size="sm"
                        onClick={() => setMarketEnv(prev => ({ ...prev, volume: vol as any }))}
                      >
                        {vol === 'low' ? '低量' : vol === 'medium' ? '正常' : '高量'}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="position" className="space-y-4">
              <div className="space-y-2">
                <Label>当前价格位置</Label>
                <div className="flex gap-2">
                  {[
                    { value: 'support', label: '支撑位附近', desc: '价格在重要支撑位附近' },
                    { value: 'middle', label: '中间区域', desc: '价格在支撑阻力之间' },
                    { value: 'resistance', label: '阻力位附近', desc: '价格在重要阻力位附近' }
                  ].map((pos) => (
                    <div key={pos.value} className="flex-1">
                      <Button
                        variant={signalInput.pricePosition === pos.value ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSignalInput(prev => ({ ...prev, pricePosition: pos.value as any }))}
                        className="w-full"
                      >
                        {pos.label}
                      </Button>
                      <p className="text-xs text-muted-foreground mt-1">{pos.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-6">
            <Button 
              onClick={evaluateSignal}
              disabled={isEvaluating}
              className="w-full"
            >
              {isEvaluating ? '评估中...' : '开始评估信号强度'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 评估结果 */}
      {evaluation && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              信号强度评估结果
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 总体评分 */}
            <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  {getStrengthIcon(evaluation.strength)}
                  <div>
                    <h3 className="text-lg font-semibold">信号强度评级</h3>
                    <p className="text-sm text-muted-foreground">综合多维度分析结果</p>
                  </div>
                </div>
                <Badge className={getStrengthColor(evaluation.strength)}>
                  {getStrengthText(evaluation.strength)}
                </Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>综合得分</span>
                    <span className="font-medium">{evaluation.overallScore.toFixed(1)}/100</span>
                  </div>
                  <Progress value={evaluation.overallScore} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>可靠性</span>
                    <span className="font-medium">{evaluation.reliability.toFixed(1)}%</span>
                  </div>
                  <Progress value={evaluation.reliability} className="h-2" />
                </div>
              </div>
            </div>

            {/* 各维度详细评分 */}
            <div className="space-y-4">
              <h4 className="font-medium">各维度评分详情</h4>
              <div className="grid gap-3">
                {evaluation.dimensions.map((dimension) => (
                  <div key={dimension.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h5 className="font-medium">{dimension.name}</h5>
                        <p className="text-sm text-muted-foreground">{dimension.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold">
                          {dimension.score.toFixed(0)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          权重 {(dimension.weight * 100).toFixed(0)}%
                        </div>
                      </div>
                    </div>
                    <Progress value={dimension.score} className="h-2" />
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* 操作建议 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2 flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  分析建议
                </h4>
                <p className="text-sm text-blue-700">{evaluation.recommendation}</p>
              </div>

              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-medium text-green-800 mb-2 flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  操作建议
                </h4>
                <p className="text-sm text-green-700">{evaluation.actionSuggestion}</p>
              </div>
            </div>

            {/* 风险提示 */}
            <div className={`p-4 border rounded-lg ${
              evaluation.riskLevel === 'high' ? 'bg-red-50 border-red-200' :
              evaluation.riskLevel === 'medium' ? 'bg-yellow-50 border-yellow-200' :
              'bg-green-50 border-green-200'
            }`}>
              <h4 className={`font-medium mb-2 flex items-center gap-2 ${
                evaluation.riskLevel === 'high' ? 'text-red-800' :
                evaluation.riskLevel === 'medium' ? 'text-yellow-800' :
                'text-green-800'
              }`}>
                <Shield className="w-4 h-4" />
                风险等级：{evaluation.riskLevel === 'high' ? '高风险' : 
                         evaluation.riskLevel === 'medium' ? '中等风险' : '低风险'}
              </h4>
              <ul className={`text-sm space-y-1 ${
                evaluation.riskLevel === 'high' ? 'text-red-700' :
                evaluation.riskLevel === 'medium' ? 'text-yellow-700' :
                'text-green-700'
              }`}>
                <li>• 信号评估仅供参考，不构成投资建议</li>
                <li>• 市场变化快速，需要动态调整判断</li>
                <li>• 建议结合基本面分析和资金管理</li>
                <li>• 设置合理止损，控制投资风险</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 使用说明 */}
      <Card>
        <CardHeader>
          <CardTitle>评估说明</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div>
            <strong>评估维度：</strong>
            <ul className="mt-1 space-y-1 ml-4">
              <li>• <strong>信号一致性</strong>：多个指标方向的一致程度</li>
              <li>• <strong>入场时机</strong>：当前时点的买卖时机质量</li>
              <li>• <strong>成交量确认</strong>：成交量对价格走势的支撑</li>
              <li>• <strong>价格位置</strong>：在关键技术位置的表现</li>
              <li>• <strong>趋势强度</strong>：主要趋势的强弱程度</li>
              <li>• <strong>市场环境</strong>：整体市场环境的影响</li>
            </ul>
          </div>
          <div>
            <strong>评分标准：</strong>80分以上为极强信号，65-80分为强信号，50-65分为中等信号，35-50分为弱信号，35分以下为极弱信号
          </div>
          <div>
            <strong>使用建议：</strong>评估结果应与个人风险承受能力、资金管理策略相结合，不应作为唯一的投资依据
          </div>
        </CardContent>
      </Card>
    </div>
  );
};