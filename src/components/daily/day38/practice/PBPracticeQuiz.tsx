/**
 * PB实战练习组件
 * 
 * 功能说明：
 * - 提供PB相关的计算练习题
 * - 包含行业对比分析练习
 * - 提供破净股分析案例
 * - 实时评分和详细解析
 * 
 * 教学目标：
 * - 巩固PB理论知识
 * - 提高实际分析能力
 * - 培养投资判断思维
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, CheckCircle, XCircle, Target, Award, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * 练习题接口
 */
interface QuizQuestion {
  id: number;
  type: 'calculation' | 'analysis' | 'choice';
  question: string;
  data?: any;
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
  points: number;
}

/**
 * 练习题数据
 */
const quizQuestions: QuizQuestion[] = [
  {
    id: 1,
    type: 'calculation',
    question: '某公司股价25元，每股净资产20元，总股本5亿股。请计算：1）市净率PB；2）总市值；3）净资产总额',
    data: { stockPrice: 25, bookValue: 20, totalShares: 5 },
    correctAnswer: '1.25倍；125亿元；100亿元',
    explanation: 'PB = 25÷20 = 1.25倍；总市值 = 25×5 = 125亿元；净资产总额 = 20×5 = 100亿元',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 2,
    type: 'choice',
    question: '以下哪个行业最适合使用PB指标进行估值？',
    options: ['科技行业', '银行业', '生物医药', '咨询服务'],
    correctAnswer: '银行业',
    explanation: '银行业资产主要为金融资产，账面价值接近市场价值，PB指标适用性最高。科技、医药等轻资产行业PB参考意义有限。',
    difficulty: 'medium',
    points: 15
  },
  {
    id: 3,
    type: 'analysis',
    question: '某银行股PB=0.8倍，ROE=12%，PE=8倍。请分析该股票的投资价值。',
    data: { pb: 0.8, roe: 12, pe: 8 },
    correctAnswer: '低估值优质资产，建议买入',
    explanation: '理论PB = ROE×PE = 12%×8 = 0.96倍，实际PB=0.8倍，低估16.7%。高ROE+低PB，具备戴维斯双击潜力，是优质投资标的。',
    difficulty: 'hard',
    points: 20
  },
  {
    id: 4,
    type: 'choice',
    question: '破净股（PB<1）一定是好的投资机会吗？',
    options: ['是，股价低于净资产必然安全', '不一定，需要分析破净原因', '是，破净股都会均值回归', '不是，破净股都有问题'],
    correctAnswer: '不一定，需要分析破净原因',
    explanation: '破净可能因为：1）行业衰退；2）公司经营困难；3）资产质量差；4）市场情绪悲观。需要分析具体原因，不能盲目投资。',
    difficulty: 'medium',
    points: 15
  },
  {
    id: 5,
    type: 'calculation',
    question: '某制造业公司：股价30元，每股净资产15元，ROE=10%，行业平均PB=2.5倍。计算相对PB并评估估值水平。',
    data: { stockPrice: 30, bookValue: 15, roe: 10, industryPB: 2.5 },
    correctAnswer: '0.8倍，相对低估',
    explanation: '个股PB = 30÷15 = 2倍；相对PB = 2÷2.5 = 0.8倍。相对行业低估20%，结合ROE=10%的良好盈利能力，估值偏低。',
    difficulty: 'medium',
    points: 15
  },
  {
    id: 6,
    type: 'analysis',
    question: '某房地产公司PB=0.6倍（破净），ROE=5%，负债率70%。该股票值得投资吗？',
    data: { pb: 0.6, roe: 5, debtRatio: 70 },
    correctAnswer: '风险较高，不建议投资',
    explanation: '虽然破净，但ROE仅5%盈利能力弱，负债率70%财务风险高。房地产行业政策风险大，破净可能反映基本面恶化，投资风险较高。',
    difficulty: 'hard',
    points: 20
  }
];

/**
 * PB实战练习主组件
 */
export const PBPracticeQuiz: React.FC = () => {
  const [currentQuestion, setCurrentQuestion] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState<boolean>(false);
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('quiz');

  /**
   * 提交答案
   */
  const submitAnswer = useCallback(() => {
    const question = quizQuestions[currentQuestion];
    if (!currentAnswer.trim()) {
      alert('请输入答案');
      return;
    }

    let isCorrect = false;
    let points = 0;

    // 判断答案正确性
    if (question.type === 'choice') {
      isCorrect = currentAnswer === question.correctAnswer;
    } else {
      // 对于计算题和分析题，使用关键词匹配
      const correctStr = String(question.correctAnswer).toLowerCase();
      const userStr = currentAnswer.toLowerCase();
      isCorrect = correctStr.includes(userStr) || userStr.includes(correctStr);
    }

    if (isCorrect) {
      points = question.points;
    }

    const newAnswer: UserAnswer = {
      questionId: question.id,
      answer: currentAnswer,
      isCorrect,
      points
    };

    setUserAnswers(prev => [...prev, newAnswer]);
    setShowResult(true);
  }, [currentQuestion, currentAnswer]);

  /**
   * 下一题
   */
  const nextQuestion = () => {
    if (currentQuestion < quizQuestions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
      setCurrentAnswer('');
      setShowResult(false);
    } else {
      setQuizCompleted(true);
    }
  };

  /**
   * 重新开始
   */
  const restartQuiz = () => {
    setCurrentQuestion(0);
    setUserAnswers([]);
    setCurrentAnswer('');
    setShowResult(false);
    setQuizCompleted(false);
  };

  /**
   * 计算总分
   */
  const getTotalScore = () => {
    return userAnswers.reduce((total, answer) => total + answer.points, 0);
  };

  /**
   * 计算满分
   */
  const getMaxScore = () => {
    return quizQuestions.reduce((total, question) => total + question.points, 0);
  };

  /**
   * 获取等级
   */
  const getGrade = () => {
    const score = getTotalScore();
    const maxScore = getMaxScore();
    const percentage = (score / maxScore) * 100;

    if (percentage >= 90) return { grade: 'A+', color: 'text-green-600', description: '优秀' };
    if (percentage >= 80) return { grade: 'A', color: 'text-green-500', description: '良好' };
    if (percentage >= 70) return { grade: 'B', color: 'text-blue-500', description: '中等' };
    if (percentage >= 60) return { grade: 'C', color: 'text-yellow-500', description: '及格' };
    return { grade: 'D', color: 'text-red-500', description: '需要加强' };
  };

  const currentQ = quizQuestions[currentQuestion];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          PB实战练习
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="quiz">练习题</TabsTrigger>
            <TabsTrigger value="summary">知识要点</TabsTrigger>
          </TabsList>

          <TabsContent value="quiz" className="space-y-4">
            {!quizCompleted ? (
              <div className="space-y-4">
                {/* 进度条 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>进度：{currentQuestion + 1} / {quizQuestions.length}</span>
                    <span>已得分：{getTotalScore()} / {getMaxScore()}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${((currentQuestion + 1) / quizQuestions.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 题目 */}
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      第{currentQuestion + 1}题 ({currentQ.difficulty === 'easy' ? '简单' : 
                                                currentQ.difficulty === 'medium' ? '中等' : '困难'}) 
                      - {currentQ.points}分
                    </span>
                  </div>
                  <p className="text-sm mb-4">{currentQ.question}</p>

                  {/* 数据展示 */}
                  {currentQ.data && (
                    <div className="p-3 bg-background rounded border mb-4">
                      <h5 className="text-sm font-medium mb-2">题目数据：</h5>
                      <div className="text-xs text-muted-foreground">
                        {Object.entries(currentQ.data).map(([key, value]) => (
                          <span key={key} className="mr-4">
                            {key}: {String(value)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 答题区域 */}
                  {currentQ.type === 'choice' ? (
                    <div className="space-y-2">
                      {currentQ.options?.map((option, index) => (
                        <label key={index} className="flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            name="answer"
                            value={option}
                            checked={currentAnswer === option}
                            onChange={(e) => setCurrentAnswer(e.target.value)}
                            className="text-blue-500"
                          />
                          <span className="text-sm">{option}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="answer-input">您的答案：</Label>
                      <Input
                        id="answer-input"
                        value={currentAnswer}
                        onChange={(e) => setCurrentAnswer(e.target.value)}
                        placeholder="请输入您的答案..."
                        disabled={showResult}
                      />
                    </div>
                  )}
                </div>

                {/* 结果显示 */}
                {showResult && (
                  <div className={cn(
                    "p-4 rounded-lg border-l-4",
                    userAnswers[userAnswers.length - 1]?.isCorrect 
                      ? "bg-green-50 border-green-500" 
                      : "bg-red-50 border-red-500"
                  )}>
                    <div className="flex items-center gap-2 mb-2">
                      {userAnswers[userAnswers.length - 1]?.isCorrect ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <span className="font-semibold">
                        {userAnswers[userAnswers.length - 1]?.isCorrect ? '回答正确！' : '回答错误'}
                      </span>
                      <span className="text-sm">
                        (+{userAnswers[userAnswers.length - 1]?.points || 0}分)
                      </span>
                    </div>
                    <p className="text-sm mb-2">
                      <strong>正确答案：</strong>{currentQ.correctAnswer}
                    </p>
                    <p className="text-sm">
                      <strong>解析：</strong>{currentQ.explanation}
                    </p>
                  </div>
                )}

                {/* 操作按钮 */}
                <div className="flex gap-2">
                  {!showResult ? (
                    <Button onClick={submitAnswer} className="flex-1">
                      提交答案
                    </Button>
                  ) : (
                    <Button onClick={nextQuestion} className="flex-1">
                      {currentQuestion < quizQuestions.length - 1 ? '下一题' : '查看结果'}
                    </Button>
                  )}
                  <Button variant="outline" onClick={restartQuiz}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    重新开始
                  </Button>
                </div>
              </div>
            ) : (
              /* 完成页面 */
              <div className="text-center space-y-6">
                <div className="space-y-2">
                  <Award className="h-16 w-16 mx-auto text-yellow-500" />
                  <h3 className="text-2xl font-bold">练习完成！</h3>
                </div>

                <div className="p-6 bg-muted rounded-lg space-y-4">
                  <div className="text-center">
                    <div className={cn("text-4xl font-bold", getGrade().color)}>
                      {getGrade().grade}
                    </div>
                    <div className="text-lg text-muted-foreground">
                      {getGrade().description}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">
                        {getTotalScore()}
                      </div>
                      <div className="text-sm text-muted-foreground">总得分</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {userAnswers.filter(a => a.isCorrect).length}
                      </div>
                      <div className="text-sm text-muted-foreground">正确题数</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-purple-600">
                        {Math.round((getTotalScore() / getMaxScore()) * 100)}%
                      </div>
                      <div className="text-sm text-muted-foreground">正确率</div>
                    </div>
                  </div>
                </div>

                <Button onClick={restartQuiz} className="w-full">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  再次练习
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="summary" className="space-y-4">
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold mb-3">PB指标核心要点</h4>
                <div className="space-y-2 text-sm">
                  <p><strong>基本公式：</strong>PB = 股价 ÷ 每股净资产</p>
                  <p><strong>经济含义：</strong>投资者愿意为每1元净资产支付的价格</p>
                  <p><strong>理论关系：</strong>PB = PE × ROE</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h5 className="font-semibold mb-2 text-green-800">适用行业</h5>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>• 银行业（适用性最高）</li>
                    <li>• 房地产业</li>
                    <li>• 保险业</li>
                    <li>• 公用事业</li>
                  </ul>
                </div>

                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h5 className="font-semibold mb-2 text-yellow-800">使用注意</h5>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• 关注净资产质量</li>
                    <li>• 结合ROE分析</li>
                    <li>• 考虑行业特点</li>
                    <li>• 避免价值陷阱</li>
                  </ul>
                </div>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg">
                <h5 className="font-semibold mb-2 text-purple-800">投资策略</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-purple-700">
                  <div>
                    <p className="font-medium mb-1">戴维斯双击：</p>
                    <ul className="space-y-1">
                      <li>• 高ROE + 低PB</li>
                      <li>• 基本面改善</li>
                      <li>• 估值修复空间</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-medium mb-1">风险控制：</p>
                    <ul className="space-y-1">
                      <li>• 分析破净原因</li>
                      <li>• 关注资产质量</li>
                      <li>• 设置止损位</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};