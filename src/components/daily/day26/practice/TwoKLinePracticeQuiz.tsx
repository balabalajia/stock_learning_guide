/**
 * 两根K线组合形态练习器组件
 * 提供交互式的K线组合形态识别练习
 * 包含多种练习模式和详细的答案解析
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  Brain, 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  Trophy,
  Target,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  Star,
  BookOpen,
  Lightbulb
} from 'lucide-react';

/**
 * K线数据接口
 */
interface KLineData {
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

/**
 * 练习题目接口
 */
interface PracticeQuestion {
  id: string;
  title: string;
  description: string;
  trend: 'uptrend' | 'downtrend' | 'sideways';
  firstKLine: KLineData;
  secondKLine: KLineData;
  correctAnswer: string;
  options: string[];
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  hints: string[];
  keyPoints: string[];
  marketContext: string;
}

/**
 * 练习结果接口
 */
interface PracticeResult {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
  hintsUsed: number;
}

/**
 * 练习统计接口
 */
interface PracticeStats {
  totalQuestions: number;
  correctAnswers: number;
  totalTime: number;
  averageTime: number;
  accuracy: number;
  hintsUsed: number;
  difficultyBreakdown: {
    easy: { correct: number; total: number };
    medium: { correct: number; total: number };
    hard: { correct: number; total: number };
  };
}

/**
 * 两根K线组合形态练习器主组件
 */
export const TwoKLinePracticeQuiz: React.FC = () => {
  // 状态管理
  const [questions] = useState<PracticeQuestion[]>(generatePracticeQuestions());
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [results, setResults] = useState<PracticeResult[]>([]);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [showHints, setShowHints] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [practiceMode, setPracticeMode] = useState<'practice' | 'test' | 'review'>('practice');
  const [showStats, setShowStats] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  /**
   * 生成练习题目数据
   */
  function generatePracticeQuestions(): PracticeQuestion[] {
    return [
      {
        id: 'q1',
        title: '曙光初现形态识别',
        description: '观察下面的两根K线组合，判断形成的是什么形态',
        trend: 'downtrend',
        firstKLine: { open: 20.0, high: 20.2, low: 17.8, close: 18.0, volume: 1200 },
        secondKLine: { open: 17.5, high: 19.5, low: 17.4, close: 19.2, volume: 1800 },
        correctAnswer: '曙光初现',
        options: ['曙光初现', '乌云盖顶', '看涨吞没', '看跌孕线'],
        explanation: '这是典型的曙光初现形态：第一根为阴线，第二根为阳线且低开，阳线穿透阴线实体超过50%，出现在下跌趋势中，是看涨反转信号。',
        difficulty: 'easy',
        hints: [
          '注意第二根K线的开盘价位置',
          '观察阳线穿透阴线实体的程度',
          '考虑出现的趋势背景'
        ],
        keyPoints: [
          '第一根为阴线',
          '第二根为阳线，低开',
          '穿透程度超过50%',
          '出现在下跌趋势中'
        ],
        marketContext: '股价经过一段时间下跌后，空方力量开始衰竭，多方开始反击'
      },
      {
        id: 'q2',
        title: '乌云盖顶形态识别',
        description: '分析这两根K线的组合形态特征',
        trend: 'uptrend',
        firstKLine: { open: 18.0, high: 20.2, low: 17.8, close: 20.0, volume: 800 },
        secondKLine: { open: 20.5, high: 20.8, low: 18.6, close: 18.8, volume: 1500 },
        correctAnswer: '乌云盖顶',
        options: ['乌云盖顶', '曙光初现', '看跌吞没', '看涨孕线'],
        explanation: '这是乌云盖顶形态：第一根为阳线，第二根为阴线且高开，阴线覆盖阳线实体超过50%，出现在上涨趋势中，是看跌反转信号。',
        difficulty: 'easy',
        hints: [
          '观察第二根K线的开盘位置',
          '注意阴线覆盖阳线的程度',
          '考虑前期趋势方向'
        ],
        keyPoints: [
          '第一根为阳线',
          '第二根为阴线，高开',
          '覆盖程度超过50%',
          '出现在上涨趋势中'
        ],
        marketContext: '股价上涨一段时间后，多方力量开始衰竭，空方开始反击'
      },
      {
        id: 'q3',
        title: '看涨吞没形态识别',
        description: '判断这个K线组合的形态类型和市场含义',
        trend: 'downtrend',
        firstKLine: { open: 19.5, high: 19.8, low: 18.2, close: 18.5, volume: 900 },
        secondKLine: { open: 18.0, high: 20.5, low: 17.8, close: 20.2, volume: 1600 },
        correctAnswer: '看涨吞没',
        options: ['看涨吞没', '看跌吞没', '曙光初现', '看涨孕线'],
        explanation: '这是看涨吞没形态：第二根大阳线完全包含第一根阴线实体，显示多方力量强势反击，是强烈的看涨信号。',
        difficulty: 'medium',
        hints: [
          '比较两根K线实体的大小关系',
          '观察第二根K线是否完全包含第一根',
          '注意成交量的变化'
        ],
        keyPoints: [
          '第一根为阴线',
          '第二根为大阳线',
          '阳线实体完全包含阴线实体',
          '成交量放大'
        ],
        marketContext: '下跌趋势中多方力量强势反击，完全否定前日空方成果'
      },
      {
        id: 'q4',
        title: '看跌吞没形态识别',
        description: '分析这个高位出现的K线组合',
        trend: 'uptrend',
        firstKLine: { open: 18.5, high: 20.2, low: 18.2, close: 19.8, volume: 700 },
        secondKLine: { open: 20.0, high: 20.3, low: 17.5, close: 17.8, volume: 2000 },
        correctAnswer: '看跌吞没',
        options: ['看跌吞没', '看涨吞没', '乌云盖顶', '看跌孕线'],
        explanation: '这是看跌吞没形态：第二根大阴线完全包含第一根阳线实体，且成交量大幅放大，是强烈的看跌信号。',
        difficulty: 'medium',
        hints: [
          '观察第二根K线的实体大小',
          '注意包含关系',
          '关注成交量的变化'
        ],
        keyPoints: [
          '第一根为阳线',
          '第二根为大阴线',
          '阴线实体完全包含阳线实体',
          '高位放量下跌'
        ],
        marketContext: '上涨趋势高位空方力量强势反击，风险极大'
      },
      {
        id: 'q5',
        title: '看涨孕线形态识别',
        description: '识别这个下跌趋势末期的K线组合',
        trend: 'downtrend',
        firstKLine: { open: 20.0, high: 20.5, low: 17.0, close: 17.5, volume: 1500 },
        secondKLine: { open: 18.2, high: 18.8, low: 18.0, close: 18.5, volume: 600 },
        correctAnswer: '看涨孕线',
        options: ['看涨孕线', '看跌孕线', '曙光初现', '十字星'],
        explanation: '这是看涨孕线形态：第二根小K线完全在第一根大阴线实体内部，成交量萎缩，显示空方力量衰竭，市场开始犹豫。',
        difficulty: 'hard',
        hints: [
          '比较两根K线实体的大小',
          '观察第二根K线的位置',
          '注意成交量的变化'
        ],
        keyPoints: [
          '第一根为大阴线',
          '第二根为小K线',
          '小K线完全在大阴线实体内部',
          '成交量萎缩'
        ],
        marketContext: '下跌趋势末期空方力量衰竭，市场开始犹豫'
      },
      {
        id: 'q6',
        title: '看跌孕线形态识别',
        description: '分析这个上涨趋势高位的K线组合',
        trend: 'uptrend',
        firstKLine: { open: 17.5, high: 20.5, low: 17.0, close: 20.0, volume: 1200 },
        secondKLine: { open: 19.2, high: 19.5, low: 18.8, close: 19.0, volume: 400 },
        correctAnswer: '看跌孕线',
        options: ['看跌孕线', '看涨孕线', '乌云盖顶', '十字星'],
        explanation: '这是看跌孕线形态：第二根小K线完全在第一根大阳线实体内部，成交量萎缩，显示多方力量衰竭。',
        difficulty: 'hard',
        hints: [
          '观察K线实体的包含关系',
          '注意第一根K线的类型',
          '考虑成交量变化的意义'
        ],
        keyPoints: [
          '第一根为大阳线',
          '第二根为小K线',
          '小K线完全在大阳线实体内部',
          '成交量萎缩'
        ],
        marketContext: '上涨趋势高位多方力量衰竭，市场开始犹豫'
      },
      {
        id: 'q7',
        title: '向上跳空形态识别',
        description: '判断这个突破性的K线组合',
        trend: 'uptrend',
        firstKLine: { open: 18.0, high: 19.0, low: 17.8, close: 18.8, volume: 800 },
        secondKLine: { open: 19.5, high: 21.0, low: 19.2, close: 20.5, volume: 1800 },
        correctAnswer: '向上跳空',
        options: ['向上跳空', '向下跳空', '看涨吞没', '曙光初现'],
        explanation: '这是向上跳空形态：第二根K线最低价高于第一根最高价，形成价格空白区域，显示强烈的买盘意愿。',
        difficulty: 'medium',
        hints: [
          '比较两根K线的价格区间',
          '观察是否有价格空白',
          '注意成交量的配合'
        ],
        keyPoints: [
          '第二根K线最低价高于第一根最高价',
          '形成价格空白区域',
          '成交量放大',
          '显示强烈买盘意愿'
        ],
        marketContext: '多方力量强劲，市场情绪乐观，突破重要阻力'
      },
      {
        id: 'q8',
        title: '向下跳空形态识别',
        description: '分析这个恐慌性的K线组合',
        trend: 'downtrend',
        firstKLine: { open: 19.0, high: 19.5, low: 18.5, close: 18.8, volume: 600 },
        secondKLine: { open: 17.5, high: 18.0, low: 16.8, close: 17.2, volume: 2200 },
        correctAnswer: '向下跳空',
        options: ['向下跳空', '向上跳空', '看跌吞没', '乌云盖顶'],
        explanation: '这是向下跳空形态：第二根K线最高价低于第一根最低价，形成价格空白区域，显示强烈的卖盘压力。',
        difficulty: 'medium',
        hints: [
          '观察价格区间的关系',
          '注意是否形成缺口',
          '关注成交量的异常放大'
        ],
        keyPoints: [
          '第二根K线最高价低于第一根最低价',
          '形成价格空白区域',
          '成交量大幅放大',
          '显示强烈卖盘压力'
        ],
        marketContext: '空方力量强劲，市场情绪悲观，跌破重要支撑'
      }
    ];
  }

  /**
   * 处理答案选择
   */
  const handleAnswerSelect = (answer: string) => {
    if (showAnswer) return;
    setSelectedAnswer(answer);
  };

  /**
   * 提交答案
   */
  const handleSubmitAnswer = () => {
    if (!selectedAnswer) return;
    
    const timeSpent = Date.now() - startTime;
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    
    const result: PracticeResult = {
      questionId: currentQuestion.id,
      userAnswer: selectedAnswer,
      isCorrect,
      timeSpent,
      hintsUsed
    };
    
    setResults(prev => [...prev, result]);
    setShowAnswer(true);
  };

  /**
   * 下一题
   */
  const handleNextQuestion = () => {
    if (isLastQuestion) {
      setShowStats(true);
      return;
    }
    
    setCurrentQuestionIndex(prev => prev + 1);
    setSelectedAnswer('');
    setShowAnswer(false);
    setShowHints(false);
    setHintsUsed(0);
    setStartTime(Date.now());
  };

  /**
   * 显示提示
   */
  const handleShowHints = () => {
    setShowHints(true);
    setHintsUsed(prev => prev + 1);
  };

  /**
   * 重新开始练习
   */
  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setShowAnswer(false);
    setResults([]);
    setStartTime(Date.now());
    setShowHints(false);
    setHintsUsed(0);
    setShowStats(false);
  };

  /**
   * 计算练习统计
   */
  const calculateStats = (): PracticeStats => {
    const totalQuestions = results.length;
    const correctAnswers = results.filter(r => r.isCorrect).length;
    const totalTime = results.reduce((sum, r) => sum + r.timeSpent, 0);
    const totalHints = results.reduce((sum, r) => sum + r.hintsUsed, 0);
    
    const difficultyBreakdown = {
      easy: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 }
    };
    
    results.forEach(result => {
      const question = questions.find(q => q.id === result.questionId);
      if (question) {
        difficultyBreakdown[question.difficulty].total++;
        if (result.isCorrect) {
          difficultyBreakdown[question.difficulty].correct++;
        }
      }
    });
    
    return {
      totalQuestions,
      correctAnswers,
      totalTime,
      averageTime: totalQuestions > 0 ? totalTime / totalQuestions : 0,
      accuracy: totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0,
      hintsUsed: totalHints,
      difficultyBreakdown
    };
  };

  /**
   * 渲染两根K线组合可视化
   * 在同一张图上绘制两根K线，使用统一的价格坐标轴
   */
  const renderTwoKLineVisualization = (firstKLine: KLineData, secondKLine: KLineData) => {
    // 计算两根K线的价格范围
    const allPrices = [
      firstKLine.open, firstKLine.high, firstKLine.low, firstKLine.close,
      secondKLine.open, secondKLine.high, secondKLine.low, secondKLine.close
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
    const containerHeight = 200;
    const containerWidth = 300;
    const padding = 20;
    const availableHeight = containerHeight - 2 * padding;
    const klineWidth = 40;
    const klineSpacing = 80;
    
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
       const shadowHeight = lowY - highY;
       
       return (
         <g key={label}>
           {/* 影线 */}
           <line
             x1={xPosition}
             y1={highY}
             x2={xPosition}
             y2={lowY}
             stroke="#374151"
             strokeWidth="1"
           />
           
           {/* 实体 */}
           <rect
             x={xPosition - klineWidth / 2}
             y={bodyTopY}
             width={klineWidth}
             height={bodyHeightPx}
             fill={isRising ? '#dc2626' : '#16a34a'} // 红色上涨，绿色下跌
             stroke={isRising ? '#991b1b' : '#15803d'}
             strokeWidth="1"
             rx="1"
           />
          
          {/* 日期标签 */}
          <text
            x={xPosition}
            y={containerHeight - 5}
            textAnchor="middle"
            fontSize="12"
            fill="#6b7280"
            fontWeight="500"
          >
            {dayLabel}
          </text>
        </g>
      );
    };
    
    // 生成价格刻度线
    const generatePriceLines = () => {
      const lines = [];
      const stepCount = 5;
      const step = chartPriceRange / stepCount;
      
      for (let i = 0; i <= stepCount; i++) {
        const price = chartMinPrice + (step * i);
        const y = padding + ((chartMaxPrice - price) / chartPriceRange) * availableHeight;
        
        lines.push(
          <g key={i}>
            {/* 网格线 */}
            <line
              x1={30}
              y1={y}
              x2={containerWidth - 30}
              y2={y}
              stroke="#e5e7eb"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
            {/* 价格标签 */}
            <text
              x={25}
              y={y + 4}
              textAnchor="end"
              fontSize="10"
              fill="#6b7280"
            >
              {price.toFixed(2)}
            </text>
          </g>
        );
      }
      return lines;
    };
    
    return (
      <div className="flex flex-col items-center space-y-4">
        <div className="text-lg font-medium text-gray-800">两根K线组合形态图</div>
        
        {/* K线图表 */}
        <div className="bg-white rounded-lg border-2 border-gray-200 shadow-lg p-4">
          <svg width={containerWidth} height={containerHeight} className="overflow-visible">
            {/* 背景 */}
            <rect
              x={30}
              y={padding}
              width={containerWidth - 60}
              height={availableHeight}
              fill="#fafafa"
              stroke="#e5e7eb"
              strokeWidth="1"
              rx="4"
            />
            
            {/* 价格网格线 */}
            {generatePriceLines()}
            
            {/* 两根K线 */}
            {renderSingleKLine(firstKLine, 80, 'first', '第一天')}
            {renderSingleKLine(secondKLine, 160, 'second', '第二天')}
            
            {/* 连接箭头 */}
            <defs>
              <marker
                id="arrowhead"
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
              x1={100}
              y1={containerHeight / 2}
              x2={140}
              y2={containerHeight / 2}
              stroke="#6b7280"
              strokeWidth="2"
              markerEnd="url(#arrowhead)"
            />
          </svg>
        </div>
        
        {/* 价格信息面板 */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-md">
          <div className="bg-white rounded-lg border p-3 shadow-sm">
            <div className="text-sm font-medium text-center mb-2 text-blue-600">第一天</div>
            <div className="text-xs space-y-1">
               <div className="flex justify-between">
                 <span className="text-gray-500">开盘:</span>
                 <span className={`font-medium ${firstKLine.close > firstKLine.open ? 'text-red-600' : 'text-green-600'}`}>
                   {firstKLine.open}
                 </span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-500">最高:</span>
                 <span className="font-medium text-blue-600">{firstKLine.high}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-500">最低:</span>
                 <span className="font-medium text-blue-600">{firstKLine.low}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-500">收盘:</span>
                 <span className={`font-medium ${firstKLine.close > firstKLine.open ? 'text-red-600' : 'text-green-600'}`}>
                   {firstKLine.close}
                 </span>
               </div>
             </div>
           </div>
           
           <div className="bg-white rounded-lg border p-3 shadow-sm">
             <div className="text-sm font-medium text-center mb-2 text-green-600">第二天</div>
             <div className="text-xs space-y-1">
               <div className="flex justify-between">
                 <span className="text-gray-500">开盘:</span>
                 <span className={`font-medium ${secondKLine.close > secondKLine.open ? 'text-red-600' : 'text-green-600'}`}>
                   {secondKLine.open}
                 </span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-500">最高:</span>
                 <span className="font-medium text-blue-600">{secondKLine.high}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-500">最低:</span>
                 <span className="font-medium text-blue-600">{secondKLine.low}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-500">收盘:</span>
                 <span className={`font-medium ${secondKLine.close > secondKLine.open ? 'text-red-600' : 'text-green-600'}`}>
                   {secondKLine.close}
                 </span>
               </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  /**
   * 获取难度颜色
   */
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取趋势图标
   */
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'uptrend': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'downtrend': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  // 显示统计结果
  if (showStats) {
    const stats = calculateStats();
    
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            练习完成！
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.correctAnswers}</div>
                <div className="text-sm text-muted-foreground">正确答题</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{stats.accuracy.toFixed(1)}%</div>
                <div className="text-sm text-muted-foreground">正确率</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{Math.round(stats.averageTime / 1000)}s</div>
                <div className="text-sm text-muted-foreground">平均用时</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">{stats.hintsUsed}</div>
                <div className="text-sm text-muted-foreground">使用提示</div>
              </CardContent>
            </Card>
          </div>
          
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">难度分析</h3>
            {Object.entries(stats.difficultyBreakdown).map(([difficulty, data]) => (
              <div key={difficulty} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="capitalize">{difficulty === 'easy' ? '简单' : difficulty === 'medium' ? '中等' : '困难'}</span>
                  <span>{data.correct}/{data.total}</span>
                </div>
                <Progress value={data.total > 0 ? (data.correct / data.total) * 100 : 0} />
              </div>
            ))}
          </div>
          
          <div className="flex gap-2">
            <Button onClick={handleRestart} className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4" />
              重新练习
            </Button>
            <Button variant="outline" onClick={() => setShowStats(false)}>
              查看题目
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-6 w-6" />
              两根K线组合形态练习
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              题目 {currentQuestionIndex + 1} / {questions.length}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
              {currentQuestion.difficulty === 'easy' ? '简单' : 
               currentQuestion.difficulty === 'medium' ? '中等' : '困难'}
            </Badge>
            {getTrendIcon(currentQuestion.trend)}
          </div>
        </div>
        <Progress value={progress} className="mt-4" />
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 题目信息 */}
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">{currentQuestion.title}</h3>
          <p className="text-muted-foreground">{currentQuestion.description}</p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>市场背景：{currentQuestion.marketContext}</span>
          </div>
        </div>

        {/* K线可视化 */}
        <Card>
          <CardContent className="p-6">
            {renderTwoKLineVisualization(currentQuestion.firstKLine, currentQuestion.secondKLine)}
          </CardContent>
        </Card>

        {/* 选项 */}
        <div className="space-y-3">
          <h4 className="font-medium">请选择正确的形态类型：</h4>
          <div className="grid grid-cols-2 gap-3">
            {currentQuestion.options.map((option, index) => (
              <Button
                key={index}
                variant={selectedAnswer === option ? 'default' : 'outline'}
                className={`justify-start h-auto p-4 ${
                  showAnswer ? (
                    option === currentQuestion.correctAnswer ? 'bg-green-100 border-green-500 text-green-700' :
                    option === selectedAnswer && option !== currentQuestion.correctAnswer ? 'bg-red-100 border-red-500 text-red-700' :
                    'opacity-50'
                  ) : ''
                }`}
                onClick={() => handleAnswerSelect(option)}
                disabled={showAnswer}
              >
                <div className="flex items-center gap-2">
                  {showAnswer && option === currentQuestion.correctAnswer && (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  {showAnswer && option === selectedAnswer && option !== currentQuestion.correctAnswer && (
                    <XCircle className="h-4 w-4" />
                  )}
                  {option}
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* 提示按钮 */}
        {!showAnswer && !showHints && (
          <Button variant="outline" onClick={handleShowHints} className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            显示提示
          </Button>
        )}

        {/* 提示内容 */}
        {showHints && !showAnswer && (
          <Alert>
            <Lightbulb className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                <p className="font-medium">提示：</p>
                <ul className="list-disc list-inside space-y-1">
                  {currentQuestion.hints.map((hint, index) => (
                    <li key={index} className="text-sm">{hint}</li>
                  ))}
                </ul>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* 答案解析 */}
        {showAnswer && (
          <div className="space-y-4">
            <Separator />
            
            <Alert className={selectedAnswer === currentQuestion.correctAnswer ? 'border-green-500' : 'border-red-500'}>
              <div className="flex items-center gap-2">
                {selectedAnswer === currentQuestion.correctAnswer ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
                <span className="font-medium">
                  {selectedAnswer === currentQuestion.correctAnswer ? '回答正确！' : '回答错误'}
                </span>
              </div>
              <AlertDescription className="mt-2">
                <p><strong>正确答案：</strong>{currentQuestion.correctAnswer}</p>
                <p className="mt-2">{currentQuestion.explanation}</p>
              </AlertDescription>
            </Alert>

            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    关键特征
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {currentQuestion.keyPoints.map((point, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    学习要点
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {currentQuestion.marketContext}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={handleRestart}>
            重新开始
          </Button>
          
          <div className="flex gap-2">
            {!showAnswer && selectedAnswer && (
              <Button onClick={handleSubmitAnswer}>
                提交答案
              </Button>
            )}
            
            {showAnswer && (
              <Button onClick={handleNextQuestion}>
                {isLastQuestion ? '查看结果' : '下一题'}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};