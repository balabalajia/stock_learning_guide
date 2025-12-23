/**
 * PE实战练习组件
 * 
 * 功能说明：
 * - 提供PE相关的练习题目
 * - 包含计算题、判断题、案例分析题
 * - 实时反馈和详细解析
 * - 记录练习进度和成绩
 * 
 * 教学目标：
 * - 巩固PE理论知识
 * - 提高实际应用能力
 * - 培养分析思维
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BookOpen, CheckCircle, XCircle, RotateCcw, Trophy, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * 题目类型枚举
 */
type QuestionType = 'calculation' | 'choice' | 'case';

/**
 * 题目接口
 */
interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  userAnswer?: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
}

/**
 * 练习结果接口
 */
interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  totalPoints: number;
  earnedPoints: number;
  accuracy: number;
  grade: string;
  feedback: string;
}

/**
 * PE练习题目数据
 */
const peQuestions: Question[] = [
  {
    id: 'calc_1',
    type: 'calculation',
    title: 'PE基础计算',
    description: '某股票当前价格30元，去年每股收益2元',
    question: '请计算该股票的静态PE（保留1位小数）',
    correctAnswer: '15.0',
    explanation: '静态PE = 当前股价 ÷ 上年度每股收益 = 30 ÷ 2 = 15.0倍',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'calc_2',
    type: 'calculation',
    title: 'TTM PE计算',
    description: '某股票当前价格40元，最近4个季度每股收益分别为：0.8元、1.0元、0.9元、1.3元',
    question: '请计算该股票的TTM PE（保留1位小数）',
    correctAnswer: '10.0',
    explanation: 'TTM EPS = 0.8 + 1.0 + 0.9 + 1.3 = 4.0元\nTTM PE = 40 ÷ 4.0 = 10.0倍',
    difficulty: 'medium',
    points: 15
  },
  {
    id: 'calc_3',
    type: 'calculation',
    title: 'PEG计算',
    description: '某科技股PE为45倍，预期净利润增长率为60%',
    question: '请计算该股票的PEG（保留2位小数）',
    correctAnswer: '0.75',
    explanation: 'PEG = PE ÷ 增长率 = 45 ÷ 60 = 0.75\nPEG < 1，表明估值相对合理',
    difficulty: 'medium',
    points: 15
  },
  {
    id: 'choice_1',
    type: 'choice',
    title: 'PE适用性判断',
    description: '以下哪种情况下PE指标最不适用？',
    question: '请选择正确答案',
    options: [
      'A. 银行股估值分析',
      'B. 亏损企业估值分析',
      'C. 消费股估值分析',
      'D. 制造业估值分析'
    ],
    correctAnswer: 'B',
    explanation: 'PE指标不适用于亏损企业，因为负的每股收益会导致PE为负值或无意义。对于亏损企业，应使用PS、PB等其他估值指标。',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'choice_2',
    type: 'choice',
    title: '行业PE对比',
    description: '一般情况下，以下哪个行业的PE水平最高？',
    question: '请选择正确答案',
    options: [
      'A. 银行业（5-15倍）',
      'B. 钢铁业（5-25倍）',
      'C. 科技业（25-80倍）',
      'D. 公用事业（8-18倍）'
    ],
    correctAnswer: 'C',
    explanation: '科技业由于高成长性和高不确定性，通常具有最高的PE水平（25-80倍）。银行业、钢铁业、公用事业的PE水平相对较低。',
    difficulty: 'easy',
    points: 10
  },
  {
    id: 'choice_3',
    type: 'choice',
    title: 'PEG投资策略',
    description: '根据PEG理论，以下哪种情况最值得投资？',
    question: '请选择正确答案',
    options: [
      'A. PEG = 2.0，高成长但估值偏高',
      'B. PEG = 0.8，成长性与估值匹配良好',
      'C. PEG = 1.5，估值略高于成长性',
      'D. PEG = 1.0，估值与成长性完全匹配'
    ],
    correctAnswer: 'B',
    explanation: 'PEG < 1表示股票被低估，PEG = 0.8说明成长性与估值匹配良好，具有较好的投资价值。PEG = 1.0是理论平衡点，PEG > 1表示高估。',
    difficulty: 'medium',
    points: 15
  },
  {
    id: 'case_1',
    type: 'case',
    title: '银行股估值案例',
    description: '招商银行当前股价40元，TTM每股收益4元，行业平均PE为7倍，历史PE范围5-12倍',
    question: '基于PE分析，该股票的投资价值如何？',
    options: [
      'A. 严重低估，强烈买入',
      'B. 估值合理，可以持有',
      'C. 略微高估，谨慎观望',
      'D. 严重高估，建议卖出'
    ],
    correctAnswer: 'C',
    explanation: '当前PE = 40 ÷ 4 = 10倍\n相对行业PE = 10 ÷ 7 = 1.43（高估43%）\n历史位置：处于5-12倍区间的中上位\n结论：略微高估，建议谨慎观望，等待更好买点',
    difficulty: 'hard',
    points: 20
  },
  {
    id: 'case_2',
    type: 'case',
    title: '科技股PEG案例',
    description: '某科技股PE为50倍，预期增长率40%，行业平均PE为45倍，该公司具有核心技术优势',
    question: '综合PE和PEG分析，投资建议是什么？',
    options: [
      'A. PEG合理，可以投资',
      'B. PE过高，不建议投资',
      'C. 需要更多信息才能判断',
      'D. 短期投机，长期避免'
    ],
    correctAnswer: 'A',
    explanation: 'PEG = 50 ÷ 40 = 1.25\n相对行业PE = 50 ÷ 45 = 1.11（略高11%）\n虽然PE略高于行业平均，但PEG = 1.25处于可接受范围，且公司具有技术优势，可以考虑投资',
    difficulty: 'hard',
    points: 20
  },
  {
    id: 'case_3',
    type: 'case',
    title: '周期股PE陷阱',
    description: '某钢铁股当前PE仅4倍，看似很便宜，但目前处于行业景气高点，历史平均PE为15倍',
    question: '这种情况下应该如何判断？',
    options: [
      'A. PE很低，立即买入',
      'B. 存在PE陷阱，谨慎对待',
      'C. 等待PE回到15倍再买',
      'D. 周期股不适合投资'
    ],
    correctAnswer: 'B',
    explanation: '这是典型的"PE陷阱"。周期性行业在景气高点时盈利较高，PE看似很低，但盈利不可持续。当行业进入下行周期时，盈利下滑，PE会大幅上升。应该在周期底部、PE较高时买入。',
    difficulty: 'hard',
    points: 20
  }
];

/**
 * PE实战练习主组件
 */
export const PEPracticeQuiz: React.FC = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('quiz');

  const currentQuestion = peQuestions[currentQuestionIndex];
  const totalQuestions = peQuestions.length;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  /**
   * 处理答案提交
   */
  const handleAnswerSubmit = useCallback((answer: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: answer
    }));

    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // 计算结果
      calculateResult();
    }
  }, [currentQuestion, currentQuestionIndex, totalQuestions]);

  /**
   * 计算练习结果
   */
  const calculateResult = useCallback(() => {
    const answers = { ...userAnswers, [currentQuestion.id]: userAnswers[currentQuestion.id] };
    let correctCount = 0;
    let totalPoints = 0;
    let earnedPoints = 0;

    peQuestions.forEach(question => {
      totalPoints += question.points;
      const userAnswer = answers[question.id];
      
      if (userAnswer) {
        if (question.type === 'calculation') {
          // 计算题允许一定误差
          const userNum = parseFloat(userAnswer);
          const correctNum = parseFloat(question.correctAnswer);
          if (Math.abs(userNum - correctNum) < 0.1) {
            correctCount++;
            earnedPoints += question.points;
          }
        } else {
          // 选择题精确匹配
          if (userAnswer === question.correctAnswer) {
            correctCount++;
            earnedPoints += question.points;
          }
        }
      }
    });

    const accuracy = (correctCount / totalQuestions) * 100;
    let grade = '';
    let feedback = '';

    if (accuracy >= 90) {
      grade = '优秀';
      feedback = '🎉 恭喜！您对PE指标的理解非常深入，可以熟练运用于实际投资分析中。';
    } else if (accuracy >= 80) {
      grade = '良好';
      feedback = '👍 很好！您已经掌握了PE指标的基本应用，继续练习可以进一步提高。';
    } else if (accuracy >= 70) {
      grade = '及格';
      feedback = '📚 不错！您对PE指标有了基本了解，建议多做练习巩固知识。';
    } else {
      grade = '需要加强';
      feedback = '💪 继续努力！建议重新学习PE相关理论，多做练习提高理解。';
    }

    setQuizResult({
      totalQuestions,
      correctAnswers: correctCount,
      totalPoints,
      earnedPoints,
      accuracy,
      grade,
      feedback
    });

    setShowResult(true);
    setActiveTab('result');
  }, [userAnswers, currentQuestion, totalQuestions]);

  /**
   * 重新开始练习
   */
  const restartQuiz = () => {
    setCurrentQuestionIndex(0);
    setUserAnswers({});
    setShowResult(false);
    setQuizResult(null);
    setActiveTab('quiz');
  };

  /**
   * 跳转到指定题目
   */
  const goToQuestion = (index: number) => {
    setCurrentQuestionIndex(index);
    setActiveTab('quiz');
  };

  /**
   * 渲染题目内容
   */
  const renderQuestion = () => {
    if (!currentQuestion) return null;

    return (
      <div className="space-y-6">
        {/* 题目信息 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Badge variant="outline">
              {currentQuestion.type === 'calculation' ? '计算题' :
               currentQuestion.type === 'choice' ? '选择题' : '案例分析'}
            </Badge>
            <Badge className={
              currentQuestion.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
              currentQuestion.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }>
              {currentQuestion.difficulty === 'easy' ? '简单' :
               currentQuestion.difficulty === 'medium' ? '中等' : '困难'}
              ({currentQuestion.points}分)
            </Badge>
          </div>

          <h3 className="text-lg font-semibold">{currentQuestion.title}</h3>
          <p className="text-sm text-muted-foreground">{currentQuestion.description}</p>
          <p className="font-medium">{currentQuestion.question}</p>
        </div>

        {/* 答题区域 */}
        <div className="space-y-4">
          {currentQuestion.type === 'calculation' ? (
            <div className="space-y-2">
              <Label htmlFor="answer">请输入答案：</Label>
              <Input
                id="answer"
                type="number"
                step="0.1"
                placeholder="请输入计算结果"
                value={userAnswers[currentQuestion.id] || ''}
                onChange={(e) => setUserAnswers(prev => ({
                  ...prev,
                  [currentQuestion.id]: e.target.value
                }))}
              />
            </div>
          ) : (
            <RadioGroup
              value={userAnswers[currentQuestion.id] || ''}
              onValueChange={(value) => setUserAnswers(prev => ({
                ...prev,
                [currentQuestion.id]: value
              }))}
            >
              {currentQuestion.options?.map((option, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.charAt(0)} id={`option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}
        </div>

        {/* 提交按钮 */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
          >
            上一题
          </Button>
          
          <Button
            onClick={() => handleAnswerSubmit(userAnswers[currentQuestion.id] || '')}
            disabled={!userAnswers[currentQuestion.id]}
          >
            {currentQuestionIndex === totalQuestions - 1 ? '完成练习' : '下一题'}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          PE实战练习
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          通过练习巩固PE理论知识，提高实际应用能力
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="quiz">练习题目</TabsTrigger>
            <TabsTrigger value="result" disabled={!showResult}>练习结果</TabsTrigger>
            <TabsTrigger value="review">题目回顾</TabsTrigger>
          </TabsList>

          <TabsContent value="quiz" className="space-y-6">
            {!showResult && (
              <>
                {/* 进度条 */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>题目进度</span>
                    <span>{currentQuestionIndex + 1} / {totalQuestions}</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>

                {/* 题目内容 */}
                {renderQuestion()}
              </>
            )}
          </TabsContent>

          <TabsContent value="result" className="space-y-6">
            {quizResult && (
              <div className="space-y-6">
                {/* 成绩概览 */}
                <div className="text-center space-y-4">
                  <div className="flex items-center justify-center gap-2">
                    <Trophy className="h-8 w-8 text-yellow-500" />
                    <h3 className="text-2xl font-bold">练习完成！</h3>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">
                            {quizResult.correctAnswers}
                          </div>
                          <div className="text-sm text-muted-foreground">正确题数</div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">
                            {quizResult.accuracy.toFixed(1)}%
                          </div>
                          <div className="text-sm text-muted-foreground">正确率</div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-purple-600">
                            {quizResult.earnedPoints}
                          </div>
                          <div className="text-sm text-muted-foreground">获得分数</div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <div className={cn("text-2xl font-bold",
                            quizResult.accuracy >= 90 ? 'text-green-600' :
                            quizResult.accuracy >= 80 ? 'text-blue-600' :
                            quizResult.accuracy >= 70 ? 'text-orange-600' : 'text-red-600'
                          )}>
                            {quizResult.grade}
                          </div>
                          <div className="text-sm text-muted-foreground">评级</div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* 反馈信息 */}
                <Card>
                  <CardContent className="pt-6">
                    <p className="text-center text-lg">{quizResult.feedback}</p>
                  </CardContent>
                </Card>

                {/* 操作按钮 */}
                <div className="flex justify-center gap-4">
                  <Button onClick={restartQuiz}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    重新练习
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTab('review')}>
                    <Target className="h-4 w-4 mr-2" />
                    查看解析
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="review" className="space-y-6">
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">题目回顾与解析</h3>
              
              {peQuestions.map((question, index) => {
                const userAnswer = userAnswers[question.id];
                const isCorrect = question.type === 'calculation' ?
                  Math.abs(parseFloat(userAnswer || '0') - parseFloat(question.correctAnswer)) < 0.1 :
                  userAnswer === question.correctAnswer;

                return (
                  <Card key={question.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="pt-4">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">第{index + 1}题</span>
                            <Badge variant="outline">{question.title}</Badge>
                            {isCorrect ? (
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-600" />
                            )}
                          </div>
                          <Badge className={
                            question.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                            question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }>
                            {question.points}分
                          </Badge>
                        </div>

                        <div>
                          <p className="font-medium">{question.question}</p>
                          <p className="text-sm text-muted-foreground mt-1">{question.description}</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h5 className="font-semibold text-sm">您的答案：</h5>
                            <p className={cn("text-sm",
                              isCorrect ? 'text-green-600' : 'text-red-600'
                            )}>
                              {userAnswer || '未作答'}
                            </p>
                          </div>
                          <div>
                            <h5 className="font-semibold text-sm">正确答案：</h5>
                            <p className="text-sm text-green-600">{question.correctAnswer}</p>
                          </div>
                        </div>

                        <div>
                          <h5 className="font-semibold text-sm">解析：</h5>
                          <p className="text-sm text-muted-foreground whitespace-pre-line">
                            {question.explanation}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};