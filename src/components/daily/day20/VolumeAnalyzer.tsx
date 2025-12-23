/**
 * 量价关系分析器组件
 * 
 * 功能说明：
 * - 分析和展示量价关系的各种模式
 * - 提供交互式的量价关系学习工具
 * - 展示健康和异常的量价关系案例
 * - 帮助用户理解成交量与价格变化的关系
 * 
 * 设计理念：
 * - 通过可视化图表展示量价关系
 * - 提供实际案例分析
 * - 支持用户自定义参数进行模拟
 * - 教学性强，易于理解
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

/**
 * 量价数据点接口
 */
interface VolumeDataPoint {
  time: string;           // 时间点
  price: number;          // 价格
  volume: number;         // 成交量
  priceChange: number;    // 价格变化率
  volumeChange: number;   // 成交量变化率
  pattern: string;        // 量价模式
  signal: 'bullish' | 'bearish' | 'neutral'; // 信号类型
}

/**
 * 量价模式定义
 */
interface VolumePattern {
  name: string;           // 模式名称
  description: string;    // 模式描述
  signal: 'bullish' | 'bearish' | 'neutral'; // 信号类型
  reliability: number;    // 可靠性评分 (1-5)
  example: string;        // 示例说明
}

/**
 * 预定义的量价模式
 */
const volumePatterns: VolumePattern[] = [
  {
    name: '放量上涨',
    description: '价格上涨的同时成交量明显放大',
    signal: 'bullish',
    reliability: 4,
    example: '买盘积极，上涨有支撑，是较强的看涨信号'
  },
  {
    name: '缩量上涨',
    description: '价格上涨但成交量萎缩',
    signal: 'neutral',
    reliability: 2,
    example: '抛压不重但买盘不强，需观察后续量能变化'
  },
  {
    name: '放量下跌',
    description: '价格下跌的同时成交量明显放大',
    signal: 'bearish',
    reliability: 4,
    example: '抛压沉重，下跌有动能，是较强的看跌信号'
  },
  {
    name: '缩量下跌',
    description: '价格下跌但成交量萎缩',
    signal: 'neutral',
    reliability: 2,
    example: '抛压减轻，可能接近底部，跌势可能放缓'
  },
  {
    name: '放量滞涨',
    description: '成交量放大但价格涨幅有限',
    signal: 'bearish',
    reliability: 3,
    example: '上方抛压重，多空分歧大，警惕见顶风险'
  },
  {
    name: '无量急跌',
    description: '价格快速下跌但成交量很小',
    signal: 'bearish',
    reliability: 3,
    example: '恐慌性抛售，缺乏承接，极度弱势表现'
  }
];

/**
 * 生成量价关系模拟数据
 * 
 * @param pattern - 要模拟的量价模式
 * @returns 模拟数据数组
 */
const generateVolumeData = (pattern: string): VolumeDataPoint[] => {
  const data: VolumeDataPoint[] = [];
  const timePoints = ['09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00'];
  
  let basePrice = 10.0;
  let baseVolume = 1000;
  
  timePoints.forEach((time, index) => {
    let price = basePrice;
    let volume = baseVolume;
    let priceChange = 0;
    let volumeChange = 0;
    let signal: 'bullish' | 'bearish' | 'neutral' = 'neutral';
    
    switch (pattern) {
      case '放量上涨':
        priceChange = 0.5 + Math.random() * 1.5; // 0.5% - 2%上涨
        volumeChange = 20 + Math.random() * 30;   // 20% - 50%放量
        signal = 'bullish';
        break;
        
      case '缩量上涨':
        priceChange = 0.2 + Math.random() * 0.8; // 0.2% - 1%上涨
        volumeChange = -10 - Math.random() * 20;  // -10% - -30%缩量
        signal = 'neutral';
        break;
        
      case '放量下跌':
        priceChange = -0.5 - Math.random() * 1.5; // -0.5% - -2%下跌
        volumeChange = 20 + Math.random() * 30;    // 20% - 50%放量
        signal = 'bearish';
        break;
        
      case '缩量下跌':
        priceChange = -0.2 - Math.random() * 0.8; // -0.2% - -1%下跌
        volumeChange = -10 - Math.random() * 20;   // -10% - -30%缩量
        signal = 'neutral';
        break;
        
      case '放量滞涨':
        priceChange = 0.1 + Math.random() * 0.3;  // 0.1% - 0.4%微涨
        volumeChange = 30 + Math.random() * 40;    // 30% - 70%放量
        signal = 'bearish';
        break;
        
      case '无量急跌':
        priceChange = -1.5 - Math.random() * 1.5; // -1.5% - -3%急跌
        volumeChange = -20 - Math.random() * 30;   // -20% - -50%缩量
        signal = 'bearish';
        break;
        
      default:
        priceChange = (Math.random() - 0.5) * 2;
        volumeChange = (Math.random() - 0.5) * 40;
    }
    
    price = basePrice * (1 + priceChange / 100);
    volume = Math.max(100, baseVolume * (1 + volumeChange / 100));
    
    data.push({
      time,
      price: Number(price.toFixed(2)),
      volume: Math.floor(volume),
      priceChange: Number(priceChange.toFixed(2)),
      volumeChange: Number(volumeChange.toFixed(2)),
      pattern,
      signal
    });
    
    basePrice = price;
    baseVolume = volume;
  });
  
  return data;
};

/**
 * 量价关系分析器主组件
 */
export const VolumeAnalyzer: React.FC = () => {
  const [selectedPattern, setSelectedPattern] = useState<string>('放量上涨');
  const [volumeData, setVolumeData] = useState<VolumeDataPoint[]>([]);
  const [sensitivity, setSensitivity] = useState<number[]>([50]);
  const [showAnalysis, setShowAnalysis] = useState(true);

  /**
   * 初始化和更新数据
   */
  useEffect(() => {
    const data = generateVolumeData(selectedPattern);
    setVolumeData(data);
  }, [selectedPattern]);

  /**
   * 处理模式切换
   * 
   * @param pattern - 选择的量价模式
   */
  const handlePatternChange = (pattern: string) => {
    setSelectedPattern(pattern);
  };

  /**
   * 获取当前模式信息
   */
  const getCurrentPattern = (): VolumePattern => {
    return volumePatterns.find(p => p.name === selectedPattern) || volumePatterns[0];
  };

  /**
   * 自定义Tooltip组件
   */
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-semibold">{`时间: ${label}`}</p>
          <p className="text-blue-600">{`价格: ¥${data.price}`}</p>
          <p className="text-purple-600">{`成交量: ${data.volume}`}</p>
          <p className={`${data.priceChange >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {`价格变化: ${data.priceChange >= 0 ? '+' : ''}${data.priceChange}%`}
          </p>
          <p className={`${data.volumeChange >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {`量能变化: ${data.volumeChange >= 0 ? '+' : ''}${data.volumeChange}%`}
          </p>
        </div>
      );
    }
    return null;
  };

  /**
   * 获取信号颜色
   */
  const getSignalColor = (signal: string): string => {
    switch (signal) {
      case 'bullish': return 'text-red-600';
      case 'bearish': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  /**
   * 获取信号文本
   */
  const getSignalText = (signal: string): string => {
    switch (signal) {
      case 'bullish': return '看涨';
      case 'bearish': return '看跌';
      default: return '中性';
    }
  };

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>量价关系分析器</CardTitle>
          <p className="text-muted-foreground">
            学习和分析股票价格与成交量之间的关系模式
          </p>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="simulator" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="simulator">模式模拟</TabsTrigger>
              <TabsTrigger value="patterns">模式详解</TabsTrigger>
              <TabsTrigger value="analysis">实战分析</TabsTrigger>
            </TabsList>

            {/* 模式模拟 */}
            <TabsContent value="simulator" className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {volumePatterns.map((pattern) => (
                  <Button
                    key={pattern.name}
                    variant={selectedPattern === pattern.name ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePatternChange(pattern.name)}
                    className="text-xs"
                  >
                    {pattern.name}
                  </Button>
                ))}
              </div>

              {/* 当前模式信息 */}
              <Card className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{getCurrentPattern().name}</h4>
                    <div className="flex items-center gap-2">
                      <Badge variant={getCurrentPattern().signal === 'bullish' ? 'destructive' : 
                                   getCurrentPattern().signal === 'bearish' ? 'secondary' : 'outline'}>
                        {getSignalText(getCurrentPattern().signal)}
                      </Badge>
                      <div className="flex">
                        {Array.from({ length: 5 }, (_, i) => (
                          <span
                            key={i}
                            className={`text-xs ${i < getCurrentPattern().reliability ? 'text-yellow-500' : 'text-gray-300'}`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {getCurrentPattern().description}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">分析要点：</span>
                    {getCurrentPattern().example}
                  </p>
                </CardContent>
              </Card>

              {/* 量价图表 */}
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={volumeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="price" orientation="left" tick={{ fontSize: 12 }} />
                    <YAxis yAxisId="volume" orientation="right" tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar 
                      yAxisId="volume" 
                      dataKey="volume" 
                      fill="#8884d8" 
                      opacity={0.6}
                      name="成交量"
                    />
                    <Line 
                      yAxisId="price" 
                      type="monotone" 
                      dataKey="price" 
                      stroke="#2563eb" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      name="价格"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>

              {/* 操作控制 */}
              <div className="flex items-center gap-4">
                <Button 
                  onClick={() => {
                    const data = generateVolumeData(selectedPattern);
                    setVolumeData(data);
                  }}
                  variant="outline"
                >
                  重新生成
                </Button>
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-sm">敏感度:</span>
                  <Slider
                    value={sensitivity}
                    onValueChange={setSensitivity}
                    max={100}
                    min={10}
                    step={10}
                    className="flex-1 max-w-32"
                  />
                  <span className="text-sm text-muted-foreground">{sensitivity[0]}%</span>
                </div>
              </div>
            </TabsContent>

            {/* 模式详解 */}
            <TabsContent value="patterns" className="space-y-4">
              <div className="grid gap-4">
                {volumePatterns.map((pattern) => (
                  <Card key={pattern.name} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-lg">{pattern.name}</h4>
                          <p className="text-muted-foreground">{pattern.description}</p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge variant={pattern.signal === 'bullish' ? 'destructive' : 
                                       pattern.signal === 'bearish' ? 'secondary' : 'outline'}>
                            {getSignalText(pattern.signal)}
                          </Badge>
                          <div className="flex">
                            {Array.from({ length: 5 }, (_, i) => (
                              <span
                                key={i}
                                className={`text-sm ${i < pattern.reliability ? 'text-yellow-500' : 'text-gray-300'}`}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <p className="text-sm">
                          <span className="font-medium">实战要点：</span>
                          {pattern.example}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* 实战分析 */}
            <TabsContent value="analysis" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>量价分析实战技巧</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2 text-green-600">✓ 正确的分析方法</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• 结合价格趋势和成交量变化综合判断</li>
                        <li>• 关注量价背离现象，往往预示趋势转变</li>
                        <li>• 在关键支撑阻力位观察量价关系</li>
                        <li>• 连续多日的量价模式比单日更可靠</li>
                      </ul>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2 text-red-600">✗ 常见分析误区</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• 仅凭单一时点的量价关系做判断</li>
                        <li>• 忽视市场整体环境和个股基本面</li>
                        <li>• 过度依赖量价分析，忽视其他技术指标</li>
                        <li>• 在震荡市中过度解读量价信号</li>
                      </ul>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-semibold mb-2 text-blue-600">💡 实战应用建议</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• 放量突破关键阻力位时可考虑买入</li>
                        <li>• 放量下跌跌破支撑位时应及时止损</li>
                        <li>• 缩量上涨时保持谨慎，观察后续量能</li>
                        <li>• 放量滞涨时警惕见顶风险，考虑减仓</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};