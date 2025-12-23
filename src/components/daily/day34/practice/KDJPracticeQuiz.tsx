/**
 * KDJPracticeQuiz - KDJ实战练习组件
 * 
 * 功能说明：
 * - 提供KDJ指标相关的交互式练习题
 * - 包含计算题、信号识别题、实战分析题
 * - 支持即时反馈和详细解析
 * - 提供进度跟踪和成绩统计
 * 
 * 教学目标：
 * - 巩固KDJ指标的理论知识
 * - 提高实际应用能力
 * - 培养正确的分析思维
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  Calculator
} from 'lucide-react';

/**
 * 题目类型枚举
 */
type QuestionType = 'calculation' | 'signal_recognition' | 'analysis' | 'strategy';

/**
 * 题目接口
 */
interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description: string;
  content: string;
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  hints?: string[];
}

/**
 * 用户答案接口
 */
interface UserAnswer {
  questionId: string;
  answer: string | number;
  isCorrect: boolean;
  timeSpent: number;
  hintsUsed: number;
}

/**
 * 练习统计接口
 */
interface PracticeStats {
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  totalPoints: number;
  earnedPoints: number;
  accuracy: number;
  averageTime: number;
}

/**
 * KDJ练习题库
 */
const QUESTION_BANK: Question[] = [
  {
    id: 'calc_1',
    type: 'calculation',
    title: 'KDJ基础计算',
    description: '根据给定数据计算KDJ指标值',
    content: `某股票9日内的数据如下：
最高价：18.50元，最低价：16.20元，今日收盘价：17.80元
前一日K值：65，前一日D值：58
请计算今日的RSV、K值、D值和J值（保留2位小数）`,
    correctAnswer: '69.57,66.19,60.73,77.11',
    explanation: `计算步骤：
1. RSV = (17.80 - 16.20) / (18.50 - 16.20) × 100 = 69.57
2. K = 2/3 × 65 + 1/3 × 69.57 = 66.19
3. D = 2/3 × 58 + 1/3 × 66.19 = 60.73
4. J = 3 × 66.19 - 2 × 60.73 = 77.11`,
    difficulty: 'medium',
    points: 15,
    hints: [
      'RSV公式：(收盘价 - N日内最低价) / (N日内最高价 - N日内最低价) × 100',
      'K值公式：2/3 × 前一日K值 + 1/3 × 当日RSV',
      'D值公式：2/3 × 前一日D值 + 1/3 × 当日K值'
    ]
  },
  {
    id: 'signal_1',
    type: 'signal_recognition',
    title: '金叉信号识别',
    description: '识别KDJ指标的买卖信号',
    content: `观察以下KDJ指标状态，判断应该采取什么操作：
昨日：K=18, D=22, J=10
今日：K=25, D=20, J=35
股价处于下跌趋势的末期`,
    options: [
      '立即买入',
      '观望等待',
      '立即卖出',
      '加仓买入'
    ],
    correctAnswer: '立即买入',
    explanation: `这是一个典型的超卖区金叉买入信号：
1. K线从下方向上穿越D线，形成金叉
2. K、D值都在20以下的超卖区
3. J线大幅上升，确认买入信号
4. 在下跌趋势末期出现，反转概率高
因此应该立即买入。`,
    difficulty: 'easy',
    points: 10,
    hints: [
      'K线向上穿越D线形成金叉',
      '超卖区的金叉信号更可靠',
      'J线的变化可以确认信号强度'
    ]
  },
  {
    id: 'signal_2',
    type: 'signal_recognition',
    title: '背离信号分析',
    description: '分析KDJ指标与股价的背离现象',
    content: `某股票近期表现：
第一个高点：股价20.50元，K值85
第二个高点：股价21.20元，K值78
两个高点间隔10个交易日，成交量递减`,
    options: [
      '顶背离，看跌信号',
      '底背离，看涨信号',
      '正常走势，继续持有',
      '假突破，立即卖出'
    ],
    correctAnswer: '顶背离，看跌信号',
    explanation: `这是典型的顶背离现象：
1. 股价创新高（21.20 > 20.50）
2. KDJ未创新高（78 < 85）
3. 成交量递减，确认背离
4. 在高位出现，下跌风险大
这是强烈的看跌信号，应该考虑卖出。`,
    difficulty: 'medium',
    points: 12,
    hints: [
      '背离是指价格和指标走势相反',
      '顶背离出现在高位，是卖出信号',
      '成交量可以确认背离的有效性'
    ]
  },
  {
    id: 'analysis_1',
    type: 'analysis',
    title: '综合分析题',
    description: '结合多个因素进行KDJ分析',
    content: `某股票当前状态：
- 股价：16.80元（近期在16.50-17.20区间震荡）
- KDJ：K=75, D=72, J=81
- 成交量：较前期放大20%
- 市场环境：大盘处于上升趋势
- 该股基本面良好，业绩稳定增长

请选择最合适的操作策略：`,
    options: [
      '立即买入，KDJ还未超买',
      '减仓观望，KDJ接近超买区',
      '继续持有，等待突破确认',
      '全部卖出，避免回调风险'
    ],
    correctAnswer: '减仓观望，KDJ接近超买区',
    explanation: `综合分析结果：
优势因素：
- 大盘上升趋势，市场环境良好
- 基本面支撑，业绩稳定
- 成交量放大，有资金关注

风险因素：
- KDJ接近80超买区，短期调整压力大
- 股价在震荡区间上沿，阻力较强
- 技术指标领先股价，需要谨慎

最佳策略是减仓观望，等待更好的买入时机。`,
    difficulty: 'hard',
    points: 20,
    hints: [
      '要综合考虑技术面、基本面和市场环境',
      'KDJ接近超买区时要谨慎',
      '成交量变化可以确认趋势强度'
    ]
  },
  {
    id: 'strategy_1',
    type: 'strategy',
    title: '交易策略制定',
    description: '根据KDJ指标制定具体的交易策略',
    content: `你管理一个10万元的股票账户，某股票出现以下情况：
- 股价：12.50元
- KDJ：K=25, D=28, J=19
- 该股从15.00元下跌而来，基本面无重大变化
- 行业景气度良好，估值合理

请制定具体的交易策略：`,
    options: [
      '全仓买入，抄底机会',
      '分批买入，控制风险',
      '继续观望，等待更低点',
      '反向操作，做空该股'
    ],
    correctAnswer: '分批买入，控制风险',
    explanation: `最佳策略是分批买入：

理由分析：
1. KDJ在超卖区，技术面支持买入
2. 基本面无恶化，下跌属于技术调整
3. 行业景气度好，中长期看涨

具体操作：
- 首次买入30%仓位（3万元）
- 如继续下跌至11.50元，再买入30%
- 设置止损位11.00元
- 目标价位14.00-15.00元

这样既能把握机会，又能控制风险。`,
    difficulty: 'hard',
    points: 25,
    hints: [
      '超卖区是买入机会，但要控制风险',
      '分批买入可以降低平均成本',
      '要设置明确的止损和目标价位'
    ]
  },
  {
    id: 'calc_2',
    type: 'calculation',
    title: 'J线特殊情况计算',
    description: '计算J线的极值情况',
    content: `某股票连续下跌后出现以下数据：
K值：8，D值：12
请计算此时的J值，并判断这种情况的市场含义。`,
    correctAnswer: '0',
    explanation: `计算过程：
J = 3K - 2D = 3 × 8 - 2 × 12 = 24 - 24 = 0

市场含义：
1. J值为0，表示极度超卖
2. 这种情况很少见，通常出现在恐慌性下跌后
3. 是强烈的反弹信号，但需要确认
4. 建议等待J值回升至10以上再考虑买入

J值的极值情况往往预示着市场的转折点。`,
    difficulty: 'easy',
    points: 8,
    hints: [
      'J值公式：J = 3K - 2D',
      'J值可以为负数或超过100',
      'J值极值往往预示转折点'
    ]
  }
];

/**
 * KDJ实战练习主组件
 */
export const KDJPracticeQuiz: React.FC = () => {
  // 状态管理
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');

  /**
   * 过滤后的题目列表
   */
  const filteredQuestions = useMemo(() => {
    if (selectedDifficulty === 'all') {
      return QUESTION_BANK;
    }
    return QUESTION_BANK.filter(q => q.difficulty === selectedDifficulty);
  }, [selectedDifficulty]);

  /**
   * 当前题目
   */
  const currentQuestion = useMemo(() => {
    return filteredQuestions[currentQuestionIndex];
  }, [filteredQuestions, currentQuestionIndex]);

  /**
   * 练习统计
   */
  const practiceStats = useMemo((): PracticeStats => {
    const totalQuestions = filteredQuestions.length;
    const answeredQuestions = userAnswers.length;
    const correctAnswers = userAnswers.filter(a => a.isCorrect).length;
    const totalPoints = filteredQuestions.reduce((sum, q) => sum + q.points, 0);
    const earnedPoints = userAnswers
      .filter(a => a.isCorrect)
      .reduce((sum, a) => {
        const question = filteredQuestions.find(q => q.id === a.questionId);
        return sum + (question?.points || 0);
      }, 0);
    const accuracy = answeredQuestions > 0 ? (correctAnswers / answeredQuestions) * 100 : 0;
    const averageTime = answeredQuestions > 0 
      ? userAnswers.reduce((sum, a) => sum + a.timeSpent, 0) / answeredQuestions / 1000
      : 0;

    return {
      totalQuestions,
      answeredQuestions,
      correctAnswers,
      totalPoints,
      earnedPoints,
      accuracy,
      averageTime
    };
  }, [filteredQuestions, userAnswers]);

  /**
   * 提交答案
   */
  const handleSubmitAnswer = useCallback(() => {
    if (!currentAnswer.trim()) return;

    const timeSpent = Date.now() - startTime;
    let isCorrect = false;

    // 判断答案是否正确
    if (currentQuestion.type === 'calculation') {
      // 计算题需要精确匹配或在误差范围内
      const userAnswerStr = currentAnswer.trim();
      const correctAnswerStr = String(currentQuestion.correctAnswer);
      isCorrect = userAnswerStr === correctAnswerStr;
    } else {
      // 选择题直接比较
      isCorrect = currentAnswer === currentQuestion.correctAnswer;
    }

    const userAnswer: UserAnswer = {
      questionId: currentQuestion.id,
      answer: currentAnswer,
      isCorrect,
      timeSpent,
      hintsUsed
    };

    setUserAnswers(prev => [...prev, userAnswer]);
    setShowResult(true);
    setShowExplanation(true);
  }, [currentAnswer, currentQuestion, startTime, hintsUsed]);

  /**
   * 下一题
   */
  const handleNextQuestion = useCallback(() => {
    if (currentQuestionIndex < filteredQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setCurrentAnswer('');
      setShowResult(false);
      setShowExplanation(false);
      setHintsUsed(0);
      setStartTime(Date.now());
    } else {
      setQuizCompleted(true);
    }
  }, [currentQuestionIndex, filteredQuestions.length]);

  /**
   * 重新开始
   */
  const handleRestart = useCallback(() => {
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setCurrentAnswer('');
    setShowResult(false);
    setShowExplanation(false);
    setHintsUsed(0);
    setStartTime(Date.now());
    setQuizCompleted(false);
  }, []);

  /**
   * 使用提示
   */
  const handleUseHint = useCallback(() => {
    if (currentQuestion.hints && hintsUsed < currentQuestion.hints.length) {
      setHintsUsed(prev => prev + 1);
    }
  }, [currentQuestion.hints, hintsUsed]);

  /**
   * 获取难度颜色
   */
  const getDifficultyColor = (difficulty: string): string => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /**
   * 获取题目类型图标
   */
  const getTypeIcon = (type: QuestionType) => {
    switch (type) {
      case 'calculation': return <Calculator className="h-4 w-4" />;
      case 'signal_recognition': return <Target className="h-4 w-4" />;
      case 'analysis': return <Brain className="h-4 w-4" />;
      case 'strategy': return <Trophy className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  /**
   * 获取题目类型名称
   */
  const getTypeName = (type: QuestionType): string => {
    const names = {
      calculation: '计算题',
      signal_recognition: '信号识别',
      analysis: '综合分析',
      strategy: '策略制定'
    };
    return names[type];
  };

  if (quizCompleted) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            练习完成！
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-2xl font-bold mb-2">恭喜完成KDJ实战练习！</h3>
            <p className="text-gray-600">你已经掌握了KDJ指标的核心知识</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {practiceStats.answeredQuestions}
              </div>
              <div className="text-sm text-gray-600">完成题目</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {practiceStats.correctAnswers}
              </div>
              <div className="text-sm text-gray-600">正确答案</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {practiceStats.accuracy.toFixed(1)}%
              </div>
              <div className="text-sm text-gray-600">正确率</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {practiceStats.earnedPoints}
              </div>
              <div className="text-sm text-gray-600">获得分数</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>总体表现</span>
              <span>{practiceStats.accuracy.toFixed(1)}%</span>
            </div>
            <Progress value={practiceStats.accuracy} className="h-2" />
          </div>

          <div className="text-center space-y-4">
            <div className="text-lg">
              {practiceStats.accuracy >= 90 ? '🏆 优秀！' :
               practiceStats.accuracy >= 80 ? '👍 良好！' :
               practiceStats.accuracy >= 70 ? '📚 继续努力！' : '💪 需要加强练习！'}
            </div>
            
            <Button onClick={handleRestart} className="w-full">
              <RotateCcw className="h-4 w-4 mr-2" />
              重新练习
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          KDJ实战练习
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="practice" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="practice">开始练习</TabsTrigger>
            <TabsTrigger value="stats">练习统计</TabsTrigger>
          </TabsList>

          {/* 练习标签页 */}
          <TabsContent value="practice" className="space-y-4">
            {/* 进度条 */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>进度</span>
                <span>{currentQuestionIndex + 1} / {filteredQuestions.length}</span>
              </div>
              <Progress 
                value={((currentQuestionIndex + 1) / filteredQuestions.length) * 100} 
                className="h-2" 
              />
            </div>

            {/* 难度选择 */}
            <div className="flex items-center gap-2">
              <Label>难度筛选：</Label>
              <RadioGroup
                value={selectedDifficulty}
                onValueChange={(value) => {
                  setSelectedDifficulty(value as any);
                  handleRestart();
                }}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="all" />
                  <Label htmlFor="all">全部</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="easy" id="easy" />
                  <Label htmlFor="easy">简单</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="medium" />
                  <Label htmlFor="medium">中等</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="hard" id="hard" />
                  <Label htmlFor="hard">困难</Label>
                </div>
              </RadioGroup>
            </div>

            {currentQuestion && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {getTypeIcon(currentQuestion.type)}
                      {currentQuestion.title}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
                        {currentQuestion.difficulty}
                      </Badge>
                      <Badge variant="outline">
                        {getTypeName(currentQuestion.type)}
                      </Badge>
                      <Badge variant="outline">
                        {currentQuestion.points}分
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm text-gray-600">
                    {currentQuestion.description}
                  </div>
                  
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <pre className="whitespace-pre-wrap text-sm">
                      {currentQuestion.content}
                    </pre>
                  </div>

                  {/* 答题区域 */}
                  <div className="space-y-4">
                    {currentQuestion.options ? (
                      // 选择题
                      <RadioGroup
                        value={currentAnswer}
                        onValueChange={setCurrentAnswer}
                        disabled={showResult}
                      >
                        {currentQuestion.options.map((option, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <RadioGroupItem value={option} id={`option-${index}`} />
                            <Label htmlFor={`option-${index}`} className="flex-1">
                              {option}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    ) : (
                      // 计算题
                      <div>
                        <Label htmlFor="answer">请输入答案：</Label>
                        <Input
                          id="answer"
                          value={currentAnswer}
                          onChange={(e) => setCurrentAnswer(e.target.value)}
                          placeholder="请输入计算结果"
                          disabled={showResult}
                        />
                        {currentQuestion.type === 'calculation' && (
                          <div className="text-xs text-gray-500 mt-1">
                            多个答案请用逗号分隔，如：69.57,66.19,60.73,77.11
                          </div>
                        )}
                      </div>
                    )}

                    {/* 提示区域 */}
                    {currentQuestion.hints && hintsUsed > 0 && (
                      <Alert>
                        <Target className="h-4 w-4" />
                        <AlertDescription>
                          <strong>提示 {hintsUsed}：</strong>
                          {currentQuestion.hints[hintsUsed - 1]}
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* 结果显示 */}
                    {showResult && (
                      <Alert className={userAnswers[userAnswers.length - 1]?.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                        {userAnswers[userAnswers.length - 1]?.isCorrect ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <AlertDescription>
                          <strong>
                            {userAnswers[userAnswers.length - 1]?.isCorrect ? '回答正确！' : '回答错误！'}
                          </strong>
                          {!userAnswers[userAnswers.length - 1]?.isCorrect && (
                            <div className="mt-1">
                              正确答案：{String(currentQuestion.correctAnswer)}
                            </div>
                          )}
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* 解析 */}
                    {showExplanation && (
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <h4 className="font-medium mb-2">详细解析：</h4>
                        <pre className="whitespace-pre-wrap text-sm text-gray-700">
                          {currentQuestion.explanation}
                        </pre>
                      </div>
                    )}

                    {/* 操作按钮 */}
                    <div className="flex gap-2">
                      {!showResult ? (
                        <>
                          <Button 
                            onClick={handleSubmitAnswer}
                            disabled={!currentAnswer.trim()}
                            className="flex-1"
                          >
                            提交答案
                          </Button>
                          {currentQuestion.hints && hintsUsed < currentQuestion.hints.length && (
                            <Button 
                              onClick={handleUseHint}
                              variant="outline"
                            >
                              使用提示 ({hintsUsed}/{currentQuestion.hints.length})
                            </Button>
                          )}
                        </>
                      ) : (
                        <Button 
                          onClick={handleNextQuestion}
                          className="flex-1"
                        >
                          {currentQuestionIndex < filteredQuestions.length - 1 ? '下一题' : '完成练习'}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* 统计标签页 */}
          <TabsContent value="stats" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>练习统计</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="text-xl font-bold text-blue-600">
                      {practiceStats.answeredQuestions}
                    </div>
                    <div className="text-sm text-gray-600">已答题目</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="text-xl font-bold text-green-600">
                      {practiceStats.correctAnswers}
                    </div>
                    <div className="text-sm text-gray-600">正确答案</div>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="text-xl font-bold text-purple-600">
                      {practiceStats.accuracy.toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-600">正确率</div>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="text-xl font-bold text-orange-600">
                      {practiceStats.averageTime.toFixed(1)}s
                    </div>
                    <div className="text-sm text-gray-600">平均用时</div>
                  </div>
                </div>

                {userAnswers.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium">答题记录</h4>
                    {userAnswers.map((answer, index) => {
                      const question = filteredQuestions.find(q => q.id === answer.questionId);
                      return (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-2">
                            {answer.isCorrect ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-600" />
                            )}
                            <span className="font-medium">{question?.title}</span>
                            <Badge className={getDifficultyColor(question?.difficulty || 'easy')}>
                              {question?.difficulty}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-500">
                            {(answer.timeSpent / 1000).toFixed(1)}s
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <Button onClick={handleRestart} variant="outline" className="w-full mt-4">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  重新开始
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};