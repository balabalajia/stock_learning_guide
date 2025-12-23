/**
 * VolumePracticeQuiz - 成交量实战练习组件
 * 
 * 功能说明：
 * - 提供成交量分析的实战练习题
 * - 涵盖量价关系判断、形态识别等练习
 * - 实时反馈和详细解析
 * - 进度跟踪和成绩统计
 * 
 * 教学目标：
 * - 巩固成交量分析理论知识
 * - 提高实战分析能力
 * - 培养正确的投资思维
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  CheckCircle, 
  XCircle, 
  RotateCcw,
  Trophy,
  Target,
  Brain,
  TrendingUp
} from 'lucide-react';

/**
 * 练习题接口
 */
interface QuizQuestion {
  id: number;
  type: 'volume_price' | 'pattern' | 'obv' | 'strategy';
  question: string;
  scenario: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
}

/**
 * 答题记录接口
 */
interface QuizAnswer {
  questionId: number;
  selectedAnswer: number;
  isCorrect: boolean;
  timeSpent: number;
}

/**
 * 练习题库
 */
const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    type: 'volume_price',
    question: '某股票今日成交量比昨日增加120%，股价上涨3.5%，这属于什么量价关系？',
    scenario: '股票代码：000001，昨日收盘价：10.00元，成交量：100万股；今日收盘价：10.35元，成交量：220万股',
    options: [
      '量增价涨（健康上涨）',
      '量增价跌（恐慌下跌）',
      '量缩价涨（无量上涨）',
      '量平价涨（动能不足）'
    ],
    correctAnswer: 0,
    explanation: '成交量大幅增加120%，股价上涨3.5%，这是典型的量增价涨模式，表明买盘积极，上涨动能充足，属于健康的上涨形态。',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 2,
    type: 'pattern',
    question: '某股票在底部区域连续缩量下跌后，突然出现放量上涨，这种形态的市场意义是什么？',
    scenario: '该股票前期在8-9元区间震荡，近期跌至7.5元附近，成交量持续萎缩。今日放量上涨至8.2元，成交量比前期平均量增加180%。',
    options: [
      '主力出货，应该卖出',
      '底部放量，可能是资金进场信号',
      '反弹无量，上涨不可持续',
      '高位放量，风险较大'
    ],
    correctAnswer: 1,
    explanation: '在底部区域出现放量上涨，通常是资金开始进场的信号，表明抛压减轻，可能确认底部。这是一个相对积极的信号，但需要后续确认。',
    difficulty: 'medium',
    points: 15
  },
  {
    id: 3,
    type: 'obv',
    question: '某股票价格创新高，但OBV指标未能创新高，这种现象称为什么？应该如何操作？',
    scenario: '股票从10元涨至15元创新高，但OBV指标在股价12元时达到峰值后开始下降，目前OBV值低于前期高点。',
    options: [
      '底背离，买入信号',
      '顶背离，卖出信号',
      '同步上涨，继续持有',
      '正常现象，无需关注'
    ],
    correctAnswer: 1,
    explanation: '股价创新高但OBV未创新高，这是典型的顶背离现象。表明虽然价格上涨，但成交量能量不足，上涨动能减弱，可能出现回调，应考虑减仓或止盈。',
    difficulty: 'hard',
    points: 20
  },
  {
    id: 4,
    type: 'strategy',
    question: '在震荡市场中，如何利用成交量信息制定交易策略？',
    scenario: '某股票在10-12元区间震荡3个月，期间成交量时大时小，没有明显的突破信号。',
    options: [
      '忽略成交量，按技术形态操作',
      '等待放量突破震荡区间再操作',
      '在缩量时买入，放量时卖出',
      '成交量对震荡市场没有指导意义'
    ],
    correctAnswer: 1,
    explanation: '在震荡市场中，应该耐心等待放量突破。只有伴随明显放量的突破才更可靠，无量突破往往是假突破。成交量是确认突破有效性的重要指标。',
    difficulty: 'medium',
    points: 15
  },
  {
    id: 5,
    type: 'volume_price',
    question: '某股票连续三天缩量下跌，今日继续下跌但成交量进一步萎缩，这种情况说明什么？',
    scenario: '股票从11元跌至9.5元，前三日成交量分别为80万、60万、40万股，今日跌至9.2元，成交量仅30万股。',
    options: [
      '下跌动能强劲，继续看跌',
      '抛压减轻，可能接近底部',
      '主力洗盘，后市看涨',
      '成交量太小，无参考价值'
    ],
    correctAnswer: 1,
    explanation: '连续缩量下跌表明抛压逐渐减轻，特别是成交量进一步萎缩，说明愿意卖出的人越来越少，可能接近底部区域。这时应该关注后续是否出现放量企稳信号。',
    difficulty: 'medium',
    points: 15
  },
  {
    id: 6,
    type: 'pattern',
    question: '某股票突破重要阻力位时成交量如何变化才能确认突破有效？',
    scenario: '股票在12元附近有重要阻力位，多次冲击未果。今日股价突破至12.3元。',
    options: [
      '成交量无需放大，价格突破即可',
      '成交量应该比平时放大1.5-2倍以上',
      '成交量应该萎缩，表明阻力减小',
      '成交量变化不重要，关键看收盘价'
    ],
    correctAnswer: 1,
    explanation: '有效的突破通常需要伴随明显的放量，一般要求成交量比平时放大1.5-2倍以上。这表明有足够的资金推动突破，突破的可靠性更高。无量突破往往是假突破。',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 7,
    type: 'obv',
    question: 'OBV指标的计算原理是什么？',
    scenario: '某股票连续5日的收盘价分别为：10.00、10.20、10.15、10.30、10.25元，对应成交量为：100、120、80、150、90万股。',
    options: [
      '只考虑成交量大小，不考虑价格变化',
      '收盘价上涨时加上成交量，下跌时减去成交量',
      '成交量乘以价格变化幅度',
      '成交量除以价格得出比值'
    ],
    correctAnswer: 1,
    explanation: 'OBV指标的核心是：当日收盘价高于前日时，OBV加上当日成交量；当日收盘价低于前日时，OBV减去当日成交量；收盘价持平时，OBV不变。这样可以反映资金流向。',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 8,
    type: 'strategy',
    question: '在牛市中，如何利用成交量信息优化买卖时机？',
    scenario: '当前处于牛市环境，大盘持续上涨，个股普遍表现良好。',
    options: [
      '牛市中成交量不重要，只要买入即可',
      '在缩量回调时买入，放量上涨时适当减仓',
      '追涨杀跌，跟随成交量变化操作',
      '忽略成交量，只看价格趋势'
    ],
    correctAnswer: 1,
    explanation: '即使在牛市中，成交量仍然重要。理想的操作是在缩量回调时买入（抛压轻），在放量上涨时适当减仓获利（可能是阶段性高点）。这样可以优化买卖时机，提高收益率。',
    difficulty: 'hard',
    points: 20
  }
];

/**
 * 成交量实战练习主组件
 */
export const VolumePracticeQuiz: React.FC = () => {
  // 状态管理
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());

  // 当前题目
  const currentQuestion = QUIZ_QUESTIONS[currentQuestionIndex];

  /**
   * 计算总分和正确率
   */
  const quizStats = useMemo(() => {
    const totalQuestions = answers.length;
    const correctAnswers = answers.filter(a => a.isCorrect).length;
    const totalPoints = answers.reduce((sum, a) => {
      const question = QUIZ_QUESTIONS.find(q => q.id === a.questionId);
      return sum + (a.isCorrect ? (question?.points || 0) : 0);
    }, 0);
    const maxPoints = QUIZ_QUESTIONS.reduce((sum, q) => sum + q.points, 0);
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    const totalTime = answers.reduce((sum, a) => sum + a.timeSpent, 0);

    return {
      totalQuestions,
      correctAnswers,
      totalPoints,
      maxPoints,
      accuracy,
      totalTime
    };
  }, [answers]);

  /**
   * 提交答案
   */
  const submitAnswer = useCallback(() => {
    if (selectedAnswer === null) return;

    const timeSpent = Date.now() - questionStartTime;
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

    const newAnswer: QuizAnswer = {
      questionId: currentQuestion.id,
      selectedAnswer,
      isCorrect,
      timeSpent
    };

    setAnswers(prev => [...prev, newAnswer]);
    setShowExplanation(true);
  }, [selectedAnswer, currentQuestion, questionStartTime]);

  /**
   * 下一题
   */
  const nextQuestion = useCallback(() => {
    if (currentQuestionIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setQuestionStartTime(Date.now());
    } else {
      setQuizCompleted(true);
    }
  }, [currentQuestionIndex]);

  /**
   * 重新开始
   */
  const restartQuiz = useCallback(() => {
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setQuizCompleted(false);
    setStartTime(Date.now());
    setQuestionStartTime(Date.now());
  }, []);

  /**
   * 获取难度颜色
   */
  const getDifficultyColor = useCallback((difficulty: QuizQuestion['difficulty']): string => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
    }
  }, []);

  /**
   * 获取题型名称
   */
  const getTypeName = useCallback((type: QuizQuestion['type']): string => {
    switch (type) {
      case 'volume_price': return '量价关系';
      case 'pattern': return '形态识别';
      case 'obv': return 'OBV指标';
      case 'strategy': return '策略应用';
    }
  }, []);

  /**
   * 获取成绩等级
   */
  const getGradeLevel = useCallback((accuracy: number): { level: string; color: string; description: string } => {
    if (accuracy >= 90) return { level: 'A+', color: 'text-green-600', description: '优秀' };
    if (accuracy >= 80) return { level: 'A', color: 'text-green-600', description: '良好' };
    if (accuracy >= 70) return { level: 'B', color: 'text-blue-600', description: '中等' };
    if (accuracy >= 60) return { level: 'C', color: 'text-yellow-600', description: '及格' };
    return { level: 'D', color: 'text-red-600', description: '需要加强' };
  }, []);

  if (quizCompleted) {
    const grade = getGradeLevel(quizStats.accuracy);
    
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            练习完成
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className={`text-6xl font-bold ${grade.color} mb-2`}>
              {grade.level}
            </div>
            <div className="text-xl font-semibold mb-1">{grade.description}</div>
            <div className="text-muted-foreground">
              正确率: {quizStats.accuracy.toFixed(1)}%
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{quizStats.correctAnswers}</div>
              <div className="text-sm text-muted-foreground">答对题数</div>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-green-600">{quizStats.totalPoints}</div>
              <div className="text-sm text-muted-foreground">获得分数</div>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{Math.round(quizStats.totalTime / 1000)}s</div>
              <div className="text-sm text-muted-foreground">总用时</div>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{QUIZ_QUESTIONS.length}</div>
              <div className="text-sm text-muted-foreground">总题数</div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold">答题详情</h4>
            {answers.map((answer, index) => {
              const question = QUIZ_QUESTIONS.find(q => q.id === answer.questionId);
              if (!question) return null;
              
              return (
                <div key={answer.questionId} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {answer.isCorrect ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <div>
                      <div className="font-medium">第{index + 1}题</div>
                      <div className="text-sm text-muted-foreground">{getTypeName(question.type)}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">
                      {answer.isCorrect ? `+${question.points}分` : '0分'}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {Math.round(answer.timeSpent / 1000)}秒
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            <Button onClick={restartQuiz} className="flex-1">
              <RotateCcw className="h-4 w-4 mr-2" />
              重新练习
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          成交量分析实战练习
        </CardTitle>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="outline">
              第 {currentQuestionIndex + 1} / {QUIZ_QUESTIONS.length} 题
            </Badge>
            <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
              {currentQuestion.difficulty === 'easy' ? '简单' : 
               currentQuestion.difficulty === 'medium' ? '中等' : '困难'}
            </Badge>
            <Badge variant="secondary">
              {getTypeName(currentQuestion.type)}
            </Badge>
            <Badge variant="outline">
              {currentQuestion.points}分
            </Badge>
          </div>
          <Progress 
            value={(currentQuestionIndex / QUIZ_QUESTIONS.length) * 100} 
            className="w-32"
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold mb-2">{currentQuestion.question}</h3>
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-medium mb-2">情景描述：</h4>
              <p className="text-sm">{currentQuestion.scenario}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium">请选择正确答案：</h4>
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => !showExplanation && setSelectedAnswer(index)}
                disabled={showExplanation}
                className={`w-full p-4 text-left border rounded-lg transition-colors ${
                  selectedAnswer === index
                    ? showExplanation
                      ? index === currentQuestion.correctAnswer
                        ? 'border-green-500 bg-green-50'
                        : 'border-red-500 bg-red-50'
                      : 'border-primary bg-primary/5'
                    : showExplanation && index === currentQuestion.correctAnswer
                    ? 'border-green-500 bg-green-50'
                    : 'border-border hover:border-primary/50'
                } ${showExplanation ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-medium ${
                    selectedAnswer === index
                      ? showExplanation
                        ? index === currentQuestion.correctAnswer
                          ? 'border-green-500 bg-green-500 text-white'
                          : 'border-red-500 bg-red-500 text-white'
                        : 'border-primary bg-primary text-white'
                      : showExplanation && index === currentQuestion.correctAnswer
                      ? 'border-green-500 bg-green-500 text-white'
                      : 'border-gray-300'
                  }`}>
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span>{option}</span>
                  {showExplanation && index === currentQuestion.correctAnswer && (
                    <CheckCircle className="h-5 w-5 text-green-600 ml-auto" />
                  )}
                  {showExplanation && selectedAnswer === index && index !== currentQuestion.correctAnswer && (
                    <XCircle className="h-5 w-5 text-red-600 ml-auto" />
                  )}
                </div>
              </button>
            ))}
          </div>

          {showExplanation && (
            <Alert>
              <Brain className="h-4 w-4" />
              <AlertDescription>
                <strong>解析：</strong>{currentQuestion.explanation}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            {!showExplanation ? (
              <Button 
                onClick={submitAnswer} 
                disabled={selectedAnswer === null}
                className="flex-1"
              >
                <Target className="h-4 w-4 mr-2" />
                提交答案
              </Button>
            ) : (
              <Button onClick={nextQuestion} className="flex-1">
                {currentQuestionIndex < QUIZ_QUESTIONS.length - 1 ? (
                  <>
                    <TrendingUp className="h-4 w-4 mr-2" />
                    下一题
                  </>
                ) : (
                  <>
                    <Trophy className="h-4 w-4 mr-2" />
                    查看成绩
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};