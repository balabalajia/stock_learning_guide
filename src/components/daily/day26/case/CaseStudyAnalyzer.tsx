/**
 * 实战案例分析器组件
 * 提供真实的两根K线组合形态案例分析
 * 包含详细的技术分析、后续走势和成功要素解析
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  TrendingDown, 
  BarChart3, 
  Target,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  Calendar,
  DollarSign,
  Activity,
  Eye,
  BookOpen,
  Star,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

/**
 * K线数据接口
 */
interface KLineData {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/**
 * 案例分析接口
 */
interface CaseStudy {
  id: string;
  title: string;
  stockCode: string;
  stockName: string;
  patternType: string;
  patternCategory: 'bullish' | 'bearish' | 'neutral';
  analysisDate: string;
  marketContext: string;
  beforeTrend: string;
  klineData: {
    first: KLineData;
    second: KLineData;
  };
  technicalAnalysis: {
    patternDescription: string;
    keyFeatures: string[];
    volumeAnalysis: string;
    positionAnalysis: string;
    strengthLevel: 'weak' | 'moderate' | 'strong';
  };
  subsequentTrend: {
    description: string;
    priceChange: number;
    timeFrame: string;
    maxGain: number;
    maxLoss: number;
    successRate: number;
  };
  successFactors: string[];
  riskFactors: string[];
  tradingStrategy: {
    entryPoint: string;
    stopLoss: string;
    takeProfit: string;
    positionSize: string;
  };
  lessons: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

/**
 * 实战案例分析器主组件
 */
export const CaseStudyAnalyzer: React.FC = () => {
  // 状态管理
  const [cases] = useState<CaseStudy[]>(generateCaseStudies());
  const [currentCaseIndex, setCurrentCaseIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAnalysis, setShowAnalysis] = useState(false);

  const currentCase = cases[currentCaseIndex];

  /**
   * 生成案例研究数据
   */
  function generateCaseStudies(): CaseStudy[] {
    return [
      {
        id: 'case1',
        title: '曙光初现成功案例',
        stockCode: '000001',
        stockName: '平安银行',
        patternType: '曙光初现',
        patternCategory: 'bullish',
        analysisDate: '20xx-xx-xx',
        marketContext: '大盘经过连续下跌后，在重要支撑位附近出现企稳信号',
        beforeTrend: '连续5个交易日下跌，累计跌幅8.5%',
        klineData: {
          first: {
            date: '',
            open: 12.50,
            high: 12.65,
            low: 11.80,
            close: 11.95,
            volume: 15600
          },
          second: {
            date: '',
            open: 11.70,
            high: 12.80,
            low: 11.65,
            close: 12.55,
            volume: 22800
          }
        },
        technicalAnalysis: {
          patternDescription: '第二日低开后强势拉升，阳线穿透前日阴线实体的65%，形成标准的曙光初现形态',
          keyFeatures: [
            '第一根为大阴线，跌幅5.2%',
            '第二根为大阳线，涨幅5.0%',
            '阳线穿透阴线实体65%',
            '出现在重要支撑位12.00附近',
            '成交量显著放大46%'
          ],
          volumeAnalysis: '第二日成交量较前日放大46%，显示多方资金积极入场，量价配合良好',
          positionAnalysis: '出现在20日均线支撑位附近，前期重要低点12.00形成强支撑',
          strengthLevel: 'strong'
        },
        subsequentTrend: {
          description: '后续5个交易日持续上涨，第三日继续放量上攻确认反转',
          priceChange: 8.5,
          timeFrame: '5个交易日',
          maxGain: 12.3,
          maxLoss: -2.1,
          successRate: 85
        },
        successFactors: [
          '出现在重要技术支撑位',
          '成交量显著放大确认',
          '穿透程度超过50%',
          '大盘环境配合企稳',
          '第三日继续上涨确认'
        ],
        riskFactors: [
          '如果跌破支撑位风险加大',
          '成交量萎缩需要警惕',
          '大盘环境恶化影响个股'
        ],
        tradingStrategy: {
          entryPoint: '第二日收盘价12.55买入，或第三日突破12.60买入',
          stopLoss: '跌破支撑位12.00止损',
          takeProfit: '目标位13.50，涨幅约8%',
          positionSize: '建议仓位20-30%，分批建仓'
        },
        lessons: [
          '曙光初现需要成交量配合才更可靠',
          '支撑位附近的反转信号成功率更高',
          '需要第三根K线确认反转有效性',
          '大盘环境对个股影响不可忽视'
        ],
        difficulty: 'beginner'
      },
      {
        id: 'case2',
        title: '乌云盖顶警示案例',
        stockCode: '600036',
        stockName: '招商银行',
        patternType: '乌云盖顶',
        patternCategory: 'bearish',
        analysisDate: '20xx-xx-xx',
        marketContext: '股价经过一轮上涨后，在前期高点附近遇阻回落',
        beforeTrend: '连续8个交易日上涨，累计涨幅15.2%',
        klineData: {
          first: {
            date: '',
            open: 38.50,
            high: 40.20,
            low: 38.30,
            close: 39.80,
            volume: 8900
          },
          second: {
            date: '', 
            open: 40.50,
            high: 40.80,
            low: 37.90,
            close: 38.20,
            volume: 18600
          }
        },
        technicalAnalysis: {
          patternDescription: '第二日高开后快速回落，阴线覆盖前日阳线实体的70%，形成典型的乌云盖顶形态',
          keyFeatures: [
            '第一根为大阳线，涨幅3.4%',
            '第二根为大阴线，跌幅4.0%',
            '阴线覆盖阳线实体70%',
            '出现在前期高点40.50附近',
            '成交量大幅放大109%'
          ],
          volumeAnalysis: '第二日成交量较前日放大109%，显示高位抛压沉重，资金大量流出',
          positionAnalysis: '出现在前期重要阻力位40.50附近，多次冲高未能突破',
          strengthLevel: 'strong'
        },
        subsequentTrend: {
          description: '后续7个交易日持续下跌，第三日跳空低开确认顶部形成',
          priceChange: -12.8,
          timeFrame: '7个交易日',
          maxGain: 1.5,
          maxLoss: -15.2,
          successRate: 78
        },
        successFactors: [
          '出现在重要阻力位附近',
          '高位放量下跌确认顶部',
          '覆盖程度超过50%',
          '第三日跳空低开确认',
          '技术指标出现顶背离'
        ],
        riskFactors: [
          '如果突破阻力位形态失效',
          '成交量不配合信号减弱',
          '大盘强势可能带动个股'
        ],
        tradingStrategy: {
          entryPoint: '第二日收盘价38.20卖出，或第三日跌破38.00卖出',
          stopLoss: '突破前高40.80止损',
          takeProfit: '目标位35.00，跌幅约8%',
          positionSize: '建议减仓50-70%，保留核心仓位'
        },
        lessons: [
          '乌云盖顶在高位出现需要高度警惕',
          '放量下跌的顶部信号更加可靠',
          '阻力位附近的反转形态成功率高',
          '及时止盈比抄底更重要'
        ],
        difficulty: 'intermediate'
      },
      {
        id: 'case3',
        title: '看涨吞没强势案例',
        stockCode: '000858',
        stockName: '五粮液',
        patternType: '看涨吞没',
        patternCategory: 'bullish',
        analysisDate: '20xx-xx-xx',
        marketContext: '白酒板块整体调整后，龙头股率先企稳反弹',
        beforeTrend: '连续调整3周，累计跌幅12.8%',
        klineData: {
          first: {
            date: '',
            open: 158.00,
            high: 159.50,
            low: 152.80,
            close: 154.20,
            volume: 12400
          },
          second: {
            date: '',
            open: 152.00,
            high: 165.80,
            low: 151.50,
            close: 164.50,
            volume: 28900
          }
        },
        technicalAnalysis: {
          patternDescription: '第二日低开后强势拉升，大阳线完全包含前日阴线实体，形成强烈的看涨吞没形态',
          keyFeatures: [
            '第一根为中阴线，跌幅2.4%',
            '第二根为大阳线，涨幅6.7%',
            '阳线完全吞没阴线实体',
            '出现在重要支撑位150附近',
            '成交量爆发式增长133%'
          ],
          volumeAnalysis: '第二日成交量较前日暴增133%，显示大资金强势介入，买盘极其活跃',
          positionAnalysis: '出现在半年线支撑位附近，前期重要低点150形成强支撑',
          strengthLevel: 'strong'
        },
        subsequentTrend: {
          description: '后续10个交易日强势上涨，连续突破多个阻力位',
          priceChange: 18.5,
          timeFrame: '10个交易日',
          maxGain: 22.3,
          maxLoss: -1.8,
          successRate: 92
        },
        successFactors: [
          '完全吞没形态信号强烈',
          '爆发式成交量确认',
          '出现在重要支撑位',
          '行业龙头地位稳固',
          '后续连续放量上攻'
        ],
        riskFactors: [
          '高位追涨风险加大',
          '行业政策变化影响',
          '大盘系统性风险'
        ],
        tradingStrategy: {
          entryPoint: '第二日收盘价164.50买入，或突破165买入',
          stopLoss: '跌破支撑位150止损',
          takeProfit: '第一目标180，第二目标195',
          positionSize: '建议仓位30-40%，可适当加仓'
        },
        lessons: [
          '看涨吞没形态是最强的反转信号之一',
          '爆发式成交量增加形态可靠性',
          '龙头股的技术形态更值得关注',
          '支撑位附近的吞没形态成功率极高'
        ],
        difficulty: 'intermediate'
      },
      {
        id: 'case4',
        title: '看跌吞没失败案例',
        stockCode: '002415',
        stockName: '海康威视',
        patternType: '看跌吞没',
        patternCategory: 'bearish',
        analysisDate: '20xx-xx-xx',
        marketContext: '科技股整体走强，个股虽现技术调整信号但基本面支撑',
        beforeTrend: '连续上涨2周，累计涨幅18.5%',
        klineData: {
          first: {
            date: '',
            open: 32.80,
            high: 34.50,
            low: 32.60,
            close: 34.20,
            volume: 16800
          },
          second: {
            date: '',
            open: 34.80,
            high: 35.20,
            low: 31.90,
            close: 32.50,
            volume: 24500
          }
        },
        technicalAnalysis: {
          patternDescription: '第二日高开后快速回落，大阴线完全包含前日阳线实体，形成看跌吞没形态',
          keyFeatures: [
            '第一根为中阳线，涨幅4.3%',
            '第二根为大阴线，跌幅5.0%',
            '阴线完全吞没阳线实体',
            '出现在上涨趋势中',
            '成交量放大46%'
          ],
          volumeAnalysis: '第二日成交量放大46%，但相对温和，未显示恐慌性抛售',
          positionAnalysis: '虽在上涨趋势中出现，但未达到明显的阻力位',
          strengthLevel: 'moderate'
        },
        subsequentTrend: {
          description: '短暂调整2日后重新上涨，形态失效，后续创出新高',
          priceChange: 12.8,
          timeFrame: '15个交易日',
          maxGain: 18.5,
          maxLoss: -6.2,
          successRate: 25
        },
        successFactors: [
          '无明显成功因素',
          '形态出现位置不佳',
          '基本面支撑较强'
        ],
        riskFactors: [
          '行业景气度较高',
          '基本面改善预期',
          '大盘环境偏强',
          '未出现在明显阻力位'
        ],
        tradingStrategy: {
          entryPoint: '观察为主，不建议盲目做空',
          stopLoss: '如做空，突破35.50止损',
          takeProfit: '目标位30.00',
          positionSize: '建议观望，或轻仓试探'
        },
        lessons: [
          '技术形态需要结合基本面分析',
          '强势行业中的看跌信号要谨慎',
          '形态出现的位置很重要',
          '大盘环境对个股形态有重要影响',
          '不是所有技术形态都会成功'
        ],
        difficulty: 'advanced'
      },
      {
        id: 'case5',
        title: '看涨孕线确认案例',
        stockCode: '600519',
        stockName: '贵州茅台',
        patternType: '看涨孕线',
        patternCategory: 'bullish',
        analysisDate: '20xx-xx-xx',
        marketContext: '白酒龙头经过深度调整后，在重要支撑位出现企稳信号',
        beforeTrend: '连续下跌4周，累计跌幅20.5%',
        klineData: {
          first: {
            date: '',
            open: 1680.00,
            high: 1695.00,
            low: 1580.00,
            close: 1620.00,
            volume: 8900
          },
          second: {
            date: '',
            open: 1635.00,
            high: 1655.00,
            low: 1625.00,
            close: 1645.00,
            volume: 4200
          }
        },
        technicalAnalysis: {
          patternDescription: '第二日小阳线完全在前日大阴线实体内部，成交量萎缩，形成看涨孕线形态',
          keyFeatures: [
            '第一根为大阴线，跌幅3.6%',
            '第二根为小阳线，涨幅1.5%',
            '小阳线完全在大阴线实体内',
            '出现在重要支撑位1600附近',
            '成交量显著萎缩53%'
          ],
          volumeAnalysis: '第二日成交量较前日萎缩53%，显示抛压减轻，空方力量衰竭',
          positionAnalysis: '出现在年线支撑位1600附近，历史重要低点形成强支撑',
          strengthLevel: 'moderate'
        },
        subsequentTrend: {
          description: '第三日放量上涨确认反转，后续震荡上行',
          priceChange: 8.5,
          timeFrame: '8个交易日',
          maxGain: 12.8,
          maxLoss: -2.5,
          successRate: 70
        },
        successFactors: [
          '出现在重要支撑位',
          '成交量萎缩显示抛压减轻',
          '第三日放量上涨确认',
          '龙头股地位稳固',
          '估值已达合理区间'
        ],
        riskFactors: [
          '孕线形态信号相对较弱',
          '需要后续K线确认',
          '行业整体仍在调整'
        ],
        tradingStrategy: {
          entryPoint: '第三日放量突破1660买入',
          stopLoss: '跌破支撑位1600止损',
          takeProfit: '第一目标1750，第二目标1800',
          positionSize: '建议仓位15-25%，等待确认后加仓'
        },
        lessons: [
          '孕线形态需要第三根K线确认',
          '成交量萎缩是重要的确认信号',
          '重要支撑位的孕线更可靠',
          '龙头股的技术形态值得重点关注',
          '耐心等待确认比急于入场更重要'
        ],
        difficulty: 'advanced'
      }
    ];
  }

  /**
   * 切换案例
   */
  const handleCaseChange = (direction: 'prev' | 'next') => {
    if (direction === 'prev' && currentCaseIndex > 0) {
      setCurrentCaseIndex(prev => prev - 1);
    } else if (direction === 'next' && currentCaseIndex < cases.length - 1) {
      setCurrentCaseIndex(prev => prev + 1);
    }
    setActiveTab('overview');
    setShowAnalysis(false);
  };

  /**
   * 渲染两根K线组合可视化
   * 在同一张图上绘制两根K线，使用统一的价格坐标轴
   */
  const renderKLineChart = () => {
    const { first, second } = currentCase.klineData;
    
    // 计算两根K线的价格范围
    const allPrices = [
      first.open, first.high, first.low, first.close,
      second.open, second.high, second.low, second.close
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
    const containerHeight = 250;
    const containerWidth = 400;
    const padding = 25;
    const availableHeight = containerHeight - 2 * padding;
    const klineWidth = 50;
    
    // 渲染单根K线的函数
     const renderSingleKLine = (kline: KLineData, xPosition: number, label: string, dayLabel: string) => {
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
            fontSize="14"
            fill="#374151"
            fontWeight="600"
          >
            {dayLabel}
          </text>
          
          {/* 股票代码标签 */}
          <text
            x={xPosition}
            y={containerHeight + 15}
            textAnchor="middle"
            fontSize="12"
            fill="#6b7280"
          >
            {kline.date}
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
              strokeDasharray="3,3"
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
              {price.toFixed(2)}
            </text>
          </g>
        );
      }
      return lines;
    };
    
    return (
      <div className="flex flex-col items-center space-y-6">
        <div className="text-center">
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            {currentCase.stockName} ({currentCase.stockCode})
          </h3>
          <p className="text-sm text-gray-600">两根K线组合形态图</p>
        </div>
        
        {/* K线图表 */}
        <div className="bg-white rounded-xl border-2 border-gray-200 shadow-lg p-6">
          <svg width={containerWidth} height={containerHeight + 30} className="overflow-visible">
            {/* 背景 */}
            <rect
              x={50}
              y={padding}
              width={containerWidth - 80}
              height={availableHeight}
              fill="#fafafa"
              stroke="#e5e7eb"
              strokeWidth="1"
              rx="6"
            />
            
            {/* 价格网格线 */}
            {generatePriceLines()}
            
            {/* 两根K线 */}
            {renderSingleKLine(first, 120, 'first', '第一日')}
            {renderSingleKLine(second, 280, 'second', '第二日')}
            
            {/* 连接箭头 */}
            <defs>
              <marker
                id="arrowhead-case"
                markerWidth="12"
                markerHeight="8"
                refX="11"
                refY="4"
                orient="auto"
              >
                <polygon
                  points="0 0, 12 4, 0 8"
                  fill="#6b7280"
                />
              </marker>
            </defs>
            <line
              x1={145}
              y1={containerHeight / 2}
              x2={255}
              y2={containerHeight / 2}
              stroke="#6b7280"
              strokeWidth="2"
              markerEnd="url(#arrowhead-case)"
            />
            
            {/* 形态标识 */}
            <text
              x={containerWidth / 2}
              y={40}
              textAnchor="middle"
              fontSize="16"
              fill="#1f2937"
              fontWeight="700"
            >
              {currentCase.patternType}
            </text>
          </svg>
        </div>
        
        {/* 详细价格信息面板 */}
        <div className="grid grid-cols-2 gap-6 w-full max-w-lg">
          <div className="bg-white rounded-lg border-2 border-blue-200 p-4 shadow-sm">
            <div className="text-sm font-bold text-center mb-3 text-blue-700 border-b border-blue-200 pb-2">
              第一日
            </div>
            <div className="text-xs space-y-2">
               <div className="flex justify-between items-center">
                 <span className="text-gray-600">开盘:</span>
                 <span className={`font-semibold ${first.close > first.open ? 'text-red-600' : 'text-green-600'}`}>
                   {first.open}
                 </span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-gray-600">最高:</span>
                 <span className="font-semibold text-blue-600">{first.high}</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-gray-600">最低:</span>
                 <span className="font-semibold text-blue-600">{first.low}</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-gray-600">收盘:</span>
                 <span className={`font-semibold ${first.close > first.open ? 'text-red-600' : 'text-green-600'}`}>
                   {first.close}
                 </span>
               </div>
               <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                 <span className="text-gray-600">成交量:</span>
                 <span className="font-semibold text-purple-600">{(first.volume / 100).toFixed(0)}万</span>
               </div>
             </div>
           </div>
           
           <div className="bg-white rounded-lg border-2 border-green-200 p-4 shadow-sm">
             <div className="text-sm font-bold text-center mb-3 text-green-700 border-b border-green-200 pb-2">
               第二日 
             </div>
             <div className="text-xs space-y-2">
               <div className="flex justify-between items-center">
                 <span className="text-gray-600">开盘:</span>
                 <span className={`font-semibold ${second.close > second.open ? 'text-red-600' : 'text-green-600'}`}>
                   {second.open}
                 </span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-gray-600">最高:</span>
                 <span className="font-semibold text-blue-600">{second.high}</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-gray-600">最低:</span>
                 <span className="font-semibold text-blue-600">{second.low}</span>
               </div>
               <div className="flex justify-between items-center">
                 <span className="text-gray-600">收盘:</span>
                 <span className={`font-semibold ${second.close > second.open ? 'text-red-600' : 'text-green-600'}`}>
                   {second.close}
                 </span>
               </div>
               <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                 <span className="text-gray-600">成交量:</span>
                 <span className="font-semibold text-purple-600">{(second.volume / 100).toFixed(0)}万</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  /**
   * 获取形态类型颜色
   */
  const getPatternColor = (category: string) => {
    switch (category) {
      case 'bullish': return 'bg-green-100 text-green-800';
      case 'bearish': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取强度颜色
   */
  const getStrengthColor = (level: string) => {
    switch (level) {
      case 'strong': return 'bg-red-100 text-red-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'weak': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取难度颜色
   */
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-6 w-6" />
              实战案例分析
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              案例 {currentCaseIndex + 1} / {cases.length}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getPatternColor(currentCase.patternCategory)}>
              {currentCase.patternType}
            </Badge>
            <Badge className={getDifficultyColor(currentCase.difficulty)}>
              {currentCase.difficulty === 'beginner' ? '初级' : 
               currentCase.difficulty === 'intermediate' ? '中级' : '高级'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 案例基本信息 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{currentCase.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">股票代码：</span>
                <span className="font-medium">{currentCase.stockCode}</span>
              </div>
              <div>
                <span className="text-muted-foreground">股票名称：</span>
                <span className="font-medium">{currentCase.stockName}</span>
              </div>
              <div>
                <span className="text-muted-foreground">分析日期：</span>
                <span className="font-medium">{currentCase.analysisDate}</span>
              </div>
              <div>
                <span className="text-muted-foreground">成功率：</span>
                <span className="font-medium">{currentCase.subsequentTrend.successRate}%</span>
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">市场背景：</span>
              <span>{currentCase.marketContext}</span>
            </div>
            <div>
              <span className="text-muted-foreground">前期趋势：</span>
              <span>{currentCase.beforeTrend}</span>
            </div>
          </CardContent>
        </Card>

        {/* K线图表 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">K线形态图</CardTitle>
          </CardHeader>
          <CardContent>
            {renderKLineChart()}
          </CardContent>
        </Card>

        {/* 详细分析标签页 */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">概览</TabsTrigger>
            <TabsTrigger value="technical">技术分析</TabsTrigger>
            <TabsTrigger value="result">后续走势</TabsTrigger>
            <TabsTrigger value="strategy">交易策略</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    关键特征
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {currentCase.technicalAnalysis.keyFeatures.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Star className="h-4 w-4" />
                    成功要素
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {currentCase.successFactors.map((factor, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        {factor}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">形态描述</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {currentCase.technicalAnalysis.patternDescription}
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="technical" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    成交量分析
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {currentCase.technicalAnalysis.volumeAnalysis}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Activity className="h-4 w-4" />
                    位置分析
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {currentCase.technicalAnalysis.positionAnalysis}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  风险因素
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {currentCase.riskFactors.map((risk, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <AlertTriangle className="h-4 w-4 text-orange-600 mt-0.5 flex-shrink-0" />
                      {risk}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">信号强度：</span>
              <Badge className={getStrengthColor(currentCase.technicalAnalysis.strengthLevel)}>
                {currentCase.technicalAnalysis.strengthLevel === 'strong' ? '强' :
                 currentCase.technicalAnalysis.strengthLevel === 'moderate' ? '中' : '弱'}
              </Badge>
            </div>
          </TabsContent>
          
          <TabsContent value="result" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className={`text-2xl font-bold ${
                    currentCase.subsequentTrend.priceChange > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {currentCase.subsequentTrend.priceChange > 0 ? '+' : ''}{currentCase.subsequentTrend.priceChange}%
                  </div>
                  <div className="text-sm text-muted-foreground">价格变化</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    +{currentCase.subsequentTrend.maxGain}%
                  </div>
                  <div className="text-sm text-muted-foreground">最大涨幅</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">
                    {currentCase.subsequentTrend.maxLoss}%
                  </div>
                  <div className="text-sm text-muted-foreground">最大跌幅</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {currentCase.subsequentTrend.timeFrame}
                  </div>
                  <div className="text-sm text-muted-foreground">时间周期</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">后续走势描述</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {currentCase.subsequentTrend.description}
                </p>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="strategy" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    交易策略
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <span className="text-sm font-medium">入场点：</span>
                    <p className="text-sm text-muted-foreground mt-1">
                      {currentCase.tradingStrategy.entryPoint}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium">止损点：</span>
                    <p className="text-sm text-muted-foreground mt-1">
                      {currentCase.tradingStrategy.stopLoss}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium">止盈点：</span>
                    <p className="text-sm text-muted-foreground mt-1">
                      {currentCase.tradingStrategy.takeProfit}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm font-medium">仓位建议：</span>
                    <p className="text-sm text-muted-foreground mt-1">
                      {currentCase.tradingStrategy.positionSize}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Lightbulb className="h-4 w-4" />
                    经验总结
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {currentCase.lessons.map((lesson, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <Lightbulb className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                        {lesson}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* 导航按钮 */}
        <div className="flex justify-between">
          <Button 
            variant="outline" 
            onClick={() => handleCaseChange('prev')}
            disabled={currentCaseIndex === 0}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            上一个案例
          </Button>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {cases.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === currentCaseIndex ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
          
          <Button 
            variant="outline" 
            onClick={() => handleCaseChange('next')}
            disabled={currentCaseIndex === cases.length - 1}
            className="flex items-center gap-2"
          >
            下一个案例
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};