/**
 * 三根K线形态练习测验组件
 * 
 * 功能说明：
 * - 提供三根K线形态的交互式练习测验
 * - 包含多种题型：形态识别、市场判断、操作选择
 * - 实时反馈和详细解析
 * 
 * 主要特性：
 * 1. 随机题目生成：确保每次练习的多样性
 * 2. 即时反馈：选择答案后立即显示正确性
 * 3. 详细解析：提供答案解释和学习要点
 * 4. 进度跟踪：显示答题进度和正确率
 * 5. 成绩统计：练习结束后显示详细统计
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  Trophy, 
  Target,
  Clock,
  BarChart3,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';

/**
 * 题目类型定义
 */
interface QuizQuestion {
  id: string;
  type: 'pattern-recognition' | 'market-judgment' | 'operation-choice';
  question: string;
  klineData: {
    day1: { open: number; high: number; low: number; close: number; color: string };
    day2: { open: number; high: number; low: number; close: number; color: string };
    day3: { open: number; high: number; low: number; close: number; color: string };
  };
  options: string[];
  correctAnswer: number;
  explanation: string;
  learningPoints: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}

/**
 * 答题记录类型
 */
interface AnswerRecord {
  questionId: string;
  selectedAnswer: number;
  isCorrect: boolean;
  timeSpent: number;
}

/**
 * 预定义的练习题目
 */
const quizQuestions: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'pattern-recognition',
    question: '请识别下面的三根K线组合形态：',
    klineData: {
      day1: { open: 100, high: 102, low: 85, close: 87, color: '#ef4444' },
      day2: { open: 86, high: 90, low: 84, close: 88, color: '#6b7280' },
      day3: { open: 89, high: 105, low: 88, close: 103, color: '#22c55e' }
    },
    options: ['早晨之星', '黄昏之星', '红三兵', '三只乌鸦'],
    correctAnswer: 0,
    explanation: '这是典型的早晨之星形态：第一根长阴线表示下跌趋势，第二根小实体K线表示市场犹豫，第三根长阳线确认反转信号。',
    learningPoints: [
      '早晨之星是强烈的看涨反转信号',
      '通常出现在下跌趋势的底部',
      '第二根K线的实体越小，信号越可靠',
      '需要配合成交量确认'
    ],
    difficulty: 'easy'
  },
  {
    id: 'q2',
    type: 'pattern-recognition',
    question: '以下K线组合属于什么形态？',
    klineData: {
      day1: { open: 87, high: 103, low: 86, close: 101, color: '#22c55e' },
      day2: { open: 102, high: 105, low: 99, close: 100, color: '#6b7280' },
      day3: { open: 99, high: 101, low: 85, close: 88, color: '#ef4444' }
    },
    options: ['早晨之星', '黄昏之星', '上升三法', '下降三法'],
    correctAnswer: 1,
    explanation: '这是黄昏之星形态：第一根长阳线延续上涨，第二根小实体显示犹豫，第三根长阴线确认看跌反转。',
    learningPoints: [
      '黄昏之星是强烈的看跌反转信号',
      '通常出现在上涨趋势的顶部',
      '是早晨之星的镜像形态',
      '确认后应考虑减仓或做空'
    ],
    difficulty: 'easy'
  },
  {
    id: 'q3',
    type: 'pattern-recognition',
    question: '识别这个三根K线组合：',
    klineData: {
      day1: { open: 85, high: 92, low: 84, close: 90, color: '#22c55e' },
      day2: { open: 91, high: 98, low: 90, close: 96, color: '#22c55e' },
      day3: { open: 97, high: 105, low: 96, close: 103, color: '#22c55e' }
    },
    options: ['红三兵', '三只乌鸦', '早晨之星', '黄昏之星'],
    correctAnswer: 0,
    explanation: '这是红三兵形态：三根连续上涨的阳线，每根都创新高，显示强烈的看涨信号。',
    learningPoints: [
      '红三兵是强烈的看涨延续信号',
      '每根K线都应该创新高',
      '实体应该较长，上影线较短',
      '最好配合成交量放大'
    ],
    difficulty: 'medium'
  },
  {
    id: 'q4',
    type: 'market-judgment',
    question: '看到三只乌鸦形态后，市场可能的走势是：',
    klineData: {
      day1: { open: 103, high: 105, low: 95, close: 97, color: '#ef4444' },
      day2: { open: 96, high: 98, low: 88, close: 90, color: '#ef4444' },
      day3: { open: 89, high: 91, low: 82, close: 85, color: '#ef4444' }
    },
    options: ['继续上涨', '继续下跌', '横盘整理', '立即反转'],
    correctAnswer: 1,
    explanation: '三只乌鸦是强烈的看跌信号，表示卖方力量持续强劲，市场很可能继续下跌。',
    learningPoints: [
      '三只乌鸦预示着强烈的下跌趋势',
      '每根阴线都创新低增强信号可靠性',
      '应该考虑减仓或建立空头仓位',
      '设置止损保护资金安全'
    ],
    difficulty: 'medium'
  },
  {
    id: 'q5',
    type: 'operation-choice',
    question: '遇到上升三法形态，最佳的操作策略是：',
    klineData: {
      day1: { open: 85, high: 100, low: 84, close: 98, color: '#22c55e' },
      day2: { open: 97, high: 99, low: 92, close: 94, color: '#ef4444' },
      day3: { open: 95, high: 97, low: 90, close: 93, color: '#ef4444' }
    },
    options: ['立即卖出', '逢低买入', '观望等待', '建立空头'],
    correctAnswer: 1,
    explanation: '上升三法是上涨趋势中的整理形态，中间的小阴线提供了逢低买入的机会。',
    learningPoints: [
      '上升三法是趋势延续信号',
      '整理期间是加仓的好时机',
      '应该在支撑位附近买入',
      '设置止损在整理区间下方'
    ],
    difficulty: 'hard'
  },
  {
    id: 'q6',
    type: 'operation-choice',
    question: '发现早晨之星形态后，风险控制的关键是：',
    klineData: {
      day1: { open: 95, high: 97, low: 80, close: 82, color: '#ef4444' },
      day2: { open: 81, high: 85, low: 79, close: 83, color: '#6b7280' },
      day3: { open: 84, high: 98, low: 83, close: 96, color: '#22c55e' }
    },
    options: ['不设止损', '止损设在最高点', '止损设在最低点下方', '止损设在中间价位'],
    correctAnswer: 2,
    explanation: '早晨之星形态的止损应该设在形态最低点下方，这样可以有效控制风险。',
    learningPoints: [
      '止损是风险控制的核心',
      '早晨之星的止损点应在形态最低点下方',
      '给予一定的缓冲空间',
      '严格执行止损纪律'
    ],
    difficulty: 'hard'
  }
];

/**
 * 三根K线组合图表组件
 * 在同一张图上绘制三根K线，使用统一的价格坐标轴
 */
const ThreeKLineChart: React.FC<{ 
  klineData: {
    day1: { open: number; high: number; low: number; close: number; color: string };
    day2: { open: number; high: number; low: number; close: number; color: string };
    day3: { open: number; high: number; low: number; close: number; color: string };
  };
}> = ({ klineData }) => {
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
  const containerHeight = 200;
  const containerWidth = 350;
  const padding = 25;
  const availableHeight = containerHeight - 2 * padding;
  const klineWidth = 40;
  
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
            x1={40}
            y1={y}
            x2={containerWidth - 20}
            y2={y}
            stroke="#e5e7eb"
            strokeWidth="1"
            strokeDasharray="2,2"
          />
          {/* 价格标签 */}
          <text
            x={35}
            y={y + 4}
            textAnchor="end"
            fontSize="10"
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
      <div className="text-lg font-medium text-gray-800">三根K线组合形态图</div>
      
      {/* K线图表 */}
      <div className="bg-white rounded-lg border-2 border-gray-200 shadow-lg p-4">
        <svg width={containerWidth} height={containerHeight + 20} className="overflow-visible">
          {/* 背景 */}
          <rect
            x={40}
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
          
          {/* 三根K线 */}
          {renderSingleKLine(day1, 90, 'day1', '第一天')}
          {renderSingleKLine(day2, 175, 'day2', '第二天')}
          {renderSingleKLine(day3, 260, 'day3', '第三天')}
          
          {/* 连接箭头 */}
          <defs>
            <marker
              id="arrowhead-day27"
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
            x1={115}
            y1={containerHeight / 2}
            x2={150}
            y2={containerHeight / 2}
            stroke="#6b7280"
            strokeWidth="2"
            markerEnd="url(#arrowhead-day27)"
          />
          <line
            x1={200}
            y1={containerHeight / 2}
            x2={235}
            y2={containerHeight / 2}
            stroke="#6b7280"
            strokeWidth="2"
            markerEnd="url(#arrowhead-day27)"
          />
        </svg>
      </div>
    </div>
  );
};

/**
 * 题目卡片组件
 */
const QuestionCard: React.FC<{
  question: QuizQuestion;
  onAnswer: (answer: number) => void;
  selectedAnswer: number | null;
  showResult: boolean;
}> = ({ question, onAnswer, selectedAnswer, showResult }) => {
  
  const getDifficultyColor = () => {
    switch (question.difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = () => {
    switch (question.type) {
      case 'pattern-recognition':
        return <BarChart3 className="h-4 w-4" />;
      case 'market-judgment':
        return <TrendingUp className="h-4 w-4" />;
      case 'operation-choice':
        return <Target className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            {getTypeIcon()}
            <span>
              {question.type === 'pattern-recognition' ? '形态识别' :
               question.type === 'market-judgment' ? '市场判断' : '操作选择'}
            </span>
          </CardTitle>
          <Badge className={getDifficultyColor()}>
            {question.difficulty === 'easy' ? '简单' :
             question.difficulty === 'medium' ? '中等' : '困难'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 题目 */}
        <div>
          <h3 className="text-lg font-semibold mb-4">{question.question}</h3>
          
          {/* K线图 */}
          <div className="mb-6">
            <ThreeKLineChart klineData={question.klineData} />
          </div>
        </div>

        {/* 选项 */}
        <div className="space-y-3">
          {question.options.map((option, index) => {
            let buttonVariant: "default" | "outline" | "destructive" | "secondary" = "outline";
            let buttonClass = "";
            
            if (showResult && selectedAnswer !== null) {
              if (index === question.correctAnswer) {
                buttonVariant = "default";
                buttonClass = "bg-green-600 hover:bg-green-700 text-white";
              } else if (index === selectedAnswer && index !== question.correctAnswer) {
                buttonVariant = "destructive";
              }
            } else if (selectedAnswer === index) {
              buttonVariant = "secondary";
            }

            return (
              <Button
                key={index}
                variant={buttonVariant}
                className={`w-full justify-start h-auto p-4 ${buttonClass}`}
                onClick={() => !showResult && onAnswer(index)}
                disabled={showResult}
              >
                <div className="flex items-center space-x-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option}</span>
                  {showResult && index === question.correctAnswer && (
                    <CheckCircle className="h-5 w-5 text-green-600 ml-auto" />
                  )}
                  {showResult && index === selectedAnswer && index !== question.correctAnswer && (
                    <XCircle className="h-5 w-5 text-red-600 ml-auto" />
                  )}
                </div>
              </Button>
            );
          })}
        </div>

        {/* 答案解析 */}
        {showResult && (
          <div className="space-y-4">
            <Alert>
              <Lightbulb className="h-4 w-4" />
              <AlertDescription>
                <strong>解析：</strong>{question.explanation}
              </AlertDescription>
            </Alert>
            
            <div>
              <h4 className="font-semibold mb-2 flex items-center">
                <Target className="h-4 w-4 mr-2 text-blue-600" />
                学习要点
              </h4>
              <ul className="space-y-1">
                {question.learningPoints.map((point, index) => (
                  <li key={index} className="flex items-start space-x-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span className="text-gray-700">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

/**
 * 结果统计组件
 */
const ResultSummary: React.FC<{
  answers: AnswerRecord[];
  questions: QuizQuestion[];
  onRestart: () => void;
}> = ({ answers, questions, onRestart }) => {
  const correctCount = answers.filter(a => a.isCorrect).length;
  const totalCount = answers.length;
  const accuracy = Math.round((correctCount / totalCount) * 100);
  const totalTime = answers.reduce((sum, a) => sum + a.timeSpent, 0);
  const avgTime = Math.round(totalTime / totalCount);

  const getGrade = () => {
    if (accuracy >= 90) return { grade: 'A+', color: 'text-green-600', message: '优秀！' };
    if (accuracy >= 80) return { grade: 'A', color: 'text-green-600', message: '良好！' };
    if (accuracy >= 70) return { grade: 'B', color: 'text-blue-600', message: '不错！' };
    if (accuracy >= 60) return { grade: 'C', color: 'text-yellow-600', message: '及格！' };
    return { grade: 'D', color: 'text-red-600', message: '需要加强！' };
  };

  const { grade, color, message } = getGrade();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Trophy className="h-5 w-5 text-yellow-600" />
          <span>练习结果</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 总体成绩 */}
        <div className="text-center space-y-4">
          <div className={`text-6xl font-bold ${color}`}>{grade}</div>
          <div className="text-xl font-semibold">{message}</div>
          <div className="text-gray-600">
            正确率：{correctCount}/{totalCount} ({accuracy}%)
          </div>
        </div>

        {/* 详细统计 */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{correctCount}</div>
            <div className="text-sm text-gray-600">答对题数</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{avgTime}s</div>
            <div className="text-sm text-gray-600">平均用时</div>
          </div>
        </div>

        {/* 进度条 */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span>正确率</span>
            <span>{accuracy}%</span>
          </div>
          <Progress value={accuracy} className="h-2" />
        </div>

        {/* 按难度统计 */}
        <div>
          <h4 className="font-semibold mb-3">按难度统计</h4>
          {['easy', 'medium', 'hard'].map(difficulty => {
            const difficultyQuestions = questions.filter(q => q.difficulty === difficulty);
            const difficultyAnswers = answers.filter(a => 
              questions.find(q => q.id === a.questionId)?.difficulty === difficulty
            );
            const difficultyCorrect = difficultyAnswers.filter(a => a.isCorrect).length;
            const difficultyTotal = difficultyAnswers.length;
            const difficultyAccuracy = difficultyTotal > 0 ? Math.round((difficultyCorrect / difficultyTotal) * 100) : 0;

            if (difficultyTotal === 0) return null;

            return (
              <div key={difficulty} className="flex items-center justify-between py-2">
                <span className="capitalize">
                  {difficulty === 'easy' ? '简单' : difficulty === 'medium' ? '中等' : '困难'}
                </span>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">
                    {difficultyCorrect}/{difficultyTotal}
                  </span>
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${difficultyAccuracy}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium w-10">{difficultyAccuracy}%</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 重新开始按钮 */}
        <Button onClick={onRestart} className="w-full" size="lg">
          <RotateCcw className="h-4 w-4 mr-2" />
          重新练习
        </Button>
      </CardContent>
    </Card>
  );
};

/**
 * 三根K线形态练习测验主组件
 */
const ThreeKLinePracticeQuiz: React.FC = () => {
  // 当前题目索引
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  // 用户答案记录
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  // 当前选择的答案
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  // 是否显示结果
  const [showResult, setShowResult] = useState(false);
  // 是否完成所有题目
  const [isCompleted, setIsCompleted] = useState(false);
  // 答题开始时间
  const [startTime, setStartTime] = useState<number>(Date.now());

  // 随机打乱题目顺序
  const shuffledQuestions = useMemo(() => {
    return [...quizQuestions].sort(() => Math.random() - 0.5);
  }, []);

  const currentQuestion = shuffledQuestions[currentQuestionIndex];

  /**
   * 处理答案选择
   */
  const handleAnswer = useCallback((answer: number) => {
    if (selectedAnswer !== null) return;
    
    setSelectedAnswer(answer);
    setShowResult(true);
    
    const timeSpent = Math.round((Date.now() - startTime) / 1000);
    const isCorrect = answer === currentQuestion.correctAnswer;
    
    const newAnswer: AnswerRecord = {
      questionId: currentQuestion.id,
      selectedAnswer: answer,
      isCorrect,
      timeSpent
    };
    
    setAnswers(prev => [...prev, newAnswer]);
  }, [selectedAnswer, startTime, currentQuestion]);

  /**
   * 下一题
   */
  const handleNext = useCallback(() => {
    if (currentQuestionIndex < shuffledQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
      setStartTime(Date.now());
    } else {
      setIsCompleted(true);
    }
  }, [currentQuestionIndex, shuffledQuestions.length]);

  /**
   * 重新开始
   */
  const handleRestart = useCallback(() => {
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setSelectedAnswer(null);
    setShowResult(false);
    setIsCompleted(false);
    setStartTime(Date.now());
  }, []);

  // 计算进度
  const progress = ((currentQuestionIndex + (showResult ? 1 : 0)) / shuffledQuestions.length) * 100;

  if (isCompleted) {
    return (
      <div className="w-full max-w-4xl mx-auto p-6">
        <ResultSummary 
          answers={answers}
          questions={shuffledQuestions}
          onRestart={handleRestart}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      {/* 标题和进度 */}
      <div className="space-y-4">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-gray-900">三根K线形态练习测验</h2>
          <p className="text-gray-600">
            通过实际练习巩固三根K线形态的识别和应用能力
          </p>
        </div>
        
        {/* 进度指示器 */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>进度</span>
            <span>{currentQuestionIndex + 1} / {shuffledQuestions.length}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* 题目卡片 */}
      <QuestionCard
        question={currentQuestion}
        onAnswer={handleAnswer}
        selectedAnswer={selectedAnswer}
        showResult={showResult}
      />

      {/* 操作按钮 */}
      {showResult && (
        <div className="flex justify-center">
          <Button onClick={handleNext} size="lg">
            {currentQuestionIndex < shuffledQuestions.length - 1 ? '下一题' : '查看结果'}
          </Button>
        </div>
      )}

      {/* 底部提示 */}
      <Alert>
        <Clock className="h-4 w-4" />
        <AlertDescription>
          <strong>答题提示：</strong>
          仔细观察K线图的形态特征，结合所学知识进行判断。每题都有详细的解析和学习要点。
        </AlertDescription>
      </Alert>
    </div>
  );
};

export default ThreeKLinePracticeQuiz;