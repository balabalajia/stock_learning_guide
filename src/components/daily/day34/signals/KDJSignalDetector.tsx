/**
 * KDJSignalDetector - KDJ信号检测器组件
 * 
 * 功能说明：
 * - 自动识别KDJ指标的各种买卖信号
 * - 支持金叉、死叉、超买超卖信号检测
 * - 提供信号强度评估和可靠性分析
 * - 支持多周期信号对比分析
 * 
 * 教学目标：
 * - 帮助用户识别KDJ的各种交易信号
 * - 理解不同信号的含义和应用场景
 * - 掌握信号过滤和确认的方法
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  AlertTriangle, 
  CheckCircle,
  XCircle,
  Activity
} from 'lucide-react';

/**
 * KDJ数据点接口
 */
interface KDJPoint {
  date: string;
  k: number;
  d: number;
  j: number;
  price: number;
}

/**
 * 信号类型枚举
 */
type SignalType = 
  | 'golden_cross'      // 金叉
  | 'death_cross'       // 死叉
  | 'oversold_buy'      // 超卖买入
  | 'overbought_sell'   // 超买卖出
  | 'j_line_buy'        // J线买入
  | 'j_line_sell'       // J线卖出
  | 'divergence_bull'   // 底背离
  | 'divergence_bear';  // 顶背离

/**
 * 检测到的信号接口
 */
interface DetectedSignal {
  type: SignalType;
  date: string;
  strength: 'weak' | 'medium' | 'strong';
  reliability: number; // 0-100
  description: string;
  kValue: number;
  dValue: number;
  jValue: number;
  price: number;
  recommendation: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
}

/**
 * 信号配置接口
 */
interface SignalConfig {
  enableGoldenCross: boolean;
  enableDeathCross: boolean;
  enableOversoldBuy: boolean;
  enableOverboughtSell: boolean;
  enableJLineSignals: boolean;
  enableDivergence: boolean;
  oversoldThreshold: number;
  overboughtThreshold: number;
  jLineOversoldThreshold: number;
  jLineOverboughtThreshold: number;
}

/**
 * 默认信号配置
 */
const DEFAULT_CONFIG: SignalConfig = {
  enableGoldenCross: true,
  enableDeathCross: true,
  enableOversoldBuy: true,
  enableOverboughtSell: true,
  enableJLineSignals: true,
  enableDivergence: true,
  oversoldThreshold: 20,
  overboughtThreshold: 80,
  jLineOversoldThreshold: 0,
  jLineOverboughtThreshold: 100
};

/**
 * KDJ信号检测器主组件
 */
export const KDJSignalDetector: React.FC = () => {
  // 状态管理
  const [kdjData, setKdjData] = useState<KDJPoint[]>([]);
  const [config, setConfig] = useState<SignalConfig>(DEFAULT_CONFIG);
  const [detectedSignals, setDetectedSignals] = useState<DetectedSignal[]>([]);
  const [currentInput, setCurrentInput] = useState({
    date: '',
    k: '',
    d: '',
    j: '',
    price: ''
  });

  /**
   * 检测金叉信号
   */
  const detectGoldenCross = useCallback((data: KDJPoint[], index: number): DetectedSignal | null => {
    if (index < 1) return null;
    
    const current = data[index];
    const previous = data[index - 1];
    
    // K线从下方向上穿越D线
    if (previous.k <= previous.d && current.k > current.d) {
      let strength: 'weak' | 'medium' | 'strong' = 'medium';
      let reliability = 60;
      
      // 在超卖区的金叉更可靠
      if (current.k < config.oversoldThreshold && current.d < config.oversoldThreshold) {
        strength = 'strong';
        reliability = 85;
      } else if (current.k < 50 && current.d < 50) {
        reliability = 75;
      } else {
        strength = 'weak';
        reliability = 45;
      }
      
      return {
        type: 'golden_cross',
        date: current.date,
        strength,
        reliability,
        description: `K线(${current.k.toFixed(2)})向上穿越D线(${current.d.toFixed(2)})，形成金叉`,
        kValue: current.k,
        dValue: current.d,
        jValue: current.j,
        price: current.price,
        recommendation: strength === 'strong' ? 'strong_buy' : strength === 'medium' ? 'buy' : 'hold'
      };
    }
    
    return null;
  }, [config.oversoldThreshold]);

  /**
   * 检测死叉信号
   */
  const detectDeathCross = useCallback((data: KDJPoint[], index: number): DetectedSignal | null => {
    if (index < 1) return null;
    
    const current = data[index];
    const previous = data[index - 1];
    
    // K线从上方向下穿越D线
    if (previous.k >= previous.d && current.k < current.d) {
      let strength: 'weak' | 'medium' | 'strong' = 'medium';
      let reliability = 60;
      
      // 在超买区的死叉更可靠
      if (current.k > config.overboughtThreshold && current.d > config.overboughtThreshold) {
        strength = 'strong';
        reliability = 85;
      } else if (current.k > 50 && current.d > 50) {
        reliability = 75;
      } else {
        strength = 'weak';
        reliability = 45;
      }
      
      return {
        type: 'death_cross',
        date: current.date,
        strength,
        reliability,
        description: `K线(${current.k.toFixed(2)})向下穿越D线(${current.d.toFixed(2)})，形成死叉`,
        kValue: current.k,
        dValue: current.d,
        jValue: current.j,
        price: current.price,
        recommendation: strength === 'strong' ? 'strong_sell' : strength === 'medium' ? 'sell' : 'hold'
      };
    }
    
    return null;
  }, [config.overboughtThreshold]);

  /**
   * 检测超卖买入信号
   */
  const detectOversoldBuy = useCallback((data: KDJPoint[], index: number): DetectedSignal | null => {
    if (index < 2) return null;
    
    const current = data[index];
    const previous = data[index - 1];
    
    // K、D值都在超卖区且开始向上拐头
    if (current.k < config.oversoldThreshold && 
        current.d < config.oversoldThreshold && 
        current.k > previous.k && 
        current.d > previous.d) {
      
      const reliability = Math.max(60, 100 - current.k * 2); // K值越低，可靠性越高
      
      return {
        type: 'oversold_buy',
        date: current.date,
        strength: 'strong',
        reliability,
        description: `K、D值均在超卖区(${config.oversoldThreshold}以下)且开始向上拐头`,
        kValue: current.k,
        dValue: current.d,
        jValue: current.j,
        price: current.price,
        recommendation: 'buy'
      };
    }
    
    return null;
  }, [config.oversoldThreshold]);

  /**
   * 检测超买卖出信号
   */
  const detectOverboughtSell = useCallback((data: KDJPoint[], index: number): DetectedSignal | null => {
    if (index < 2) return null;
    
    const current = data[index];
    const previous = data[index - 1];
    
    // K、D值都在超买区且开始向下拐头
    if (current.k > config.overboughtThreshold && 
        current.d > config.overboughtThreshold && 
        current.k < previous.k && 
        current.d < previous.d) {
      
      const reliability = Math.max(60, (current.k - 50) * 2); // K值越高，可靠性越高
      
      return {
        type: 'overbought_sell',
        date: current.date,
        strength: 'strong',
        reliability,
        description: `K、D值均在超买区(${config.overboughtThreshold}以上)且开始向下拐头`,
        kValue: current.k,
        dValue: current.d,
        jValue: current.j,
        price: current.price,
        recommendation: 'sell'
      };
    }
    
    return null;
  }, [config.overboughtThreshold]);

  /**
   * 检测J线信号
   */
  const detectJLineSignals = useCallback((data: KDJPoint[], index: number): DetectedSignal | null => {
    if (index < 1) return null;
    
    const current = data[index];
    const previous = data[index - 1];
    
    // J线从负值区域回升
    if (previous.j <= config.jLineOversoldThreshold && current.j > config.jLineOversoldThreshold) {
      return {
        type: 'j_line_buy',
        date: current.date,
        strength: 'medium',
        reliability: 70,
        description: `J线从${config.jLineOversoldThreshold}以下回升至${current.j.toFixed(2)}`,
        kValue: current.k,
        dValue: current.d,
        jValue: current.j,
        price: current.price,
        recommendation: 'buy'
      };
    }
    
    // J线从高位回落
    if (previous.j >= config.jLineOverboughtThreshold && current.j < config.jLineOverboughtThreshold) {
      return {
        type: 'j_line_sell',
        date: current.date,
        strength: 'medium',
        reliability: 70,
        description: `J线从${config.jLineOverboughtThreshold}以上回落至${current.j.toFixed(2)}`,
        kValue: current.k,
        dValue: current.d,
        jValue: current.j,
        price: current.price,
        recommendation: 'sell'
      };
    }
    
    return null;
  }, [config.jLineOversoldThreshold, config.jLineOverboughtThreshold]);

  /**
   * 检测背离信号
   */
  const detectDivergence = useCallback((data: KDJPoint[], index: number): DetectedSignal | null => {
    if (index < 10) return null; // 需要足够的数据来判断背离
    
    const current = data[index];
    const recentData = data.slice(index - 9, index + 1);
    
    // 寻找价格和KDJ的高点/低点
    const priceHigh = Math.max(...recentData.map(d => d.price));
    const priceLow = Math.min(...recentData.map(d => d.price));
    const kHigh = Math.max(...recentData.map(d => d.k));
    const kLow = Math.min(...recentData.map(d => d.k));
    
    // 顶背离：价格创新高但KDJ未创新高
    if (current.price === priceHigh && current.k < kHigh && current.k > 70) {
      return {
        type: 'divergence_bear',
        date: current.date,
        strength: 'strong',
        reliability: 80,
        description: '价格创新高但KDJ未创新高，形成顶背离',
        kValue: current.k,
        dValue: current.d,
        jValue: current.j,
        price: current.price,
        recommendation: 'sell'
      };
    }
    
    // 底背离：价格创新低但KDJ未创新低
    if (current.price === priceLow && current.k > kLow && current.k < 30) {
      return {
        type: 'divergence_bull',
        date: current.date,
        strength: 'strong',
        reliability: 80,
        description: '价格创新低但KDJ未创新低，形成底背离',
        kValue: current.k,
        dValue: current.d,
        jValue: current.j,
        price: current.price,
        recommendation: 'buy'
      };
    }
    
    return null;
  }, []);

  /**
   * 执行信号检测
   */
  const detectSignals = useCallback((data: KDJPoint[]): DetectedSignal[] => {
    const signals: DetectedSignal[] = [];
    
    for (let i = 0; i < data.length; i++) {
      // 检测各种信号
      if (config.enableGoldenCross) {
        const signal = detectGoldenCross(data, i);
        if (signal) signals.push(signal);
      }
      
      if (config.enableDeathCross) {
        const signal = detectDeathCross(data, i);
        if (signal) signals.push(signal);
      }
      
      if (config.enableOversoldBuy) {
        const signal = detectOversoldBuy(data, i);
        if (signal) signals.push(signal);
      }
      
      if (config.enableOverboughtSell) {
        const signal = detectOverboughtSell(data, i);
        if (signal) signals.push(signal);
      }
      
      if (config.enableJLineSignals) {
        const signal = detectJLineSignals(data, i);
        if (signal) signals.push(signal);
      }
      
      if (config.enableDivergence) {
        const signal = detectDivergence(data, i);
        if (signal) signals.push(signal);
      }
    }
    
    return signals.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [
    config,
    detectGoldenCross,
    detectDeathCross,
    detectOversoldBuy,
    detectOverboughtSell,
    detectJLineSignals,
    detectDivergence
  ]);

  /**
   * 添加KDJ数据
   */
  const handleAddData = useCallback(() => {
    if (!currentInput.date || !currentInput.k || !currentInput.d || !currentInput.j || !currentInput.price) {
      return;
    }

    const newPoint: KDJPoint = {
      date: currentInput.date,
      k: parseFloat(currentInput.k),
      d: parseFloat(currentInput.d),
      j: parseFloat(currentInput.j),
      price: parseFloat(currentInput.price)
    };

    const newData = [...kdjData, newPoint].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    setKdjData(newData);
    setCurrentInput({ date: '', k: '', d: '', j: '', price: '' });
    
    // 重新检测信号
    const signals = detectSignals(newData);
    setDetectedSignals(signals);
  }, [currentInput, kdjData, detectSignals]);

  /**
   * 生成示例数据
   */
  const generateSampleData = useCallback(() => {
    const sampleData: KDJPoint[] = [
      { date: '2024-01-01', k: 25, d: 30, j: 15, price: 15.0 },
      { date: '2024-01-02', k: 35, d: 32, j: 41, price: 15.3 },
      { date: '2024-01-03', k: 45, d: 37, j: 61, price: 15.6 },
      { date: '2024-01-04', k: 55, d: 42, j: 81, price: 15.4 },
      { date: '2024-01-05', k: 48, d: 45, j: 54, price: 15.2 },
      { date: '2024-01-08', k: 52, d: 48, j: 60, price: 15.8 },
      { date: '2024-01-09', k: 65, d: 55, j: 85, price: 16.0 },
      { date: '2024-01-10', k: 75, d: 65, j: 95, price: 16.3 },
      { date: '2024-01-11', k: 82, d: 74, j: 98, price: 16.2 },
      { date: '2024-01-12', k: 78, d: 78, j: 78, price: 16.1 },
      { date: '2024-01-15', k: 72, d: 76, j: 64, price: 16.4 },
      { date: '2024-01-16', k: 68, d: 73, j: 58, price: 16.8 }
    ];
    
    setKdjData(sampleData);
    const signals = detectSignals(sampleData);
    setDetectedSignals(signals);
  }, [detectSignals]);

  /**
   * 重置数据
   */
  const handleReset = useCallback(() => {
    setKdjData([]);
    setDetectedSignals([]);
    setCurrentInput({ date: '', k: '', d: '', j: '', price: '' });
  }, []);

  /**
   * 获取信号类型显示名称
   */
  const getSignalTypeName = (type: SignalType): string => {
    const names = {
      golden_cross: '金叉',
      death_cross: '死叉',
      oversold_buy: '超卖买入',
      overbought_sell: '超买卖出',
      j_line_buy: 'J线买入',
      j_line_sell: 'J线卖出',
      divergence_bull: '底背离',
      divergence_bear: '顶背离'
    };
    return names[type];
  };

  /**
   * 获取信号强度颜色
   */
  const getStrengthColor = (strength: string): string => {
    switch (strength) {
      case 'strong': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'weak': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取推荐操作颜色
   */
  const getRecommendationColor = (recommendation: string): string => {
    switch (recommendation) {
      case 'strong_buy': return 'bg-green-100 text-green-800';
      case 'buy': return 'bg-green-50 text-green-700';
      case 'hold': return 'bg-gray-100 text-gray-800';
      case 'sell': return 'bg-red-50 text-red-700';
      case 'strong_sell': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取推荐操作文本
   */
  const getRecommendationText = (recommendation: string): string => {
    const texts = {
      strong_buy: '强烈买入',
      buy: '买入',
      hold: '观望',
      sell: '卖出',
      strong_sell: '强烈卖出'
    };
    return texts[recommendation as keyof typeof texts] || '观望';
  };

  /**
   * 信号统计
   */
  const signalStats = useMemo(() => {
    const buySignals = detectedSignals.filter(s => 
      s.recommendation === 'buy' || s.recommendation === 'strong_buy'
    ).length;
    const sellSignals = detectedSignals.filter(s => 
      s.recommendation === 'sell' || s.recommendation === 'strong_sell'
    ).length;
    const avgReliability = detectedSignals.length > 0 
      ? detectedSignals.reduce((sum, s) => sum + s.reliability, 0) / detectedSignals.length 
      : 0;
    
    return { buySignals, sellSignals, avgReliability };
  }, [detectedSignals]);

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          KDJ信号检测器
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="detector" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="detector">信号检测</TabsTrigger>
            <TabsTrigger value="config">检测配置</TabsTrigger>
            <TabsTrigger value="analysis">信号分析</TabsTrigger>
          </TabsList>

          {/* 信号检测标签页 */}
          <TabsContent value="detector" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 数据输入区 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">KDJ数据输入</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <Label htmlFor="date">日期</Label>
                      <Input
                        id="date"
                        type="date"
                        value={currentInput.date}
                        onChange={(e) => setCurrentInput(prev => ({ ...prev, date: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="price">股价</Label>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        placeholder="16.50"
                        value={currentInput.price}
                        onChange={(e) => setCurrentInput(prev => ({ ...prev, price: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="k">K值</Label>
                      <Input
                        id="k"
                        type="number"
                        step="0.01"
                        placeholder="65.50"
                        value={currentInput.k}
                        onChange={(e) => setCurrentInput(prev => ({ ...prev, k: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="d">D值</Label>
                      <Input
                        id="d"
                        type="number"
                        step="0.01"
                        placeholder="58.20"
                        value={currentInput.d}
                        onChange={(e) => setCurrentInput(prev => ({ ...prev, d: e.target.value }))}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="j">J值</Label>
                      <Input
                        id="j"
                        type="number"
                        step="0.01"
                        placeholder="80.10"
                        value={currentInput.j}
                        onChange={(e) => setCurrentInput(prev => ({ ...prev, j: e.target.value }))}
                      />
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button onClick={handleAddData} className="flex-1">
                      添加数据
                    </Button>
                    <Button onClick={generateSampleData} variant="outline">
                      示例数据
                    </Button>
                    <Button onClick={handleReset} variant="outline">
                      重置
                    </Button>
                  </div>
                  
                  <div className="text-sm text-gray-600">
                    已输入 {kdjData.length} 条数据，检测到 {detectedSignals.length} 个信号
                  </div>
                </CardContent>
              </Card>

              {/* 信号统计 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">信号统计</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-sm text-gray-600">买入信号</div>
                        <div className="text-xl font-bold text-green-600">
                          {signalStats.buySignals}
                        </div>
                      </div>
                      <div className="text-center p-3 bg-red-50 rounded-lg">
                        <div className="text-sm text-gray-600">卖出信号</div>
                        <div className="text-xl font-bold text-red-600">
                          {signalStats.sellSignals}
                        </div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm text-gray-600">平均可靠性</div>
                        <div className="text-xl font-bold text-blue-600">
                          {signalStats.avgReliability.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                    
                    {detectedSignals.length > 0 && (
                      <Alert>
                        <Activity className="h-4 w-4" />
                        <AlertDescription>
                          最新信号：{getSignalTypeName(detectedSignals[0].type)} - 
                          {getRecommendationText(detectedSignals[0].recommendation)}
                          （可靠性：{detectedSignals[0].reliability}%）
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 检测配置标签页 */}
          <TabsContent value="config" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">信号检测配置</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h4 className="font-medium">启用的信号类型</h4>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={config.enableGoldenCross}
                          onChange={(e) => setConfig(prev => ({ ...prev, enableGoldenCross: e.target.checked }))}
                        />
                        <span>金叉信号</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={config.enableDeathCross}
                          onChange={(e) => setConfig(prev => ({ ...prev, enableDeathCross: e.target.checked }))}
                        />
                        <span>死叉信号</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={config.enableOversoldBuy}
                          onChange={(e) => setConfig(prev => ({ ...prev, enableOversoldBuy: e.target.checked }))}
                        />
                        <span>超卖买入信号</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={config.enableOverboughtSell}
                          onChange={(e) => setConfig(prev => ({ ...prev, enableOverboughtSell: e.target.checked }))}
                        />
                        <span>超买卖出信号</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={config.enableJLineSignals}
                          onChange={(e) => setConfig(prev => ({ ...prev, enableJLineSignals: e.target.checked }))}
                        />
                        <span>J线信号</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={config.enableDivergence}
                          onChange={(e) => setConfig(prev => ({ ...prev, enableDivergence: e.target.checked }))}
                        />
                        <span>背离信号</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-medium">阈值设置</h4>
                    <div className="space-y-2">
                      <div>
                        <Label htmlFor="oversoldThreshold">超卖阈值</Label>
                        <Input
                          id="oversoldThreshold"
                          type="number"
                          min="0"
                          max="50"
                          value={config.oversoldThreshold}
                          onChange={(e) => setConfig(prev => ({ ...prev, oversoldThreshold: parseInt(e.target.value) || 20 }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="overboughtThreshold">超买阈值</Label>
                        <Input
                          id="overboughtThreshold"
                          type="number"
                          min="50"
                          max="100"
                          value={config.overboughtThreshold}
                          onChange={(e) => setConfig(prev => ({ ...prev, overboughtThreshold: parseInt(e.target.value) || 80 }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="jLineOversoldThreshold">J线超卖阈值</Label>
                        <Input
                          id="jLineOversoldThreshold"
                          type="number"
                          min="-50"
                          max="50"
                          value={config.jLineOversoldThreshold}
                          onChange={(e) => setConfig(prev => ({ ...prev, jLineOversoldThreshold: parseInt(e.target.value) || 0 }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="jLineOverboughtThreshold">J线超买阈值</Label>
                        <Input
                          id="jLineOverboughtThreshold"
                          type="number"
                          min="50"
                          max="150"
                          value={config.jLineOverboughtThreshold}
                          onChange={(e) => setConfig(prev => ({ ...prev, jLineOverboughtThreshold: parseInt(e.target.value) || 100 }))}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                <Button 
                  onClick={() => setConfig(DEFAULT_CONFIG)}
                  variant="outline"
                  className="w-full"
                >
                  恢复默认配置
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 信号分析标签页 */}
          <TabsContent value="analysis" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">检测到的信号</CardTitle>
              </CardHeader>
              <CardContent>
                {detectedSignals.length > 0 ? (
                  <div className="space-y-3">
                    {detectedSignals.slice(0, 10).map((signal, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge className={getStrengthColor(signal.strength)}>
                              {getSignalTypeName(signal.type)}
                            </Badge>
                            <Badge className={getRecommendationColor(signal.recommendation)}>
                              {getRecommendationText(signal.recommendation)}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-500">
                            {signal.date}
                          </div>
                        </div>
                        
                        <div className="text-sm text-gray-700">
                          {signal.description}
                        </div>
                        
                        <div className="grid grid-cols-5 gap-2 text-xs">
                          <div>K: {signal.kValue.toFixed(2)}</div>
                          <div>D: {signal.dValue.toFixed(2)}</div>
                          <div>J: {signal.jValue.toFixed(2)}</div>
                          <div>价格: {signal.price.toFixed(2)}</div>
                          <div>可靠性: {signal.reliability}%</div>
                        </div>
                      </div>
                    ))}
                    
                    {detectedSignals.length > 10 && (
                      <div className="text-center text-sm text-gray-500">
                        显示最近10个信号，共{detectedSignals.length}个
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <Target className="h-8 w-8 mx-auto mb-2" />
                    <div>暂无检测到的信号</div>
                    <div className="text-sm">请添加KDJ数据进行信号检测</div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};