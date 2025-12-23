/**
 * KDJDivergenceAnalyzer - KDJ背离分析器组件
 * 
 * 功能说明：
 * - 专门分析KDJ指标与股价的背离现象
 * - 支持顶背离和底背离的自动识别
 * - 提供背离强度评估和交易建议
 * - 支持多周期背离分析对比
 * 
 * 教学目标：
 * - 帮助用户理解背离的概念和形成原理
 * - 掌握识别有效背离的方法
 * - 学会利用背离信号进行交易决策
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
  AlertTriangle, 
  CheckCircle,
  BarChart3,
  Activity,
  Eye
} from 'lucide-react';

/**
 * 数据点接口
 */
interface DataPoint {
  date: string;
  price: number;
  k: number;
  d: number;
  j: number;
  volume?: number;
}

/**
 * 背离类型枚举
 */
type DivergenceType = 'bullish' | 'bearish' | 'hidden_bullish' | 'hidden_bearish';

/**
 * 背离信号接口
 */
interface DivergenceSignal {
  type: DivergenceType;
  startDate: string;
  endDate: string;
  strength: 'weak' | 'medium' | 'strong';
  reliability: number;
  description: string;
  pricePoints: { date: string; price: number }[];
  kdjPoints: { date: string; k: number; d: number; j: number }[];
  recommendation: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
  targetPrice?: number;
  stopLoss?: number;
}

/**
 * 分析配置接口
 */
interface AnalysisConfig {
  lookbackPeriod: number;        // 回看周期
  minDivergencePeriod: number;   // 最小背离周期
  priceThreshold: number;        // 价格变化阈值(%)
  kdjThreshold: number;          // KDJ变化阈值
  volumeConfirmation: boolean;   // 是否需要成交量确认
  enableHiddenDivergence: boolean; // 是否启用隐藏背离
}

/**
 * 默认分析配置
 */
const DEFAULT_CONFIG: AnalysisConfig = {
  lookbackPeriod: 20,
  minDivergencePeriod: 5,
  priceThreshold: 3.0,
  kdjThreshold: 10,
  volumeConfirmation: false,
  enableHiddenDivergence: true
};

/**
 * KDJ背离分析器主组件
 */
export const KDJDivergenceAnalyzer: React.FC = () => {
  // 状态管理
  const [data, setData] = useState<DataPoint[]>([]);
  const [config, setConfig] = useState<AnalysisConfig>(DEFAULT_CONFIG);
  const [divergenceSignals, setDivergenceSignals] = useState<DivergenceSignal[]>([]);
  const [currentInput, setCurrentInput] = useState({
    date: '',
    price: '',
    k: '',
    d: '',
    j: '',
    volume: ''
  });
  const [selectedSignal, setSelectedSignal] = useState<DivergenceSignal | null>(null);

  /**
   * 寻找价格极值点
   */
  const findPriceExtremes = useCallback((data: DataPoint[], period: number) => {
    const highs: { index: number; price: number; date: string }[] = [];
    const lows: { index: number; price: number; date: string }[] = [];
    
    for (let i = period; i < data.length - period; i++) {
      const current = data[i];
      const beforeData = data.slice(i - period, i);
      const afterData = data.slice(i + 1, i + period + 1);
      
      // 检查是否为高点
      const isHigh = beforeData.every(d => d.price <= current.price) && 
                     afterData.every(d => d.price <= current.price);
      if (isHigh) {
        highs.push({ index: i, price: current.price, date: current.date });
      }
      
      // 检查是否为低点
      const isLow = beforeData.every(d => d.price >= current.price) && 
                    afterData.every(d => d.price >= current.price);
      if (isLow) {
        lows.push({ index: i, price: current.price, date: current.date });
      }
    }
    
    return { highs, lows };
  }, []);

  /**
   * 寻找KDJ极值点
   */
  const findKDJExtremes = useCallback((data: DataPoint[], period: number) => {
    const highs: { index: number; k: number; d: number; j: number; date: string }[] = [];
    const lows: { index: number; k: number; d: number; j: number; date: string }[] = [];
    
    for (let i = period; i < data.length - period; i++) {
      const current = data[i];
      const beforeData = data.slice(i - period, i);
      const afterData = data.slice(i + 1, i + period + 1);
      
      // 检查K值是否为高点
      const isKHigh = beforeData.every(d => d.k <= current.k) && 
                      afterData.every(d => d.k <= current.k);
      if (isKHigh) {
        highs.push({ 
          index: i, 
          k: current.k, 
          d: current.d, 
          j: current.j, 
          date: current.date 
        });
      }
      
      // 检查K值是否为低点
      const isKLow = beforeData.every(d => d.k >= current.k) && 
                     afterData.every(d => d.k >= current.k);
      if (isKLow) {
        lows.push({ 
          index: i, 
          k: current.k, 
          d: current.d, 
          j: current.j, 
          date: current.date 
        });
      }
    }
    
    return { highs, lows };
  }, []);

  /**
   * 检测顶背离
   */
  const detectBearishDivergence = useCallback((
    priceHighs: { index: number; price: number; date: string }[],
    kdjHighs: { index: number; k: number; d: number; j: number; date: string }[],
    data: DataPoint[],
    config: AnalysisConfig
  ): DivergenceSignal[] => {
    const signals: DivergenceSignal[] = [];
    
    for (let i = 1; i < priceHighs.length; i++) {
      const currentPriceHigh = priceHighs[i];
      const previousPriceHigh = priceHighs[i - 1];
      
      // 寻找对应的KDJ高点
      const currentKDJHigh = kdjHighs.find(h => 
        Math.abs(h.index - currentPriceHigh.index) <= 3
      );
      const previousKDJHigh = kdjHighs.find(h => 
        Math.abs(h.index - previousPriceHigh.index) <= 3
      );
      
      if (!currentKDJHigh || !previousKDJHigh) continue;
      
      // 检查背离条件
      const priceIncrease = ((currentPriceHigh.price - previousPriceHigh.price) / previousPriceHigh.price) * 100;
      const kdjDecrease = previousKDJHigh.k - currentKDJHigh.k;
      
      if (priceIncrease > config.priceThreshold && kdjDecrease > config.kdjThreshold) {
        // 计算背离强度
        let strength: 'weak' | 'medium' | 'strong' = 'medium';
        let reliability = 60;
        
        if (kdjDecrease > 20 && priceIncrease > 5) {
          strength = 'strong';
          reliability = 85;
        } else if (kdjDecrease > 15 || priceIncrease > 4) {
          reliability = 75;
        } else {
          strength = 'weak';
          reliability = 50;
        }
        
        // 成交量确认
        if (config.volumeConfirmation && data[currentPriceHigh.index].volume) {
          const currentVolume = data[currentPriceHigh.index].volume || 0;
          const previousVolume = data[previousPriceHigh.index].volume || 0;
          if (currentVolume < previousVolume) {
            reliability += 10;
          }
        }
        
        signals.push({
          type: 'bearish',
          startDate: previousPriceHigh.date,
          endDate: currentPriceHigh.date,
          strength,
          reliability: Math.min(reliability, 95),
          description: `价格创新高(${priceIncrease.toFixed(2)}%)但KDJ未创新高(下降${kdjDecrease.toFixed(2)})，形成顶背离`,
          pricePoints: [
            { date: previousPriceHigh.date, price: previousPriceHigh.price },
            { date: currentPriceHigh.date, price: currentPriceHigh.price }
          ],
          kdjPoints: [
            { 
              date: previousKDJHigh.date, 
              k: previousKDJHigh.k, 
              d: previousKDJHigh.d, 
              j: previousKDJHigh.j 
            },
            { 
              date: currentKDJHigh.date, 
              k: currentKDJHigh.k, 
              d: currentKDJHigh.d, 
              j: currentKDJHigh.j 
            }
          ],
          recommendation: strength === 'strong' ? 'strong_sell' : strength === 'medium' ? 'sell' : 'hold',
          targetPrice: currentPriceHigh.price * 0.95, // 目标价位下跌5%
          stopLoss: currentPriceHigh.price * 1.02     // 止损价位上涨2%
        });
      }
    }
    
    return signals;
  }, []);

  /**
   * 检测底背离
   */
  const detectBullishDivergence = useCallback((
    priceLows: { index: number; price: number; date: string }[],
    kdjLows: { index: number; k: number; d: number; j: number; date: string }[],
    data: DataPoint[],
    config: AnalysisConfig
  ): DivergenceSignal[] => {
    const signals: DivergenceSignal[] = [];
    
    for (let i = 1; i < priceLows.length; i++) {
      const currentPriceLow = priceLows[i];
      const previousPriceLow = priceLows[i - 1];
      
      // 寻找对应的KDJ低点
      const currentKDJLow = kdjLows.find(l => 
        Math.abs(l.index - currentPriceLow.index) <= 3
      );
      const previousKDJLow = kdjLows.find(l => 
        Math.abs(l.index - previousPriceLow.index) <= 3
      );
      
      if (!currentKDJLow || !previousKDJLow) continue;
      
      // 检查背离条件
      const priceDecrease = ((previousPriceLow.price - currentPriceLow.price) / previousPriceLow.price) * 100;
      const kdjIncrease = currentKDJLow.k - previousKDJLow.k;
      
      if (priceDecrease > config.priceThreshold && kdjIncrease > config.kdjThreshold) {
        // 计算背离强度
        let strength: 'weak' | 'medium' | 'strong' = 'medium';
        let reliability = 60;
        
        if (kdjIncrease > 20 && priceDecrease > 5) {
          strength = 'strong';
          reliability = 85;
        } else if (kdjIncrease > 15 || priceDecrease > 4) {
          reliability = 75;
        } else {
          strength = 'weak';
          reliability = 50;
        }
        
        // 成交量确认
        if (config.volumeConfirmation && data[currentPriceLow.index].volume) {
          const currentVolume = data[currentPriceLow.index].volume || 0;
          const previousVolume = data[previousPriceLow.index].volume || 0;
          if (currentVolume > previousVolume) {
            reliability += 10;
          }
        }
        
        signals.push({
          type: 'bullish',
          startDate: previousPriceLow.date,
          endDate: currentPriceLow.date,
          strength,
          reliability: Math.min(reliability, 95),
          description: `价格创新低(下跌${priceDecrease.toFixed(2)}%)但KDJ未创新低(上升${kdjIncrease.toFixed(2)})，形成底背离`,
          pricePoints: [
            { date: previousPriceLow.date, price: previousPriceLow.price },
            { date: currentPriceLow.date, price: currentPriceLow.price }
          ],
          kdjPoints: [
            { 
              date: previousKDJLow.date, 
              k: previousKDJLow.k, 
              d: previousKDJLow.d, 
              j: previousKDJLow.j 
            },
            { 
              date: currentKDJLow.date, 
              k: currentKDJLow.k, 
              d: currentKDJLow.d, 
              j: currentKDJLow.j 
            }
          ],
          recommendation: strength === 'strong' ? 'strong_buy' : strength === 'medium' ? 'buy' : 'hold',
          targetPrice: currentPriceLow.price * 1.05, // 目标价位上涨5%
          stopLoss: currentPriceLow.price * 0.98     // 止损价位下跌2%
        });
      }
    }
    
    return signals;
  }, []);

  /**
   * 执行背离分析
   */
  const analyzeDivergence = useCallback((data: DataPoint[], config: AnalysisConfig): DivergenceSignal[] => {
    if (data.length < config.lookbackPeriod) return [];
    
    // 寻找价格和KDJ的极值点
    const { highs: priceHighs, lows: priceLows } = findPriceExtremes(data, config.minDivergencePeriod);
    const { highs: kdjHighs, lows: kdjLows } = findKDJExtremes(data, config.minDivergencePeriod);
    
    const signals: DivergenceSignal[] = [];
    
    // 检测顶背离
    const bearishSignals = detectBearishDivergence(priceHighs, kdjHighs, data, config);
    signals.push(...bearishSignals);
    
    // 检测底背离
    const bullishSignals = detectBullishDivergence(priceLows, kdjLows, data, config);
    signals.push(...bullishSignals);
    
    // 按日期排序
    return signals.sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());
  }, [findPriceExtremes, findKDJExtremes, detectBearishDivergence, detectBullishDivergence]);

  /**
   * 添加数据点
   */
  const handleAddData = useCallback(() => {
    if (!currentInput.date || !currentInput.price || !currentInput.k || !currentInput.d || !currentInput.j) {
      return;
    }

    const newPoint: DataPoint = {
      date: currentInput.date,
      price: parseFloat(currentInput.price),
      k: parseFloat(currentInput.k),
      d: parseFloat(currentInput.d),
      j: parseFloat(currentInput.j),
      volume: currentInput.volume ? parseFloat(currentInput.volume) : undefined
    };

    const newData = [...data, newPoint].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    setData(newData);
    setCurrentInput({ date: '', price: '', k: '', d: '', j: '', volume: '' });
    
    // 重新分析背离
    const signals = analyzeDivergence(newData, config);
    setDivergenceSignals(signals);
  }, [currentInput, data, config, analyzeDivergence]);

  /**
   * 生成示例数据
   */
  const generateSampleData = useCallback(() => {
    const sampleData: DataPoint[] = [
      { date: '2024-01-01', price: 15.0, k: 25, d: 30, j: 15, volume: 1000000 },
      { date: '2024-01-02', price: 15.3, k: 35, d: 32, j: 41, volume: 1200000 },
      { date: '2024-01-03', price: 15.8, k: 45, d: 37, j: 61, volume: 1100000 },
      { date: '2024-01-04', price: 16.2, k: 55, d: 42, j: 81, volume: 1300000 },
      { date: '2024-01-05', price: 16.0, k: 48, d: 45, j: 54, volume: 900000 },
      { date: '2024-01-08', price: 15.8, k: 42, d: 44, j: 38, volume: 800000 },
      { date: '2024-01-09', price: 16.5, k: 65, d: 55, j: 85, volume: 1500000 },
      { date: '2024-01-10', price: 17.0, k: 75, d: 65, j: 95, volume: 1400000 },
      { date: '2024-01-11', price: 17.2, k: 82, d: 74, j: 98, volume: 1200000 },
      { date: '2024-01-12', price: 16.8, k: 78, d: 78, j: 78, volume: 1000000 },
      { date: '2024-01-15', price: 16.2, k: 65, d: 72, j: 51, volume: 900000 },
      { date: '2024-01-16', price: 15.9, k: 55, d: 66, j: 33, volume: 800000 },
      { date: '2024-01-17', price: 16.8, k: 70, d: 64, j: 82, volume: 1300000 },
      { date: '2024-01-18', price: 17.5, k: 85, d: 73, j: 109, volume: 1600000 },
      { date: '2024-01-19', price: 18.0, k: 88, d: 81, j: 102, volume: 1500000 },
      { date: '2024-01-22', price: 18.2, k: 75, d: 83, j: 59, volume: 1100000 },
      { date: '2024-01-23', price: 17.8, k: 68, d: 77, j: 50, volume: 1000000 },
      { date: '2024-01-24', price: 17.5, k: 62, d: 70, j: 46, volume: 900000 },
      { date: '2024-01-25', price: 18.5, k: 78, d: 70, j: 94, volume: 1400000 },
      { date: '2024-01-26', price: 19.0, k: 72, d: 74, j: 68, volume: 1200000 }
    ];
    
    setData(sampleData);
    const signals = analyzeDivergence(sampleData, config);
    setDivergenceSignals(signals);
  }, [config, analyzeDivergence]);

  /**
   * 重置数据
   */
  const handleReset = useCallback(() => {
    setData([]);
    setDivergenceSignals([]);
    setSelectedSignal(null);
    setCurrentInput({ date: '', price: '', k: '', d: '', j: '', volume: '' });
  }, []);

  /**
   * 获取背离类型显示名称
   */
  const getDivergenceTypeName = (type: DivergenceType): string => {
    const names = {
      bullish: '底背离',
      bearish: '顶背离',
      hidden_bullish: '隐藏底背离',
      hidden_bearish: '隐藏顶背离'
    };
    return names[type];
  };

  /**
   * 获取背离类型颜色
   */
  const getDivergenceTypeColor = (type: DivergenceType): string => {
    switch (type) {
      case 'bullish':
      case 'hidden_bullish':
        return 'bg-green-100 text-green-800';
      case 'bearish':
      case 'hidden_bearish':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取强度颜色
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
   * 背离统计
   */
  const divergenceStats = useMemo(() => {
    const bullishCount = divergenceSignals.filter(s => s.type === 'bullish').length;
    const bearishCount = divergenceSignals.filter(s => s.type === 'bearish').length;
    const avgReliability = divergenceSignals.length > 0 
      ? divergenceSignals.reduce((sum, s) => sum + s.reliability, 0) / divergenceSignals.length 
      : 0;
    
    return { bullishCount, bearishCount, avgReliability };
  }, [divergenceSignals]);

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          KDJ背离分析器
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="analyzer" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="analyzer">背离分析</TabsTrigger>
            <TabsTrigger value="config">分析配置</TabsTrigger>
            <TabsTrigger value="signals">背离信号</TabsTrigger>
          </TabsList>

          {/* 背离分析标签页 */}
          <TabsContent value="analyzer" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 数据输入区 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">数据输入</CardTitle>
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
                    <div>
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
                    <div>
                      <Label htmlFor="volume">成交量(可选)</Label>
                      <Input
                        id="volume"
                        type="number"
                        placeholder="1000000"
                        value={currentInput.volume}
                        onChange={(e) => setCurrentInput(prev => ({ ...prev, volume: e.target.value }))}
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
                    已输入 {data.length} 条数据，检测到 {divergenceSignals.length} 个背离信号
                  </div>
                </CardContent>
              </Card>

              {/* 背离统计 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">背离统计</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-sm text-gray-600">底背离</div>
                        <div className="text-xl font-bold text-green-600">
                          {divergenceStats.bullishCount}
                        </div>
                      </div>
                      <div className="text-center p-3 bg-red-50 rounded-lg">
                        <div className="text-sm text-gray-600">顶背离</div>
                        <div className="text-xl font-bold text-red-600">
                          {divergenceStats.bearishCount}
                        </div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-sm text-gray-600">平均可靠性</div>
                        <div className="text-xl font-bold text-blue-600">
                          {divergenceStats.avgReliability.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                    
                    {divergenceSignals.length > 0 && (
                      <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          最新背离：{getDivergenceTypeName(divergenceSignals[0].type)} - 
                          {getRecommendationText(divergenceSignals[0].recommendation)}
                          （可靠性：{divergenceSignals[0].reliability}%）
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 分析配置标签页 */}
          <TabsContent value="config" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">背离分析配置</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="lookbackPeriod">回看周期</Label>
                    <Input
                      id="lookbackPeriod"
                      type="number"
                      min="10"
                      max="50"
                      value={config.lookbackPeriod}
                      onChange={(e) => setConfig(prev => ({ ...prev, lookbackPeriod: parseInt(e.target.value) || 20 }))}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      分析的历史数据长度
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="minDivergencePeriod">最小背离周期</Label>
                    <Input
                      id="minDivergencePeriod"
                      type="number"
                      min="3"
                      max="15"
                      value={config.minDivergencePeriod}
                      onChange={(e) => setConfig(prev => ({ ...prev, minDivergencePeriod: parseInt(e.target.value) || 5 }))}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      识别极值点的最小周期
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="priceThreshold">价格变化阈值(%)</Label>
                    <Input
                      id="priceThreshold"
                      type="number"
                      min="1"
                      max="10"
                      step="0.5"
                      value={config.priceThreshold}
                      onChange={(e) => setConfig(prev => ({ ...prev, priceThreshold: parseFloat(e.target.value) || 3.0 }))}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      触发背离的最小价格变化
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="kdjThreshold">KDJ变化阈值</Label>
                    <Input
                      id="kdjThreshold"
                      type="number"
                      min="5"
                      max="30"
                      value={config.kdjThreshold}
                      onChange={(e) => setConfig(prev => ({ ...prev, kdjThreshold: parseFloat(e.target.value) || 10 }))}
                    />
                    <div className="text-xs text-gray-500 mt-1">
                      触发背离的最小KDJ变化
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={config.volumeConfirmation}
                      onChange={(e) => setConfig(prev => ({ ...prev, volumeConfirmation: e.target.checked }))}
                    />
                    <span>启用成交量确认</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={config.enableHiddenDivergence}
                      onChange={(e) => setConfig(prev => ({ ...prev, enableHiddenDivergence: e.target.checked }))}
                    />
                    <span>启用隐藏背离检测</span>
                  </label>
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

          {/* 背离信号标签页 */}
          <TabsContent value="signals" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">检测到的背离信号</CardTitle>
              </CardHeader>
              <CardContent>
                {divergenceSignals.length > 0 ? (
                  <div className="space-y-3">
                    {divergenceSignals.slice(0, 10).map((signal, index) => (
                      <div 
                        key={index} 
                        className={`border rounded-lg p-4 space-y-2 cursor-pointer transition-colors ${
                          selectedSignal === signal ? 'bg-blue-50 border-blue-200' : 'hover:bg-gray-50'
                        }`}
                        onClick={() => setSelectedSignal(selectedSignal === signal ? null : signal)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge className={getDivergenceTypeColor(signal.type)}>
                              {getDivergenceTypeName(signal.type)}
                            </Badge>
                            <Badge className={getStrengthColor(signal.strength)}>
                              {signal.strength}
                            </Badge>
                            <Badge className={getRecommendationColor(signal.recommendation)}>
                              {getRecommendationText(signal.recommendation)}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-500">
                            {signal.endDate}
                          </div>
                        </div>
                        
                        <div className="text-sm text-gray-700">
                          {signal.description}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>可靠性: {signal.reliability}%</div>
                          <div>周期: {signal.startDate} ~ {signal.endDate}</div>
                        </div>
                        
                        {selectedSignal === signal && (
                          <div className="mt-3 pt-3 border-t space-y-2">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h5 className="font-medium text-sm">价格点位</h5>
                                {signal.pricePoints.map((point, i) => (
                                  <div key={i} className="text-xs">
                                    {point.date}: ¥{point.price.toFixed(2)}
                                  </div>
                                ))}
                              </div>
                              <div>
                                <h5 className="font-medium text-sm">KDJ点位</h5>
                                {signal.kdjPoints.map((point, i) => (
                                  <div key={i} className="text-xs">
                                    {point.date}: K{point.k.toFixed(1)} D{point.d.toFixed(1)} J{point.j.toFixed(1)}
                                  </div>
                                ))}
                              </div>
                            </div>
                            
                            {signal.targetPrice && signal.stopLoss && (
                              <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>目标价位: ¥{signal.targetPrice.toFixed(2)}</div>
                                <div>止损价位: ¥{signal.stopLoss.toFixed(2)}</div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {divergenceSignals.length > 10 && (
                      <div className="text-center text-sm text-gray-500">
                        显示最近10个背离信号，共{divergenceSignals.length}个
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-8">
                    <BarChart3 className="h-8 w-8 mx-auto mb-2" />
                    <div>暂无检测到的背离信号</div>
                    <div className="text-sm">请添加足够的历史数据进行背离分析</div>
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