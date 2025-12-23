/**
 * RSI实战练习组件
 * 
 * 功能说明：
 * - 提供RSI相关的互动练习题
 * - 包含计算题、判断题和案例分析题
 * - 实时反馈和详细解析
 * - 记录练习进度和成绩
 * 
 * 教学目标：
 * - 巩固RSI理论知识
 * - 提高实战应用能力
 * - 培养正确的分析思路
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  XCircle, 
  HelpCircle,
  RotateCcw,
  Trophy,
  BookOpen,
  Calculator,
  Target
} from 'lucide-react';

/**
 * 题目类型定义
 */
type QuestionType = 'calculation' | 'judgment' | 'case_analysis' | 'multiple_choice';

/**
 * 题目接口定义
 */
interface Question {
  id: number;
  type: QuestionType;
  title: string;
  description: string;
  question: string;
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
}

/**
 * 用户答案接口
 */
interface UserAnswer {
  questionId: number;
  answer: string | number;
  isCorrect: boolean;
  timeSpent: number;
}

/**
 * RSI实战练习主组件
 */
export const RSIPracticeQuiz: React.FC = () => {
  // 组件状态管理
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);

  /**
   * RSI练习题库
   */
  const questions: Question[] = [
    {
      id: 1,
      type: 'calculation',
      title: 'RSI计算练习',
      description: '根据给定的价格数据计算RSI值',
      question: '某股票7天的收盘价分别为：20.00, 20.50, 20.20, 21.00, 20.80, 21.50, 21.20元。请计算第7天的RSI值（保留1位小数）。',
      correctAnswer: 71.8,
      explanation: '计算步骤：1) 上涨幅度：0.50, 0.80, 0.70，平均0.33；2) 下跌幅度：0.30, 0.20, 0.30，平均0.13；3) RS = 0.33/0.13 = 2.54；4) RSI = 100 - (100/(1+2.54)) = 71.8',
      difficulty: 'medium',
      points: 15
    },
    {
      id: 2,
      type: 'judgment',
      title: '超买超卖判断',
      description: '判断RSI信号的正确性',
      question: 'RSI值为75，处于上升趋势中，成交量放大。此时应该立即卖出。',
      options: ['正确', '错误'],
      correctAnswer: '错误',
      explanation: '虽然RSI=75处于超买区，但在强势上升趋势中，股价可能继续上涨。应该结合趋势和成交量综合判断，不应机械化操作。',
      difficulty: 'easy',
      points: 10
    },
    {
      id: 3,
      type: 'multiple_choice',
      title: 'RSI参数设置',
      description: '选择合适的RSI参数',
      question: '对于短线交易者，最适合的RSI周期参数是？',
      options: ['6日', '14日', '21日', '30日'],
      correctAnswer: '6日',
      explanation: '短线交易需要更敏感的指标，6日RSI能够更快地反映价格变化，适合短线操作。14日是标准参数，21日和30日更适合中长线。',
      difficulty: 'easy',
      points: 10
    },
    {
      id: 4,
      type: 'case_analysis',
      title: '背离分析',
      description: '分析RSI背离现象',
      question: '某股票价格从25元涨到28元再涨到30元，对应的RSI分别为70、75、72。这种现象被称为什么？应该如何操作？',
      options: ['顶背离，考虑卖出', '底背离，考虑买入', '无背离，继续持有', '隐藏背离，加仓'],
      correctAnswer: '顶背离，考虑卖出',
      explanation: '价格连续创新高（25→28→30），但RSI未能创新高（70→75→72），形成顶背离。这预示上涨动能减弱，应考虑减仓或卖出。',
      difficulty: 'hard',
      points: 20
    },
    {
      id: 5,
      type: 'judgment',
      title: 'RSI应用原则',
      description: '判断RSI使用原则',
      question: 'RSI指标在所有市场环境下都同样有效。',
      options: ['正确', '错误'],
      correctAnswer: '错误',
      explanation: 'RSI在震荡市场中效果较好，但在强趋势市场中可能出现钝化现象。需要根据市场环境调整使用策略。',
      difficulty: 'medium',
      points: 12
    },
    {
      id: 6,
      type: 'calculation',
      title: 'RSI阈值计算',
      description: '计算自定义RSI阈值',
      question: '如果将RSI超买线设为75，超卖线设为25，那么中性区间的范围是多少？',
      correctAnswer: 50,
      explanation: '中性区间为25-75，范围是75-25=50。中性区间越大，信号越少但越可靠；中性区间越小，信号越多但可能增加假信号。',
      difficulty: 'easy',
      points: 8
    },
    {
      id: 7,
      type: 'case_analysis',
      title: '综合分析',
      description: '综合运用RSI知识',
      question: '某股票RSI从85降至30，用时2周，期间价格从40元跌至32元，成交量逐步放大。基于这些信息，最合理的操作是？',
      options: ['立即买入', '分批买入', '继续观望', '考虑卖出'],
      correctAnswer: '分批买入',
      explanation: 'RSI从强超买跌至超卖，价格大幅下跌，成交量放大表明有资金介入。但考虑到跌幅较大，应分批买入控制风险。',
      difficulty: 'hard',
      points: 25
    },
    {
      id: 8,
      type: 'multiple_choice',
      title: 'RSI钝化现象',
      description: '理解RSI钝化',
      question: 'RSI钝化现象最容易出现在什么市场环境中？',
      options: ['震荡市场', '强势上涨', '强势下跌', '横盘整理'],
      correctAnswer: '强势上涨',
      explanation: '在强势上涨或下跌的趋势市场中，RSI容易出现钝化，长期停留在超买或超卖区域，此时需要结合趋势分析。',
      difficulty: 'medium',
      points: 15
    }
  ];

  /**
   * 当前题目
   */
  const currentQuestion = questions[currentQuestionIndex];

  /**
   * 提交答案
   */
  const submitAnswer = () => {
    const timeSpent = Date.now() - startTime;
    let isCorrect = false;
    
    if (currentQuestion.type === 'calculation') {
      const userNum = parseFloat(currentAnswer);
      const correctNum = parseFloat(currentQuestion.correctAnswer.toString());
      isCorrect = Math.abs(userNum - correctNum) < 0.1;
    } else {
      isCorrect = currentAnswer === currentQuestion.correctAnswer;
    }
    
    const userAnswer: UserAnswer = {
      questionId: currentQuestion.id,
      answer: currentAnswer,
      isCorrect,
      timeSpent
    };
    
    setUserAnswers([...userAnswers, userAnswer]);
    setShowResult(true);
    setShowExplanation(true);
  };

  /**
   * 下一题
   */
  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setCurrentAnswer('');
      setShowResult(false);
      setShowExplanation(false);
      setStartTime(Date.now());
    } else {
      setQuizCompleted(true);
    }
  };

  /**
   * 重新开始
   */
  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setCurrentAnswer('');
    setShowResult(false);
    setShowExplanation(false);
    setQuizCompleted(false);
    setStartTime(Date.now());
  };

  /**
   * 计算总分
   */
  const calculateScore = () => {
    const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
    const earnedPoints = userAnswers.reduce((sum, answer) => {
      const question = questions.find(q => q.id === answer.questionId);
      return sum + (answer.isCorrect ? (question?.points || 0) : 0);
    }, 0);
    
    return {
      earned: earnedPoints,
      total: totalPoints,
      percentage: Math.round((earnedPoints / totalPoints) * 100)
    };
  };

  /**
   * 获取难度颜色
   */
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'default';
      case 'medium': return 'secondary';
      case 'hard': return 'destructive';
      default: return 'default';
    }
  };

  /**
   * 获取成绩等级
   */
  const getGradeLevel = (percentage: number) => {
    if (percentage >= 90) return { grade: 'A+', color: 'text-green-600', message: '优秀！RSI掌握得很好！' };
    if (percentage >= 80) return { grade: 'A', color: 'text-green-500', message: '良好！继续保持！' };
    if (percentage >= 70) return { grade: 'B', color: 'text-blue-500', message: '不错！还有提升空间！' };
    if (percentage >= 60) return { grade: 'C', color: 'text-yellow-500', message: '及格！需要多加练习！' };
    return { grade: 'D', color: 'text-red-500', message: '需要重新学习RSI知识！' };
  };

  // 如果测验完成，显示结果页面
  if (quizCompleted) {
    const score = calculateScore();
    const gradeInfo = getGradeLevel(score.percentage);
    
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            RSI练习完成
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="text-center space-y-4">
            <div className="text-6xl font-bold text-primary">
              {score.percentage}%
            </div>
            <div className={`text-2xl font-semibold ${gradeInfo.color}`}>
              {gradeInfo.grade}
            </div>
            <p className="text-lg text-muted-foreground">
              {gradeInfo.message}
            </p>
            <div className="text-sm text-muted-foreground">
              得分：{score.earned} / {score.total} 分
            </div>
          </div>
          
          <Separator />
          
          <div className="space-y-3">
            <h4 className="font-semibold">答题详情</h4>
            {questions.map((question, index) => {
              const userAnswer = userAnswers.find(a => a.questionId === question.id);
              return (
                <div key={question.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    {userAnswer?.isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <div>
                      <div className="font-medium">第{index + 1}题</div>
                      <div className="text-sm text-muted-foreground">{question.title}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant={getDifficultyColor(question.difficulty)}>
                      {question.difficulty === 'easy' && '简单'}
                      {question.difficulty === 'medium' && '中等'}
                      {question.difficulty === 'hard' && '困难'}
                    </Badge>
                    <div className="text-sm text-muted-foreground mt-1">
                      {userAnswer?.isCorrect ? question.points : 0} / {question.points} 分
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          
          <Button onClick={restartQuiz} className="w-full">
            <RotateCcw className="h-4 w-4 mr-2" />
            重新练习
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          RSI实战练习
        </CardTitle>
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            第 {currentQuestionIndex + 1} 题 / 共 {questions.length} 题
          </p>
          <Badge variant={getDifficultyColor(currentQuestion.difficulty)}>
            {currentQuestion.difficulty === 'easy' && '简单'}
            {currentQuestion.difficulty === 'medium' && '中等'}
            {currentQuestion.difficulty === 'hard' && '困难'}
          </Badge>
        </div>
        <Progress value={(currentQuestionIndex / questions.length) * 100} className="w-full" />
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 题目信息 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            {currentQuestion.type === 'calculation' && <Calculator className="h-5 w-5" />}
            {currentQuestion.type === 'judgment' && <HelpCircle className="h-5 w-5" />}
            {currentQuestion.type === 'case_analysis' && <Target className="h-5 w-5" />}
            {currentQuestion.type === 'multiple_choice' && <CheckCircle className="h-5 w-5" />}
            <h3 className="text-lg font-semibold">{currentQuestion.title}</h3>
          </div>
          
          <p className="text-sm text-muted-foreground">
            {currentQuestion.description}
          </p>
          
          <div className="p-4 bg-muted rounded-lg">
            <p className="font-medium">{currentQuestion.question}</p>
          </div>
        </div>

        {/* 答题区域 */}
        <div className="space-y-4">
          {currentQuestion.options ? (
            <div className="space-y-2">
              {currentQuestion.options.map((option, index) => (
                <Button
                  key={index}
                  variant={currentAnswer === option ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => setCurrentAnswer(option)}
                  disabled={showResult}
                >
                  {String.fromCharCode(65 + index)}. {option}
                </Button>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="answer">您的答案</Label>
              <Input
                id="answer"
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder={currentQuestion.type === 'calculation' ? '请输入数值' : '请输入您的答案'}
                disabled={showResult}
              />
            </div>
          )}
          
          {!showResult ? (
            <Button 
              onClick={submitAnswer} 
              disabled={!currentAnswer}
              className="w-full"
            >
              提交答案
            </Button>
          ) : (
            <div className="space-y-4">
              {/* 答题结果 */}
              <div className={`p-4 rounded-lg ${userAnswers[userAnswers.length - 1]?.isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <div className="flex items-center gap-2 mb-2">
                  {userAnswers[userAnswers.length - 1]?.isCorrect ? (
                    <>
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-semibold text-green-600">回答正确！</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 text-red-600" />
                      <span className="font-semibold text-red-600">回答错误</span>
                    </>
                  )}
                  <span className="text-sm text-muted-foreground">
                    (+{userAnswers[userAnswers.length - 1]?.isCorrect ? currentQuestion.points : 0} 分)
                  </span>
                </div>
                
                {!userAnswers[userAnswers.length - 1]?.isCorrect && (
                  <p className="text-sm">
                    正确答案：{currentQuestion.correctAnswer}
                  </p>
                )}
              </div>
              
              {/* 解析 */}
              {showExplanation && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-900 mb-2">解析</h4>
                  <p className="text-sm text-blue-800">{currentQuestion.explanation}</p>
                </div>
              )}
              
              <Button onClick={nextQuestion} className="w-full">
                {currentQuestionIndex < questions.length - 1 ? '下一题' : '查看结果'}
              </Button>
            </div>
          )}
        </div>

        {/* 进度信息 */}
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>已完成：{userAnswers.length} / {questions.length}</span>
          <span>本题分值：{currentQuestion.points} 分</span>
        </div>
      </CardContent>
    </Card>
  );
};