/**
 * RSI信号检测器组件
 * 
 * 功能说明：
 * - 自动检测RSI的超买超卖信号
 * - 提供实时的买卖信号提示
 * - 支持自定义超买超卖阈值
 * - 显示信号强度和可靠性评估
 * 
 * 教学目标：
 * - 学会识别RSI的买卖信号
 * - 理解超买超卖区域的含义
 * - 掌握信号确认的重要性
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  XCircle,
  Target,
  Activity
} from 'lucide-react';

/**
 * RSI信号类型定义
 */
type SignalType = 'buy' | 'sell' | 'neutral' | 'strong_buy' | 'strong_sell';

/**
 * RSI信号接口定义
 */
interface RSISignal {
  type: SignalType;
  strength: number; // 信号强度 0-100
  description: string;
  recommendation: string;
  riskLevel: 'low' | 'medium' | 'high';
}

/**
 * 市场数据接口定义
 */
interface MarketData {
  symbol: string;
  currentPrice: number;
  rsi: number;
  trend: 'up' | 'down' | 'sideways';
  volume: number;
}

/**
 * RSI信号检测器主组件
 */
export const RSISignalDetector: React.FC = () => {
  // 组件状态管理
  const [rsiValue, setRsiValue] = useState<number>(50); // 当前RSI值
  const [overboughtLevel, setOverboughtLevel] = useState<number>(70); // 超买阈值
  const [oversoldLevel, setOversoldLevel] = useState<number>(30); // 超卖阈值
  const [strongOverboughtLevel, setStrongOverboughtLevel] = useState<number>(80); // 强超买阈值
  const [strongOversoldLevel, setStrongOversoldLevel] = useState<number>(20); // 强超卖阈值
  const [currentPrice, setCurrentPrice] = useState<number>(25.50); // 当前价格
  const [trendDirection, setTrendDirection] = useState<'up' | 'down' | 'sideways'>('up'); // 趋势方向
  const [volumeConfirmation, setVolumeConfirmation] = useState<boolean>(false); // 成交量确认

  /**
   * 预设的市场场景数据
   */
  const marketScenarios: MarketData[] = [
    {
      symbol: '强势上涨股',
      currentPrice: 28.50,
      rsi: 75,
      trend: 'up',
      volume: 120
    },
    {
      symbol: '超买回调股',
      currentPrice: 32.80,
      rsi: 85,
      trend: 'up',
      volume: 80
    },
    {
      symbol: '超卖反弹股',
      currentPrice: 18.20,
      rsi: 25,
      trend: 'down',
      volume: 150
    },
    {
      symbol: '横盘整理股',
      currentPrice: 22.60,
      rsi: 55,
      trend: 'sideways',
      volume: 90
    },
    {
      symbol: '弱势下跌股',
      currentPrice: 15.40,
      rsi: 35,
      trend: 'down',
      volume: 110
    }
  ];

  /**
   * 检测RSI信号
   * 根据RSI值和市场环境生成买卖信号
   */
  const detectRSISignal = (
    rsi: number,
    trend: 'up' | 'down' | 'sideways',
    volumeConfirmed: boolean
  ): RSISignal => {
    // 强超买信号
    if (rsi >= strongOverboughtLevel) {
      return {
        type: 'strong_sell',
        strength: Math.min(95, 70 + (rsi - strongOverboughtLevel) * 2),
        description: `RSI达到${rsi.toFixed(1)}，进入强超买区域`,
        recommendation: '建议减仓或卖出，警惕价格回调风险',
        riskLevel: 'high'
      };
    }
    
    // 超买信号
    if (rsi >= overboughtLevel) {
      const strength = trend === 'up' && volumeConfirmed ? 60 : 75;
      return {
        type: 'sell',
        strength,
        description: `RSI达到${rsi.toFixed(1)}，进入超买区域`,
        recommendation: trend === 'up' ? '上升趋势中谨慎减仓' : '考虑卖出获利了结',
        riskLevel: trend === 'up' ? 'medium' : 'high'
      };
    }
    
    // 强超卖信号
    if (rsi <= strongOversoldLevel) {
      return {
        type: 'strong_buy',
        strength: Math.min(95, 70 + (strongOversoldLevel - rsi) * 2),
        description: `RSI跌至${rsi.toFixed(1)}，进入强超卖区域`,
        recommendation: '可考虑分批买入，但需确认下跌趋势结束',
        riskLevel: 'medium'
      };
    }
    
    // 超卖信号
    if (rsi <= oversoldLevel) {
      const strength = trend === 'down' && !volumeConfirmed ? 60 : 75;
      return {
        type: 'buy',
        strength,
        description: `RSI跌至${rsi.toFixed(1)}，进入超卖区域`,
        recommendation: trend === 'down' ? '下跌趋势中谨慎买入' : '可考虑逢低买入',
        riskLevel: trend === 'down' ? 'high' : 'medium'
      };
    }
    
    // 中性区域
    return {
      type: 'neutral',
      strength: 50,
      description: `RSI为${rsi.toFixed(1)}，处于中性区域`,
      recommendation: '保持观望，等待明确信号',
      riskLevel: 'low'
    };
  };

  /**
   * 当前检测到的信号
   */
  const currentSignal = useMemo(() => {
    return detectRSISignal(rsiValue, trendDirection, volumeConfirmation);
  }, [rsiValue, trendDirection, volumeConfirmation, overboughtLevel, oversoldLevel, strongOverboughtLevel, strongOversoldLevel]);

  /**
   * 获取信号图标
   */
  const getSignalIcon = (signalType: SignalType) => {
    switch (signalType) {
      case 'strong_buy':
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'buy':
        return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'strong_sell':
        return <TrendingDown className="h-5 w-5 text-red-600" />;
      case 'sell':
        return <TrendingDown className="h-5 w-5 text-red-500" />;
      default:
        return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  /**
   * 获取信号颜色
   */
  const getSignalColor = (signalType: SignalType) => {
    switch (signalType) {
      case 'strong_buy':
        return 'bg-green-600';
      case 'buy':
        return 'bg-green-500';
      case 'strong_sell':
        return 'bg-red-600';
      case 'sell':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  /**
   * 获取风险等级颜色
   */
  const getRiskColor = (riskLevel: 'low' | 'medium' | 'high') => {
    switch (riskLevel) {
      case 'low':
        return 'default';
      case 'medium':
        return 'secondary';
      case 'high':
        return 'destructive';
    }
  };

  /**
   * 加载预设场景
   */
  const loadScenario = (scenario: MarketData) => {
    setRsiValue(scenario.rsi);
    setCurrentPrice(scenario.currentPrice);
    setTrendDirection(scenario.trend);
    setVolumeConfirmation(scenario.volume > 100);
  };

  /**
   * 重置为默认值
   */
  const resetToDefault = () => {
    setRsiValue(50);
    setOverboughtLevel(70);
    setOversoldLevel(30);
    setStrongOverboughtLevel(80);
    setStrongOversoldLevel(20);
    setCurrentPrice(25.50);
    setTrendDirection('up');
    setVolumeConfirmation(false);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          RSI信号检测器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          实时检测RSI超买超卖信号，提供买卖建议和风险评估
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 当前信号显示 */}
        <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {getSignalIcon(currentSignal.type)}
              <div>
                <h3 className="text-lg font-semibold">
                  {currentSignal.type === 'strong_buy' && '强烈买入信号'}
                  {currentSignal.type === 'buy' && '买入信号'}
                  {currentSignal.type === 'strong_sell' && '强烈卖出信号'}
                  {currentSignal.type === 'sell' && '卖出信号'}
                  {currentSignal.type === 'neutral' && '中性信号'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {currentSignal.description}
                </p>
              </div>
            </div>
            <Badge variant={getRiskColor(currentSignal.riskLevel)}>
              {currentSignal.riskLevel === 'low' && '低风险'}
              {currentSignal.riskLevel === 'medium' && '中等风险'}
              {currentSignal.riskLevel === 'high' && '高风险'}
            </Badge>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">信号强度：</span>
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${getSignalColor(currentSignal.type)}`}
                  style={{ width: `${currentSignal.strength}%` }}
                />
              </div>
              <span className="text-sm font-medium">{currentSignal.strength}%</span>
            </div>
            
            <div className="p-3 bg-white rounded border-l-4 border-blue-500">
              <p className="text-sm">
                <strong>操作建议：</strong>{currentSignal.recommendation}
              </p>
            </div>
          </div>
        </div>

        {/* 参数调整区域 */}
        <div className="space-y-4">
          <h4 className="font-semibold">参数设置</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label>当前RSI值: {rsiValue}</Label>
              <Slider
                value={[rsiValue]}
                onValueChange={(value) => setRsiValue(value[0])}
                max={100}
                min={0}
                step={1}
                className="w-full"
              />
            </div>
            
            <div className="space-y-3">
              <Label>当前价格</Label>
              <Input
                type="number"
                value={currentPrice}
                onChange={(e) => setCurrentPrice(parseFloat(e.target.value) || 0)}
                step="0.01"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>超买线: {overboughtLevel}</Label>
              <Slider
                value={[overboughtLevel]}
                onValueChange={(value) => setOverboughtLevel(value[0])}
                max={90}
                min={60}
                step={1}
              />
            </div>
            
            <div className="space-y-2">
              <Label>超卖线: {oversoldLevel}</Label>
              <Slider
                value={[oversoldLevel]}
                onValueChange={(value) => setOversoldLevel(value[0])}
                max={40}
                min={10}
                step={1}
              />
            </div>
            
            <div className="space-y-2">
              <Label>强超买线: {strongOverboughtLevel}</Label>
              <Slider
                value={[strongOverboughtLevel]}
                onValueChange={(value) => setStrongOverboughtLevel(value[0])}
                max={95}
                min={75}
                step={1}
              />
            </div>
            
            <div className="space-y-2">
              <Label>强超卖线: {strongOversoldLevel}</Label>
              <Slider
                value={[strongOversoldLevel]}
                onValueChange={(value) => setStrongOversoldLevel(value[0])}
                max={25}
                min={5}
                step={1}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>趋势方向</Label>
              <div className="flex gap-2">
                {(['up', 'down', 'sideways'] as const).map((trend) => (
                  <Button
                    key={trend}
                    variant={trendDirection === trend ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setTrendDirection(trend)}
                  >
                    {trend === 'up' && '上升'}
                    {trend === 'down' && '下降'}
                    {trend === 'sideways' && '横盘'}
                  </Button>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>成交量确认</Label>
              <Button
                variant={volumeConfirmation ? 'default' : 'outline'}
                size="sm"
                onClick={() => setVolumeConfirmation(!volumeConfirmation)}
                className="w-full"
              >
                {volumeConfirmation ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    成交量放大
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 mr-2" />
                    成交量萎缩
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        <Separator />

        {/* 预设场景 */}
        <div className="space-y-4">
          <h4 className="font-semibold">预设市场场景</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {marketScenarios.map((scenario, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-auto p-3 text-left"
                onClick={() => loadScenario(scenario)}
              >
                <div className="space-y-1">
                  <div className="font-medium">{scenario.symbol}</div>
                  <div className="text-sm text-muted-foreground">
                    RSI: {scenario.rsi} | 价格: ¥{scenario.currentPrice}
                  </div>
                  <div className="text-xs">
                    趋势: {scenario.trend === 'up' ? '上升' : scenario.trend === 'down' ? '下降' : '横盘'}
                  </div>
                </div>
              </Button>
            ))}
          </div>
          
          <Button onClick={resetToDefault} variant="outline" className="w-full">
            重置为默认值
          </Button>
        </div>

        {/* RSI区域说明 */}
        <div className="space-y-3 p-4 bg-muted rounded-lg">
          <h4 className="font-semibold">RSI区域解读</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-600 rounded"></div>
              <span>强超买区 (&gt;{strongOverboughtLevel}): 强烈卖出信号，高风险</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span>超买区 ({overboughtLevel}-{strongOverboughtLevel}): 卖出信号，注意回调</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-500 rounded"></div>
              <span>中性区 ({oversoldLevel}-{overboughtLevel}): 观望，等待信号</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span>超卖区 ({strongOversoldLevel}-{oversoldLevel}): 买入信号，关注反弹</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-600 rounded"></div>
              <span>强超卖区 (&lt;{strongOversoldLevel}): 强烈买入信号，分批建仓</span>
            </div>
          </div>
        </div>

        {/* 使用提示 */}
        <div className="space-y-2 p-4 bg-yellow-50 rounded-lg">
          <h4 className="font-semibold text-yellow-900 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            重要提示
          </h4>
          <ul className="text-sm text-yellow-800 space-y-1">
            <li>• RSI信号需要结合趋势方向和成交量确认</li>
            <li>• 强势股可能长期处于超买状态，弱势股可能长期超卖</li>
            <li>• 建议设置止损位，控制单次交易风险</li>
            <li>• 多个时间周期的RSI信号共振更可靠</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};