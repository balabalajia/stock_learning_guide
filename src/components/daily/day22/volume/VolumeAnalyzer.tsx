/**
 * 量价关系分析器组件
 * 
 * 提供K线与成交量关系的学习和分析功能
 * 展示健康和异常的量价关系，帮助用户理解量价配合的重要性
 * 
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';

/**
 * 量价关系数据接口
 */
interface VolumeData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  prevClose: number;
}

/**
 * 量价关系类型
 */
interface VolumeRelationType {
  id: string;
  name: string;
  type: 'healthy' | 'warning' | 'abnormal';
  description: string;
  characteristics: string[];
  marketMeaning: string;
  tradingSignal: string;
  examples: VolumeData[];
}

/**
 * 量价关系数据
 */
const volumeRelations: VolumeRelationType[] = [
  {
    id: 'volume-up',
    name: '放量上涨',
    type: 'healthy',
    description: '价格上涨的同时成交量明显放大',
    characteristics: [
      '股价上涨',
      '成交量明显增加',
      '量价配合良好',
      '买盘积极'
    ],
    marketMeaning: '上涨有支撑，多方力量强劲，趋势可靠',
    tradingSignal: '积极看涨信号，可以考虑买入或持有',
    examples: [
      {
        date: '2024-01-15',
        open: 10.0,
        high: 10.8,
        low: 9.9,
        close: 10.7,
        volume: 150000,
        prevClose: 10.0
      },
      {
        date: '2024-01-16',
        open: 10.7,
        high: 11.2,
        low: 10.6,
        close: 11.0,
        volume: 180000,
        prevClose: 10.7
      }
    ]
  },
  {
    id: 'volume-down',
    name: '放量下跌',
    type: 'healthy',
    description: '价格下跌的同时成交量明显放大',
    characteristics: [
      '股价下跌',
      '成交量明显增加',
      '抛压较重',
      '卖盘积极'
    ],
    marketMeaning: '下跌有动能，空方力量强劲，趋势可靠',
    tradingSignal: '明确看跌信号，应该考虑卖出或观望',
    examples: [
      {
        date: '2024-01-15',
        open: 10.0,
        high: 10.1,
        low: 9.2,
        close: 9.3,
        volume: 200000,
        prevClose: 10.0
      },
      {
        date: '2024-01-16',
        open: 9.3,
        high: 9.5,
        low: 8.8,
        close: 8.9,
        volume: 220000,
        prevClose: 9.3
      }
    ]
  },
  {
    id: 'shrink-up',
    name: '缩量上涨',
    type: 'warning',
    description: '价格上涨但成交量萎缩',
    characteristics: [
      '股价上涨',
      '成交量减少',
      '抛压不重',
      '买盘不强'
    ],
    marketMeaning: '上涨缺乏动能，可能是惯性上涨或主力控盘',
    tradingSignal: '谨慎看涨，需要观察后续量能变化',
    examples: [
      {
        date: '2024-01-15',
        open: 10.0,
        high: 10.3,
        low: 9.95,
        close: 10.2,
        volume: 80000,
        prevClose: 10.0
      },
      {
        date: '2024-01-16',
        open: 10.2,
        high: 10.4,
        low: 10.1,
        close: 10.35,
        volume: 75000,
        prevClose: 10.2
      }
    ]
  },
  {
    id: 'shrink-down',
    name: '缩量下跌',
    type: 'warning',
    description: '价格下跌但成交量萎缩',
    characteristics: [
      '股价下跌',
      '成交量减少',
      '抛压减轻',
      '买盘不足'
    ],
    marketMeaning: '下跌动能不足，可能接近底部或技术性调整',
    tradingSignal: '观望信号，可能是筑底过程',
    examples: [
      {
        date: '2024-01-15',
        open: 10.0,
        high: 10.05,
        low: 9.7,
        close: 9.8,
        volume: 60000,
        prevClose: 10.0
      },
      {
        date: '2024-01-16',
        open: 9.8,
        high: 9.85,
        low: 9.6,
        close: 9.65,
        volume: 55000,
        prevClose: 9.8
      }
    ]
  },
  {
    id: 'volume-stagnant',
    name: '放量滞涨',
    type: 'abnormal',
    description: '成交量放大但价格涨幅有限',
    characteristics: [
      '成交量明显放大',
      '价格涨幅很小',
      '上方抛压重',
      '多空分歧大'
    ],
    marketMeaning: '上方阻力强劲，可能是阶段性顶部信号',
    tradingSignal: '警示信号，应该考虑减仓或止盈',
    examples: [
      {
        date: '2024-01-15',
        open: 10.0,
        high: 10.2,
        low: 9.95,
        close: 10.05,
        volume: 250000,
        prevClose: 10.0
      },
      {
        date: '2024-01-16',
        open: 10.05,
        high: 10.15,
        low: 9.9,
        close: 10.0,
        volume: 280000,
        prevClose: 10.05
      }
    ]
  },
  {
    id: 'no-volume-drop',
    name: '无量急跌',
    type: 'abnormal',
    description: '价格大幅下跌但成交量很小',
    characteristics: [
      '价格大幅下跌',
      '成交量很小',
      '缺乏承接',
      '恐慌性下跌'
    ],
    marketMeaning: '恐慌性下跌，缺乏理性交易，可能过度反应',
    tradingSignal: '极端信号，可能是短期底部机会',
    examples: [
      {
        date: '2024-01-15',
        open: 10.0,
        high: 10.0,
        low: 9.2,
        close: 9.3,
        volume: 40000,
        prevClose: 10.0
      },
      {
        date: '2024-01-16',
        open: 9.3,
        high: 9.4,
        low: 8.7,
        close: 8.8,
        volume: 35000,
        prevClose: 9.3
      }
    ]
  }
];

/**
 * K线和成交量SVG绘制组件
 */
interface VolumeChartProps {
  data: VolumeData[];
  width?: number;
  height?: number;
}

const VolumeChart: React.FC<VolumeChartProps> = ({ data, width = 400, height = 300 }) => {
  if (data.length === 0) return null;

  const padding = 40;
  const chartHeight = height - padding * 2;
  const chartWidth = width - padding * 2;
  const candleWidth = Math.min(chartWidth / data.length * 0.6, 30);
  const volumeHeight = chartHeight * 0.3;
  const priceHeight = chartHeight * 0.7;

  // 计算价格范围
  const allPrices = data.flatMap(d => [d.open, d.high, d.low, d.close]);
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const priceRange = maxPrice - minPrice;

  // 计算成交量范围
  const maxVolume = Math.max(...data.map(d => d.volume));

  return (
    <div className="flex flex-col items-center">
      <svg width={width} height={height} className="border rounded bg-white">
        {/* 价格K线图 */}
        {data.map((item, index) => {
          const x = padding + (index + 0.5) * (chartWidth / data.length);
          const isYang = item.close > item.open;
          
          // 价格坐标
          const openY = padding + (maxPrice - item.open) / priceRange * priceHeight;
          const closeY = padding + (maxPrice - item.close) / priceRange * priceHeight;
          const highY = padding + (maxPrice - item.high) / priceRange * priceHeight;
          const lowY = padding + (maxPrice - item.low) / priceRange * priceHeight;
          
          const bodyTop = Math.min(openY, closeY);
          const bodyBottom = Math.max(openY, closeY);
          const bodyHeight = Math.abs(closeY - openY);

          return (
            <g key={index}>
              {/* 影线 */}
              <line
                x1={x}
                y1={highY}
                x2={x}
                y2={lowY}
                stroke="#666"
                strokeWidth="1"
              />
              
              {/* 实体 */}
              <rect
                x={x - candleWidth / 2}
                y={bodyTop}
                width={candleWidth}
                height={Math.max(bodyHeight, 1)}
                fill={isYang ? '#ef4444' : '#22c55e'}
                stroke={isYang ? '#dc2626' : '#16a34a'}
                strokeWidth="1"
              />
            </g>
          );
        })}

        {/* 成交量柱状图 */}
        {data.map((item, index) => {
          const x = padding + (index + 0.5) * (chartWidth / data.length);
          const volumeBarHeight = (item.volume / maxVolume) * volumeHeight;
          const volumeY = height - padding - volumeBarHeight;
          const isYang = item.close > item.open;

          return (
            <rect
              key={`volume-${index}`}
              x={x - candleWidth / 2}
              y={volumeY}
              width={candleWidth}
              height={volumeBarHeight}
              fill={isYang ? '#ef444440' : '#22c55e40'}
              stroke={isYang ? '#ef4444' : '#22c55e'}
              strokeWidth="1"
            />
          );
        })}

        {/* 分隔线 */}
        <line
          x1={padding}
          y1={padding + priceHeight}
          x2={width - padding}
          y2={padding + priceHeight}
          stroke="#ddd"
          strokeWidth="1"
        />

        {/* 标签 */}
        <text x={10} y={padding + priceHeight / 2} fontSize="12" fill="#666">
          价格
        </text>
        <text x={10} y={height - padding / 2} fontSize="12" fill="#666">
          成交量
        </text>
      </svg>
    </div>
  );
};

/**
 * 量价关系分析器主组件
 */
export const VolumeAnalyzer: React.FC = () => {
  const [selectedRelation, setSelectedRelation] = useState<VolumeRelationType>(volumeRelations[0]);
  const [activeTab, setActiveTab] = useState('analysis');

  /**
   * 获取关系类型对应的颜色
   */
  const getRelationTypeColor = (type: string) => {
    switch (type) {
      case 'healthy':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'abnormal':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取关系类型的中文名称
   */
  const getRelationTypeName = (type: string) => {
    switch (type) {
      case 'healthy':
        return '健康';
      case 'warning':
        return '警示';
      case 'abnormal':
        return '异常';
      default:
        return '未知';
    }
  };

  /**
   * 计算涨跌幅
   */
  const calculateChange = (data: VolumeData) => {
    const change = ((data.close - data.prevClose) / data.prevClose) * 100;
    return change;
  };

  /**
   * 计算成交量变化
   */
  const calculateVolumeChange = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          量价关系分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          学习K线与成交量的配合关系，理解量价分析的重要性
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="analysis">量价分析</TabsTrigger>
            <TabsTrigger value="patterns">关系模式</TabsTrigger>
          </TabsList>
          
          <TabsContent value="analysis" className="space-y-4">
            {/* 关系类型选择器 */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {volumeRelations.map((relation) => (
                <Button
                  key={relation.id}
                  variant={selectedRelation.id === relation.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedRelation(relation)}
                  className="text-xs"
                >
                  {relation.name}
                </Button>
              ))}
            </div>
            
            {/* 量价关系详情 */}
            <div className="space-y-6">
              {/* 标题和类型 */}
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">{selectedRelation.name}</h3>
                <Badge className={getRelationTypeColor(selectedRelation.type)}>
                  {getRelationTypeName(selectedRelation.type)}
                </Badge>
              </div>
              
              {/* 图表展示 */}
              <div className="flex justify-center">
                <VolumeChart data={selectedRelation.examples} />
              </div>
              
              {/* 详细分析 */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">关系描述</h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedRelation.description}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">主要特征</h4>
                    <ul className="text-sm space-y-1">
                      {selectedRelation.characteristics.map((char, index) => (
                        <li key={index} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                          {char}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">市场含义</h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedRelation.marketMeaning}
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">交易信号</h4>
                    <p className="text-sm text-muted-foreground">
                      {selectedRelation.tradingSignal}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* 数据详情 */}
              <div className="bg-muted p-4 rounded-lg">
                <h4 className="font-medium mb-3">示例数据</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  {selectedRelation.examples.map((data, index) => {
                    const change = calculateChange(data);
                    const volumeChange = index > 0 ? 
                      calculateVolumeChange(data.volume, selectedRelation.examples[index - 1].volume) : 0;
                    
                    return (
                      <div key={index} className="bg-white p-3 rounded border">
                        <div className="text-sm font-medium mb-2">{data.date}</div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>开盘: {data.open.toFixed(2)}</div>
                          <div>收盘: {data.close.toFixed(2)}</div>
                          <div>最高: {data.high.toFixed(2)}</div>
                          <div>最低: {data.low.toFixed(2)}</div>
                          <div className={change >= 0 ? 'text-red-600' : 'text-green-600'}>
                            涨跌: {change.toFixed(2)}%
                          </div>
                          <div>成交量: {(data.volume / 1000).toFixed(0)}K</div>
                          {index > 0 && (
                            <div className="col-span-2">
                              量变: {volumeChange > 0 ? '+' : ''}{volumeChange.toFixed(1)}%
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="patterns" className="space-y-4">
            <h3 className="text-lg font-semibold">量价关系模式总结</h3>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {volumeRelations.map((relation) => (
                <Card key={relation.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{relation.name}</h4>
                        <Badge className={getRelationTypeColor(relation.type)} variant="outline">
                          {getRelationTypeName(relation.type)}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-muted-foreground">
                        {relation.description}
                      </p>
                      
                      <div className="text-xs text-muted-foreground">
                        <strong>信号：</strong>{relation.tradingSignal}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            
            <Alert>
              <AlertDescription>
                <strong>量价分析要点：</strong>
                <ul className="mt-2 space-y-1 text-sm">
                  <li>• 健康的量价关系：放量上涨、放量下跌</li>
                  <li>• 需要警惕的关系：缩量上涨、缩量下跌</li>
                  <li>• 异常的量价关系：放量滞涨、无量急跌</li>
                  <li>• 量价分析需要结合趋势和位置综合判断</li>
                </ul>
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};