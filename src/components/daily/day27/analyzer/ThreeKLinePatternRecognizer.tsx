/**
 * 三根K线形态识别器组件
 * 
 * 功能说明：
 * - 提供三根K线组合形态的可视化识别工具
 * - 支持多种经典三根K线形态的展示和分析
 * - 包含交互式形态识别功能
 * 
 * 主要特性：
 * 1. 形态展示：启明星、黄昏星、三白兵、三黑鸦等
 * 2. 交互识别：用户可以选择不同形态进行学习
 * 3. 实时分析：提供形态的市场含义和操作建议
 * 4. 响应式设计：适配不同屏幕尺寸
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Eye, 
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';

/**
 * 三根K线形态数据类型定义
 */
interface ThreeKLinePattern {
  id: string;
  name: string;
  type: 'bullish' | 'bearish' | 'reversal' | 'continuation';
  description: string;
  characteristics: string[];
  marketImplication: string;
  operationSuggestion: string;
  riskLevel: 'low' | 'medium' | 'high';
  reliability: number; // 可靠性百分比
  klineData: {
    day1: { open: number; high: number; low: number; close: number; color: string };
    day2: { open: number; high: number; low: number; close: number; color: string };
    day3: { open: number; high: number; low: number; close: number; color: string };
  };
}

/**
 * 预定义的三根K线形态数据
 * 包含经典的三根K线组合形态
 */
const threeKLinePatterns: ThreeKLinePattern[] = [
  {
    id: 'morning-star',
    name: '早晨之星',
    type: 'bullish',
    description: '由三根K线组成的看涨反转形态，通常出现在下跌趋势的底部',
    characteristics: [
      '第一根：长阴线，延续下跌趋势',
      '第二根：小实体K线（十字星或小阳/阴线），表示犹豫',
      '第三根：长阳线，确认反转信号'
    ],
    marketImplication: '市场情绪从悲观转向乐观，买方力量开始占据主导',
    operationSuggestion: '可考虑在第三根阳线确认后建立多头仓位，设置止损在形态最低点下方',
    riskLevel: 'medium',
    reliability: 75,
    klineData: {
      day1: { open: 100, high: 102, low: 85, close: 87, color: '#16a34a' }, // 下跌：绿色
      day2: { open: 86, high: 90, low: 84, close: 88, color: '#dc2626' }, // 上涨：红色
      day3: { open: 89, high: 105, low: 88, close: 103, color: '#dc2626' } // 上涨：红色
    }
  },
  {
    id: 'evening-star',
    name: '黄昏之星',
    type: 'bearish',
    description: '由三根K线组成的看跌反转形态，通常出现在上涨趋势的顶部',
    characteristics: [
      '第一根：长阳线，延续上涨趋势',
      '第二根：小实体K线，表示上涨动能减弱',
      '第三根：长阴线，确认反转信号'
    ],
    marketImplication: '市场情绪从乐观转向悲观，卖方力量开始占据主导',
    operationSuggestion: '可考虑在第三根阴线确认后建立空头仓位，设置止损在形态最高点上方',
    riskLevel: 'medium',
    reliability: 73,
    klineData: {
      day1: { open: 87, high: 103, low: 86, close: 101, color: '#dc2626' }, // 上涨：红色
      day2: { open: 102, high: 105, low: 99, close: 100, color: '#16a34a' }, // 下跌：绿色
      day3: { open: 99, high: 101, low: 85, close: 88, color: '#16a34a' } // 下跌：绿色
    }
  },
  {
    id: 'red-three-soldiers',
    name: '红三兵',
    type: 'bullish',
    description: '三根连续上涨的阳线，每根都创新高，显示强烈的看涨信号',
    characteristics: [
      '三根连续的阳线',
      '每根K线都创新高',
      '实体较长，上影线较短',
      '成交量逐步放大'
    ],
    marketImplication: '买方力量持续强劲，市场呈现明显的上涨趋势',
    operationSuggestion: '强烈的买入信号，可在回调时建立多头仓位',
    riskLevel: 'low',
    reliability: 82,
    klineData: {
      day1: { open: 85, high: 92, low: 84, close: 90, color: '#dc2626' }, // 上涨：红色
      day2: { open: 91, high: 98, low: 90, close: 96, color: '#dc2626' }, // 上涨：红色
      day3: { open: 97, high: 105, low: 96, close: 103, color: '#dc2626' } // 上涨：红色
    }
  },
  {
    id: 'three-black-crows',
    name: '三只乌鸦',
    type: 'bearish',
    description: '三根连续下跌的阴线，每根都创新低，显示强烈的看跌信号',
    characteristics: [
      '三根连续的阴线',
      '每根K线都创新低',
      '实体较长，下影线较短',
      '成交量可能放大'
    ],
    marketImplication: '卖方力量持续强劲，市场呈现明显的下跌趋势',
    operationSuggestion: '强烈的卖出信号，应考虑减仓或建立空头仓位',
    riskLevel: 'low',
    reliability: 80,
    klineData: {
      day1: { open: 103, high: 105, low: 95, close: 97, color: '#16a34a' }, // 下跌：绿色
      day2: { open: 96, high: 98, low: 88, close: 90, color: '#16a34a' }, // 下跌：绿色
      day3: { open: 89, high: 91, low: 82, close: 85, color: '#16a34a' } // 下跌：绿色
    }
  },
  {
    id: 'rising-three-methods',
    name: '上升三法',
    type: 'continuation',
    description: '上涨趋势中的整理形态，由一根长阳线和三根小阴线组成',
    characteristics: [
      '第一根：长阳线',
      '中间三根：小阴线，在第一根阳线范围内整理',
      '最后一根：长阳线，突破前期高点'
    ],
    marketImplication: '上涨趋势中的短暂整理，整理后继续上涨',
    operationSuggestion: '趋势延续信号，可在整理期间逢低买入',
    riskLevel: 'medium',
    reliability: 68,
    klineData: {
      day1: { open: 85, high: 100, low: 84, close: 98, color: '#dc2626' }, // 上涨：红色
      day2: { open: 97, high: 99, low: 92, close: 94, color: '#16a34a' }, // 下跌：绿色
      day3: { open: 95, high: 97, low: 90, close: 93, color: '#16a34a' } // 下跌：绿色
    }
  }
];

/**
 * 统一坐标轴的三根K线图表组件
 * 在同一张图上绘制三根K线，使用统一的价格坐标轴
 */
const UnifiedThreeKLineChart: React.FC<{ 
  klineData: {
    day1: { open: number; high: number; low: number; close: number; color: string };
    day2: { open: number; high: number; low: number; close: number; color: string };
    day3: { open: number; high: number; low: number; close: number; color: string };
  };
  patternName: string;
}> = ({ klineData, patternName }) => {
  const { day1, day2, day3 } = klineData;
  
  // 计算三根K线的价格范围
  const allPrices = [
    day1.open, day1.high, day1.low, day1.close,
    day2.open, day2.high, day2.low, day2.close,
    day3.open, day3.high, day3.low, day3.close
  ];
  const maxPrice = Math.max(...allPrices);
  const minPrice = Math.min(...allPrices);
  const priceRange = maxPrice - minPrice;
  
  // 添加一些边距，让图表更美观
  const margin = priceRange * 0.1;
  const chartMaxPrice = maxPrice + margin;
  const chartMinPrice = minPrice - margin;
  const chartPriceRange = chartMaxPrice - chartMinPrice;
  
  // 图表容器尺寸
  const containerHeight = 220;
  const containerWidth = 400;
  const padding = 30;
  const availableHeight = containerHeight - 2 * padding;
  const klineWidth = 45;
  
  // 渲染单根K线的函数
  const renderSingleKLine = (kline: { open: number; high: number; low: number; close: number; color: string }, xPosition: number, label: string, dayLabel: string) => {
    const isRising = kline.close > kline.open; // 上涨：收盘价>开盘价
    const bodyTop = Math.max(kline.open, kline.close);
    const bodyBottom = Math.min(kline.open, kline.close);
    const bodyHeight = Math.abs(kline.close - kline.open);
    
    // 计算在统一坐标系中的位置
    const highY = padding + ((chartMaxPrice - kline.high) / chartPriceRange) * availableHeight;
    const lowY = padding + ((chartMaxPrice - kline.low) / chartPriceRange) * availableHeight;
    const bodyTopY = padding + ((chartMaxPrice - bodyTop) / chartPriceRange) * availableHeight;
    const bodyBottomY = padding + ((chartMaxPrice - bodyBottom) / chartPriceRange) * availableHeight;
    
    const bodyHeightPx = Math.max(bodyBottomY - bodyTopY, 2);
    
    return (
      <g key={label}>
        {/* 影线 */}
        <line
          x1={xPosition}
          y1={highY}
          x2={xPosition}
          y2={lowY}
          stroke="#374151"
          strokeWidth="2"
        />
        
        {/* 实体 */}
        <rect
          x={xPosition - klineWidth / 2}
          y={bodyTopY}
          width={klineWidth}
          height={bodyHeightPx}
          fill={isRising ? '#dc2626' : '#16a34a'} // 红色上涨，绿色下跌
          stroke={isRising ? '#991b1b' : '#15803d'}
          strokeWidth="2"
          rx="2"
        />
        
        {/* 日期标签 */}
        <text
          x={xPosition}
          y={containerHeight - 8}
          textAnchor="middle"
          fontSize="12"
          fill="#374151"
          fontWeight="600"
        >
          {dayLabel}
        </text>
        
        {/* 价格信息 */}
        <text
          x={xPosition}
          y={containerHeight + 15}
          textAnchor="middle"
          fontSize="10"
          fill="#6b7280"
        >
          {kline.close}
        </text>
      </g>
    );
  };
  
  // 生成价格刻度线
  const generatePriceLines = () => {
    const lines = [];
    const stepCount = 6;
    const step = chartPriceRange / stepCount;
    
    for (let i = 0; i <= stepCount; i++) {
      const price = chartMinPrice + (step * i);
      const y = padding + ((chartMaxPrice - price) / chartPriceRange) * availableHeight;
      
      lines.push(
        <g key={i}>
          {/* 网格线 */}
          <line
            x1={50}
            y1={y}
            x2={containerWidth - 30}
            y2={y}
            stroke="#e5e7eb"
            strokeWidth="1"
            strokeDasharray="2,2"
          />
          {/* 价格标签 */}
          <text
            x={45}
            y={y + 4}
            textAnchor="end"
            fontSize="11"
            fill="#6b7280"
            fontWeight="500"
          >
            {price.toFixed(1)}
          </text>
        </g>
      );
    }
    return lines;
  };
  
  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="text-lg font-medium text-gray-800">{patternName} 形态图</div>
      
      {/* K线图表 */}
      <div className="bg-white rounded-lg border-2 border-gray-200 shadow-lg p-4">
        <svg width={containerWidth} height={containerHeight + 25} className="overflow-visible">
          {/* 背景 */}
          <rect
            x={50}
            y={padding}
            width={containerWidth - 80}
            height={availableHeight}
            fill="#fafafa"
            stroke="#e5e7eb"
            strokeWidth="1"
            rx="4"
          />
          
          {/* 价格网格线 */}
          {generatePriceLines()}
          
          {/* 三根K线 */}
          {renderSingleKLine(day1, 110, 'day1', '第一天')}
          {renderSingleKLine(day2, 200, 'day2', '第二天')}
          {renderSingleKLine(day3, 290, 'day3', '第三天')}
          
          {/* 连接箭头 */}
          <defs>
            <marker
              id="arrowhead-pattern"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon
                points="0 0, 10 3.5, 0 7"
                fill="#6b7280"
              />
            </marker>
          </defs>
          <line
            x1={135}
            y1={containerHeight / 2}
            x2={175}
            y2={containerHeight / 2}
            stroke="#6b7280"
            strokeWidth="2"
            markerEnd="url(#arrowhead-pattern)"
          />
          <line
            x1={225}
            y1={containerHeight / 2}
            x2={265}
            y2={containerHeight / 2}
            stroke="#6b7280"
            strokeWidth="2"
            markerEnd="url(#arrowhead-pattern)"
          />
        </svg>
      </div>
      
      {/* 详细价格信息 */}
      <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
        <div className="bg-white rounded-lg border p-3 shadow-sm">
          <div className="text-sm font-medium text-center mb-2 text-blue-600">第一天</div>
          <div className="text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">开:</span>
              <span className={`font-medium ${day1.close > day1.open ? 'text-red-600' : 'text-green-600'}`}>
                {day1.open}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">高:</span>
              <span className="font-medium text-blue-600">{day1.high}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">低:</span>
              <span className="font-medium text-blue-600">{day1.low}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">收:</span>
              <span className={`font-medium ${day1.close > day1.open ? 'text-red-600' : 'text-green-600'}`}>
                {day1.close}
              </span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border p-3 shadow-sm">
          <div className="text-sm font-medium text-center mb-2 text-purple-600">第二天</div>
          <div className="text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">开:</span>
              <span className={`font-medium ${day2.close > day2.open ? 'text-red-600' : 'text-green-600'}`}>
                {day2.open}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">高:</span>
              <span className="font-medium text-blue-600">{day2.high}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">低:</span>
              <span className="font-medium text-blue-600">{day2.low}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">收:</span>
              <span className={`font-medium ${day2.close > day2.open ? 'text-red-600' : 'text-green-600'}`}>
                {day2.close}
              </span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border p-3 shadow-sm">
          <div className="text-sm font-medium text-center mb-2 text-green-600">第三天</div>
          <div className="text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">开:</span>
              <span className={`font-medium ${day3.close > day3.open ? 'text-red-600' : 'text-green-600'}`}>
                {day3.open}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">高:</span>
              <span className="font-medium text-blue-600">{day3.high}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">低:</span>
              <span className="font-medium text-blue-600">{day3.low}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">收:</span>
              <span className={`font-medium ${day3.close > day3.open ? 'text-red-600' : 'text-green-600'}`}>
                {day3.close}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 形态详情卡片组件
 * 显示选中形态的详细信息
 */
const PatternDetailCard: React.FC<{ pattern: ThreeKLinePattern }> = ({ pattern }) => {
  const getTypeIcon = () => {
    switch (pattern.type) {
      case 'bullish':
        return <TrendingUp className="h-5 w-5 text-green-600" />;
      case 'bearish':
        return <TrendingDown className="h-5 w-5 text-red-600" />;
      case 'reversal':
        return <BarChart3 className="h-5 w-5 text-blue-600" />;
      case 'continuation':
        return <BarChart3 className="h-5 w-5 text-purple-600" />;
      default:
        return <BarChart3 className="h-5 w-5 text-gray-600" />;
    }
  };

  const getTypeColor = () => {
    switch (pattern.type) {
      case 'bullish':
        return 'bg-green-100 text-green-800';
      case 'bearish':
        return 'bg-red-100 text-red-800';
      case 'reversal':
        return 'bg-blue-100 text-blue-800';
      case 'continuation':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskColor = () => {
    switch (pattern.riskLevel) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };



  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            {getTypeIcon()}
            <span>{pattern.name}</span>
          </CardTitle>
          <div className="flex space-x-2">
            <Badge className={getTypeColor()}>
              {pattern.type === 'bullish' ? '看涨' : 
               pattern.type === 'bearish' ? '看跌' : 
               pattern.type === 'reversal' ? '反转' : '延续'}
            </Badge>
            <Badge className={getRiskColor()}>
              风险: {pattern.riskLevel === 'low' ? '低' : 
                    pattern.riskLevel === 'medium' ? '中' : '高'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 形态描述 */}
        <div>
          <h4 className="font-semibold mb-2 flex items-center">
            <Info className="h-4 w-4 mr-2 text-blue-600" />
            形态描述
          </h4>
          <p className="text-gray-700">{pattern.description}</p>
        </div>

        {/* K线图表展示 */}
        <div>
          <UnifiedThreeKLineChart 
            klineData={pattern.klineData}
            patternName={pattern.name}
          />
        </div>

        {/* 形态特征 */}
        <div>
          <h4 className="font-semibold mb-2 flex items-center">
            <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
            形态特征
          </h4>
          <ul className="space-y-1">
            {pattern.characteristics.map((char, index) => (
              <li key={index} className="flex items-start space-x-2">
                <span className="text-green-600 mt-1">•</span>
                <span className="text-gray-700">{char}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 市场含义 */}
        <Alert>
          <Eye className="h-4 w-4" />
          <AlertDescription>
            <strong>市场含义：</strong>{pattern.marketImplication}
          </AlertDescription>
        </Alert>

        {/* 操作建议 */}
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>操作建议：</strong>{pattern.operationSuggestion}
          </AlertDescription>
        </Alert>


      </CardContent>
    </Card>
  );
};

/**
 * 三根K线形态识别器主组件
 */
const ThreeKLinePatternRecognizer: React.FC = () => {
  // 当前选中的形态
  const [selectedPattern, setSelectedPattern] = useState<ThreeKLinePattern>(threeKLinePatterns[0]);
  
  // 按类型分组的形态
  const patternsByType = useMemo(() => {
    return threeKLinePatterns.reduce((acc, pattern) => {
      if (!acc[pattern.type]) {
        acc[pattern.type] = [];
      }
      acc[pattern.type].push(pattern);
      return acc;
    }, {} as Record<string, ThreeKLinePattern[]>);
  }, []);

  /**
   * 处理形态选择
   */
  const handlePatternSelect = useCallback((pattern: ThreeKLinePattern) => {
    setSelectedPattern(pattern);
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      {/* 标题和说明 */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-gray-900">三根K线形态识别器</h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          学习和识别经典的三根K线组合形态，掌握市场反转和延续信号的判断方法
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：形态列表 */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>形态列表</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="all">全部</TabsTrigger>
                  <TabsTrigger value="reversal">反转</TabsTrigger>
                </TabsList>
                
                <TabsContent value="all" className="space-y-2 mt-4">
                  {threeKLinePatterns.map((pattern) => (
                    <Button
                      key={pattern.id}
                      variant={selectedPattern.id === pattern.id ? "default" : "outline"}
                      className="w-full justify-start h-auto p-3"
                      onClick={() => handlePatternSelect(pattern)}
                    >
                      <div className="text-left">
                        <div className="font-medium">{pattern.name}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {pattern.type === 'bullish' ? '看涨' : 
                           pattern.type === 'bearish' ? '看跌' : 
                           pattern.type === 'reversal' ? '反转' : '延续'}
                        </div>
                      </div>
                    </Button>
                  ))}
                </TabsContent>
                
                <TabsContent value="reversal" className="space-y-2 mt-4">
                  {threeKLinePatterns
                    .filter(p => p.type === 'bullish' || p.type === 'bearish')
                    .map((pattern) => (
                    <Button
                      key={pattern.id}
                      variant={selectedPattern.id === pattern.id ? "default" : "outline"}
                      className="w-full justify-start h-auto p-3"
                      onClick={() => handlePatternSelect(pattern)}
                    >
                      <div className="text-left">
                        <div className="font-medium">{pattern.name}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {pattern.type === 'bullish' ? '看涨反转' : '看跌反转'}
                        </div>
                      </div>
                    </Button>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* 右侧：形态详情 */}
        <div className="lg:col-span-2">
          <PatternDetailCard pattern={selectedPattern} />
        </div>
      </div>

      {/* 底部提示 */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>使用提示：</strong>
          点击左侧形态列表中的任意形态，右侧将显示该形态的详细信息、K线图表和操作建议。
          建议结合实际市场环境和其他技术指标综合判断。
        </AlertDescription>
      </Alert>
    </div>
  );
};

export default ThreeKLinePatternRecognizer;