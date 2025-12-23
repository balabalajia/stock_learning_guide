/**
 * K线形态练习器组件
 * 提供互动练习题，帮助用户掌握K线形态识别技能
 * 包含多种练习模式和详细的答案解析
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { 
  CheckCircle, 
  XCircle, 
  RotateCcw, 
  Trophy, 
  Target,
  BookOpen,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';

/**
 * 练习题数据接口
 */
interface PracticeQuestion {
  id: number;
  open: number;
  high: number;
  low: number;
  close: number;
  trend: 'up' | 'down' | 'sideways'; // 前期趋势
  correctAnswer: string;
  explanation: string;
  options: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  marketContext: string;
}

/**
 * 答题结果接口
 */
interface QuizResult {
  questionId: number;
  userAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
}

/**
 * 练习题数据库
 */
const practiceQuestions: PracticeQuestion[] = [
  {
    id: 1,
    open: 10.20,
    high: 11.50,
    low: 10.15,
    close: 11.40,
    trend: 'down',
    correctAnswer: '大阳线',
    explanation: '实体较长的阳线，收盘价接近最高价，在下跌趋势后出现，是强烈的看涨信号。',
    options: ['大阳线', '普通阳线', '锤子线', '流星线'],
    difficulty: 'easy',
    marketContext: '该股票经过连续下跌后出现此K线'
  },
  {
    id: 2,
    open: 15.60,
    high: 16.00,
    low: 14.50,
    close: 15.95,
    trend: 'down',
    correctAnswer: '锤子线',
    explanation: '实体较小，下影线很长，出现在下跌趋势中，表示下方有强力支撑，可能是底部反转信号。',
    options: ['锤子线', '上吊线', '十字星', '纺锤线'],
    difficulty: 'medium',
    marketContext: '股价从18元跌至14元后出现此形态'
  },
  {
    id: 3,
    open: 22.50,
    high: 24.80,
    low: 22.40,
    close: 22.90,
    trend: 'up',
    correctAnswer: '流星线',
    explanation: '实体较小，上影线很长，出现在上涨趋势中，表示上方阻力强劲，可能是顶部反转信号。',
    options: ['流星线', '锤子线', '大阳线', '纺锤线'],
    difficulty: 'medium',
    marketContext: '股价从18元涨至22元后出现此形态'
  },
  {
    id: 4,
    open: 8.50,
    high: 8.55,
    low: 8.45,
    close: 8.50,
    trend: 'sideways',
    correctAnswer: '十字星',
    explanation: '开盘价与收盘价非常接近，实体很小，表示多空力量平衡，可能是变盘信号。',
    options: ['十字星', '纺锤线', '普通阳线', '大阳线'],
    difficulty: 'easy',
    marketContext: '股价在8.3-8.7元区间震荡两周'
  },
  {
    id: 5,
    open: 12.80,
    high: 13.30,
    low: 12.40,
    close: 12.85,
    trend: 'sideways',
    correctAnswer: '纺锤线',
    explanation: '实体很小，上下影线都比较长，表示多空争夺激烈但势均力敌，市场方向不明。',
    options: ['纺锤线', '十字星', '锤子线', '流星线'],
    difficulty: 'hard',
    marketContext: '股价在重要整数关口附近反复争夺'
  },
  {
    id: 6,
    open: 20.00,
    high: 20.10,
    low: 18.50,
    close: 18.80,
    trend: 'up',
    correctAnswer: '上吊线',
    explanation: '形态类似锤子线但出现在上涨趋势中，下影线长表示下方曾有支撑，但收盘价偏低，警示顶部风险。',
    options: ['上吊线', '锤子线', '大阴线', '流星线'],
    difficulty: 'hard',
    marketContext: '股价连续上涨后在高位出现此形态'
  }
];

/**
 * K线形态练习器主组件
 */
export const KLinePracticeQuiz: React.FC = () => {
  // 状态管理
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [isQuizCompleted, setIsQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = practiceQuestions[currentQuestionIndex];
  const totalQuestions = practiceQuestions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  /**
   * 重置练习
   */
  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setShowResult(false);
    setQuizResults([]);
    setStartTime(Date.now());
    setIsQuizCompleted(false);
    setScore(0);
  };

  /**
   * 处理答案选择
   */
  const handleAnswerSelect = (answer: string) => {
    if (!showResult) {
      setSelectedAnswer(answer);
    }
  };

  /**
   * 提交答案
   */
  const submitAnswer = () => {
    if (!selectedAnswer) return;

    const timeSpent = Date.now() - startTime;
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;
    
    const result: QuizResult = {
      questionId: currentQuestion.id,
      userAnswer: selectedAnswer,
      isCorrect,
      timeSpent
    };

    setQuizResults(prev => [...prev, result]);
    setShowResult(true);
    
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };

  /**
   * 下一题
   */
  const nextQuestion = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer('');
      setShowResult(false);
      setStartTime(Date.now());
    } else {
      setIsQuizCompleted(true);
    }
  };

  /**
   * 渲染K线可视化
   * 修复实体和影线连接问题，确保无缝显示
   */
  const renderKLineVisualization = (question: PracticeQuestion) => {
    const { open, high, low, close } = question;
    const isRed = close > open;
    const bodyTop = Math.max(open, close);
    const bodyBottom = Math.min(open, close);
    const range = high - low;
    const bodyHeight = Math.abs(close - open);
    
    // K线容器总高度（像素）
    const containerHeight = 120;
    const padding = 8;
    const availableHeight = containerHeight - 2 * padding;
    
    // 计算各部分的像素高度
    const upperShadowPixels = range > 0 ? ((high - bodyTop) / range) * availableHeight : 0;
    const bodyPixels = range > 0 ? (bodyHeight / range) * availableHeight : 4;
    const lowerShadowPixels = range > 0 ? ((bodyBottom - low) / range) * availableHeight : 0;
    
    // 确保最小高度
    const minBodyHeight = 3;
    const actualBodyHeight = Math.max(bodyPixels, minBodyHeight);
    
    // 计算精确位置（从上到下）
    const upperShadowTop = padding;
    const bodyTop_px = upperShadowTop + upperShadowPixels;
    const lowerShadowTop = bodyTop_px + actualBodyHeight;

    return (
      <div className="flex flex-col items-center space-y-3">
        <div className="text-sm text-muted-foreground font-medium">K线形态图</div>
        <div 
          className="relative bg-gradient-to-b from-gray-50 to-gray-100 rounded-lg border-2 border-gray-200 shadow-sm"
          style={{ width: '64px', height: `${containerHeight}px` }}
        >
          {/* 完整的影线（从最高到最低） */}
          <div 
            className="absolute left-1/2 transform -translate-x-1/2 w-0.5 bg-gray-800 shadow-sm"
            style={{
              top: `${upperShadowTop}px`,
              height: `${upperShadowPixels + actualBodyHeight + lowerShadowPixels}px`
            }}
          />
          
          {/* 实体部分 */}
          <div 
            className={`absolute left-1/2 transform -translate-x-1/2 w-8 ${
              isRed ? 'bg-red-500' : 'bg-green-500'
            } border`}
            style={{
              top: `${bodyTop_px}px`,
              height: `${actualBodyHeight}px`
            }}
          />
          
          {/* 价格标记点 */}
          <div className="absolute right-1 top-1 w-1 h-1 bg-blue-400 rounded-full" title={`最高: ${high}`} />
          <div className="absolute right-1 bottom-1 w-1 h-1 bg-blue-400 rounded-full" title={`最低: ${low}`} />
        </div>
        
        {/* 价格信息面板 */}
        <div className="bg-white rounded-lg border p-3 shadow-sm">
          <div className="text-xs space-y-1.5 text-center">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">最高:</span>
              <span className="font-medium text-blue-600">{high}</span>
            </div>
            <div className="flex justify-between items-center space-x-4">
              <div className="flex flex-col">
                <span className="text-gray-500">开盘</span>
                <span className={`font-medium ${isRed ? 'text-red-600' : 'text-green-600'}`}>
                  {open}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-gray-500">收盘</span>
                <span className={`font-medium ${isRed ? 'text-red-600' : 'text-green-600'}`}>
                  {close}
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">最低:</span>
              <span className="font-medium text-blue-600">{low}</span>
            </div>
            <div className="pt-1 border-t">
              <span className="text-xs text-gray-400">
                涨跌: {isRed ? '+' : ''}{(close - open).toFixed(2)}
              </span>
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
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'sideways': return <Minus className="h-4 w-4 text-yellow-600" />;
      default: return null;
    }
  };

  // 如果练习完成，显示结果总结
  if (isQuizCompleted) {
    const accuracy = (score / totalQuestions) * 100;
    const totalTime = quizResults.reduce((sum, result) => sum + result.timeSpent, 0);
    const avgTime = totalTime / totalQuestions / 1000; // 转换为秒

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            练习完成！
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 成绩总结 */}
          <div className="text-center space-y-4">
            <div className="text-3xl font-bold text-primary">
              {score}/{totalQuestions}
            </div>
            <div className="text-lg text-muted-foreground">
              正确率: {accuracy.toFixed(1)}%
            </div>
            <div className="text-sm text-muted-foreground">
              平均用时: {avgTime.toFixed(1)}秒/题
            </div>
          </div>

          {/* 成绩评价 */}
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              {accuracy >= 90 ? '优秀！您已经很好地掌握了K线形态识别技能。' :
               accuracy >= 70 ? '良好！继续练习可以进一步提高识别准确率。' :
               accuracy >= 60 ? '及格！建议重新学习相关理论知识后再次练习。' :
               '需要加强！请仔细复习K线形态的基础知识。'}
            </AlertDescription>
          </Alert>

          {/* 详细结果 */}
          <div className="space-y-3">
            <h4 className="font-medium">详细结果</h4>
            {quizResults.map((result, index) => {
              const question = practiceQuestions.find(q => q.id === result.questionId);
              return (
                <div key={result.questionId} className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center gap-3">
                    {result.isCorrect ? 
                      <CheckCircle className="h-4 w-4 text-green-600" /> :
                      <XCircle className="h-4 w-4 text-red-600" />
                    }
                    <span className="text-sm">第{index + 1}题</span>
                    <Badge className={getDifficultyColor(question?.difficulty || 'easy')}>
                      {question?.difficulty === 'easy' ? '简单' : 
                       question?.difficulty === 'medium' ? '中等' : '困难'}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {(result.timeSpent / 1000).toFixed(1)}秒
                  </div>
                </div>
              );
            })}
          </div>

          <Button onClick={resetQuiz} className="w-full">
            <RotateCcw className="mr-2 h-4 w-4" />
            重新练习
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 进度条 */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>练习进度</span>
              <span>{currentQuestionIndex + 1}/{totalQuestions}</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* 题目卡片 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              第{currentQuestionIndex + 1}题
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
                {currentQuestion.difficulty === 'easy' ? '简单' : 
                 currentQuestion.difficulty === 'medium' ? '中等' : '困难'}
              </Badge>
              {getTrendIcon(currentQuestion.trend)}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 市场背景 */}
          <Alert>
            <BookOpen className="h-4 w-4" />
            <AlertDescription>
              <strong>市场背景：</strong>{currentQuestion.marketContext}
            </AlertDescription>
          </Alert>

          {/* K线图和数据 */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium">K线数据</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex justify-between">
                  <span>开盘价:</span>
                  <span className="font-mono">{currentQuestion.open}</span>
                </div>
                <div className="flex justify-between">
                  <span>最高价:</span>
                  <span className="font-mono">{currentQuestion.high}</span>
                </div>
                <div className="flex justify-between">
                  <span>最低价:</span>
                  <span className="font-mono">{currentQuestion.low}</span>
                </div>
                <div className="flex justify-between">
                  <span>收盘价:</span>
                  <span className="font-mono">{currentQuestion.close}</span>
                </div>
              </div>
            </div>
            
            <div className="flex justify-center">
              {renderKLineVisualization(currentQuestion)}
            </div>
          </div>

          <Separator />

          {/* 题目 */}
          <div>
            <h4 className="font-medium mb-3">请识别这根K线的形态类型：</h4>
            <div className="grid grid-cols-2 gap-3">
              {currentQuestion.options.map((option) => (
                <Button
                  key={option}
                  variant={selectedAnswer === option ? "default" : "outline"}
                  className="h-auto p-3 text-left justify-start"
                  onClick={() => handleAnswerSelect(option)}
                  disabled={showResult}
                >
                  {option}
                </Button>
              ))}
            </div>
          </div>

          {/* 答案解析 */}
          {showResult && (
            <Alert className={selectedAnswer === currentQuestion.correctAnswer ? 
              "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
              {selectedAnswer === currentQuestion.correctAnswer ? 
                <CheckCircle className="h-4 w-4 text-green-600" /> :
                <XCircle className="h-4 w-4 text-red-600" />
              }
              <AlertDescription>
                <div className="space-y-2">
                  <div>
                    <strong>正确答案：</strong>{currentQuestion.correctAnswer}
                  </div>
                  <div>
                    <strong>解析：</strong>{currentQuestion.explanation}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* 操作按钮 */}
          <div className="flex gap-3">
            {!showResult ? (
              <Button 
                onClick={submitAnswer} 
                disabled={!selectedAnswer}
                className="flex-1"
              >
                提交答案
              </Button>
            ) : (
              <Button onClick={nextQuestion} className="flex-1">
                {currentQuestionIndex < totalQuestions - 1 ? '下一题' : '查看结果'}
              </Button>
            )}
            
            <Button variant="outline" onClick={resetQuiz}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};