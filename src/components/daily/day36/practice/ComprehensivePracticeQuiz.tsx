/**
 * 综合分析实战练习组件
 * 
 * 功能说明：
 * - 提供技术指标综合应用的实战练习
 * - 包含案例分析、判断题、计算题等多种题型
 * - 提供详细的解析和学习反馈
 * - 帮助用户巩固技术指标综合应用知识
 * 
 * 设计理念：
 * - 实战导向，贴近真实交易场景
 * - 循序渐进，从简单到复杂
 * - 互动性强，即时反馈
 * - 教育性强，详细解析每个知识点
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  CheckCircle, 
  XCircle, 
  Target, 
  BarChart3,
  TrendingUp,
  AlertTriangle,
  Star,
  RefreshCw,
  Award
} from 'lucide-react';

// 题目类型
type QuestionType = 'single_choice' | 'multiple_choice' | 'case_analysis' | 'calculation';

// 题目接口
interface Question {
  id: string;
  type: QuestionType;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  title: string;
  description: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation: string;
  points: number;
  chartData?: any; // 图表数据（模拟）
}

// 用户答案
interface UserAnswer {
  questionId: string;
  answer: string | string[];
  isCorrect: boolean;
  timeSpent: number;
}

// 练习结果
interface PracticeResult {
  totalQuestions: number;
  correctAnswers: number;
  totalPoints: number;
  earnedPoints: number;
  accuracy: number;
  timeSpent: number;
  categoryScores: Record<string, { correct: number; total: number }>;
}

// 题库数据
const QUESTION_BANK: Question[] = [
  {
    id: 'q1',
    type: 'single_choice',
    category: '指标组合',
    difficulty: 'easy',
    title: '基础指标组合选择',
    description: '对于稳健型投资者，以下哪种指标组合最为合适？',
    options: [
      'A. 5日均线 + KDJ + RSI',
      'B. 20日均线 + MACD + 成交量',
      'C. 布林带 + CCI + VRSI',
      'D. DMI + ADX + OBV'
    ],
    correctAnswer: 'B',
    explanation: '稳健型投资者应选择较为稳定、滞后性适中的指标组合。20日均线能较好反映中期趋势，MACD提供趋势确认，成交量验证走势有效性，这个组合既能捕捉趋势又能避免过多假信号。',
    points: 10
  },
  {
    id: 'q2',
    type: 'multiple_choice',
    category: '信号确认',
    difficulty: 'medium',
    title: '多重信号确认',
    description: '以下哪些情况可以作为强烈买入信号的确认？（多选）',
    options: [
      'A. 股价突破20日均线且MACD金叉',
      'B. RSI从30以下回升至50',
      'C. 成交量放大1.5倍以上',
      'D. KDJ在20以下形成金叉',
      'E. 股价跌破支撑位'
    ],
    correctAnswer: ['A', 'B', 'C', 'D'],
    explanation: '强烈买入信号需要多个维度的确认：A项显示趋势突破和动能确认；B项显示超卖修复；C项显示资金介入；D项显示短期时机。E项是负面信号，不应选择。',
    points: 15
  },
  {
    id: 'q3',
    type: 'case_analysis',
    category: '案例分析',
    difficulty: 'hard',
    title: '综合技术分析案例',
    description: `
某股票当前技术状态：
- 股价：25.80元，站上20日均线（25.20元）
- MACD：DIF线0.15，DEA线0.08，柱状线转正
- RSI：62.5
- KDJ：K线75，D线68，J线89
- 成交量：较前日放大80%
- 价格位置：接近前期阻力位26.50元

请分析该股票的技术状态并给出操作建议。
    `,
    options: [
      'A. 强烈买入，技术指标全面向好',
      'B. 适量买入，但需关注阻力位压力',
      'C. 观望等待，指标存在分歧',
      'D. 卖出，技术指标已经超买'
    ],
    correctAnswer: 'B',
    explanation: `
技术分析：
1. 趋势状态：股价站上20日均线，MACD金叉且在零轴上方，趋势向好
2. 动能状态：成交量放大80%，显示资金积极介入
3. 超买状态：RSI 62.5处于正常偏强区域，KDJ偏高但未极端超买
4. 关键位置：接近前期阻力位，需要观察突破情况

综合判断：技术面偏向积极，但需要关注阻力位的突破情况。建议适量买入，如果有效突破阻力位可以加仓，如果遇阻回落则减仓观望。
    `,
    points: 25
  },
  {
    id: 'q4',
    type: 'calculation',
    category: '指标计算',
    difficulty: 'medium',
    title: 'RSI计算与应用',
    description: `
某股票最近14天的收盘价变化如下：
上涨天数：8天，平均涨幅：2.1%
下跌天数：6天，平均跌幅：1.8%

请计算该股票的RSI值（保留一位小数）。
    `,
    options: [],
    correctAnswer: '53.8',
    explanation: `
RSI计算公式：RSI = 100 - 100/(1 + RS)
其中 RS = 平均涨幅/平均跌幅

计算过程：
1. RS = 2.1/1.8 = 1.167
2. RSI = 100 - 100/(1 + 1.167) = 100 - 100/2.167 = 100 - 46.15 = 53.85

四舍五入后为53.8，表示该股票处于中性偏强状态。
    `,
    points: 20
  },
  {
    id: 'q5',
    type: 'single_choice',
    category: '风险控制',
    difficulty: 'medium',
    title: '技术分析风险控制',
    description: '在技术指标发出买入信号后，最重要的风险控制措施是什么？',
    options: [
      'A. 立即全仓买入以获得最大收益',
      'B. 设置止损位并严格执行',
      'C. 等待更多指标确认再操作',
      'D. 忽略基本面只看技术面'
    ],
    correctAnswer: 'B',
    explanation: '技术分析虽然有一定的准确性，但市场存在不确定性，任何信号都可能失效。设置止损位是最重要的风险控制措施，可以在判断错误时及时止损，避免更大损失。通常建议止损位设在关键技术位下方3-5%。',
    points: 15
  },
  {
    id: 'q6',
    type: 'multiple_choice',
    category: '市场环境',
    difficulty: 'hard',
    title: '不同市场环境的指标应用',
    description: '在震荡市场中，以下哪些指标组合更为有效？（多选）',
    options: [
      'A. RSI + KDJ',
      'B. 布林带 + CCI',
      'C. 长期均线系统',
      'D. MACD + DMI',
      'E. 威廉指标 + 随机指标'
    ],
    correctAnswer: ['A', 'B', 'E'],
    explanation: '震荡市场的特点是缺乏明确趋势，价格在一定区间内波动。此时应选择震荡类指标：A项RSI+KDJ能很好地识别超买超卖；B项布林带+CCI能确定价格区间和极值；E项威廉指标+随机指标都是优秀的震荡指标。C项长期均线和D项MACD+DMI更适合趋势市场。',
    points: 20
  }
];

export const ComprehensivePracticeQuiz: React.FC = () => {
  // 状态管理
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<string | string[]>('');
  const [showExplanation, setShowExplanation] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [startTime, setStartTime] = useState<number>(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());

  const currentQuestion = QUESTION_BANK[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === QUESTION_BANK.length - 1;

  /**
   * 检查答案是否正确
   */
  const checkAnswer = useCallback((userAnswer: string | string[], correctAnswer: string | string[]) => {
    if (Array.isArray(correctAnswer)) {
      if (!Array.isArray(userAnswer)) return false;
      return correctAnswer.length === userAnswer.length && 
             correctAnswer.every(answer => userAnswer.includes(answer));
    }
    return userAnswer === correctAnswer;
  }, []);

  /**
   * 提交当前题目答案
   */
  const submitAnswer = useCallback(() => {
    const timeSpent = Date.now() - questionStartTime;
    const isCorrect = checkAnswer(currentAnswer, currentQuestion.correctAnswer);
    
    const newAnswer: UserAnswer = {
      questionId: currentQuestion.id,
      answer: currentAnswer,
      isCorrect,
      timeSpent
    };
    
    setUserAnswers(prev => [...prev, newAnswer]);
    setShowExplanation(true);
  }, [currentAnswer, currentQuestion, questionStartTime, checkAnswer]);

  /**
   * 下一题
   */
  const nextQuestion = useCallback(() => {
    if (isLastQuestion) {
      setQuizCompleted(true);
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setCurrentAnswer('');
      setShowExplanation(false);
      setQuestionStartTime(Date.now());
    }
  }, [isLastQuestion]);

  /**
   * 重新开始练习
   */
  const restartQuiz = useCallback(() => {
    setCurrentQuestionIndex(0);
    setUserAnswers([]);
    setCurrentAnswer('');
    setShowExplanation(false);
    setQuizCompleted(false);
    setStartTime(Date.now());
    setQuestionStartTime(Date.now());
  }, []);

  /**
   * 计算练习结果
   */
  const practiceResult = useMemo((): PracticeResult => {
    const totalQuestions = QUESTION_BANK.length;
    const correctAnswers = userAnswers.filter(answer => answer.isCorrect).length;
    const totalPoints = QUESTION_BANK.reduce((sum, q) => sum + q.points, 0);
    const earnedPoints = userAnswers.reduce((sum, answer) => {
      const question = QUESTION_BANK.find(q => q.id === answer.questionId);
      return sum + (answer.isCorrect ? (question?.points || 0) : 0);
    }, 0);
    const accuracy = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;
    const timeSpent = Date.now() - startTime;
    
    // 按类别统计
    const categoryScores: Record<string, { correct: number; total: number }> = {};
    QUESTION_BANK.forEach(question => {
      if (!categoryScores[question.category]) {
        categoryScores[question.category] = { correct: 0, total: 0 };
      }
      categoryScores[question.category].total++;
      
      const userAnswer = userAnswers.find(a => a.questionId === question.id);
      if (userAnswer?.isCorrect) {
        categoryScores[question.category].correct++;
      }
    });
    
    return {
      totalQuestions,
      correctAnswers,
      totalPoints,
      earnedPoints,
      accuracy,
      timeSpent,
      categoryScores
    };
  }, [userAnswers, startTime]);

  /**
   * 获取难度颜色
   */
  const getDifficultyColor = useCallback((difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'hard': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  }, []);

  /**
   * 获取难度文本
   */
  const getDifficultyText = useCallback((difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '简单';
      case 'medium': return '中等';
      case 'hard': return '困难';
      default: return '未知';
    }
  }, []);

  /**
   * 渲染题目选项
   */
  const renderQuestionOptions = useCallback(() => {
    if (!currentQuestion.options) {
      // 计算题
      return (
        <div className="space-y-2">
          <Label htmlFor="calculation-answer">请输入计算结果：</Label>
          <Input
            id="calculation-answer"
            type="text"
            value={currentAnswer as string}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            placeholder="输入数值答案"
          />
        </div>
      );
    }

    if (currentQuestion.type === 'multiple_choice') {
      // 多选题
      return (
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <div key={index} className="flex items-center space-x-2">
              <Checkbox
                id={`option-${index}`}
                checked={(currentAnswer as string[]).includes(option.charAt(0))}
                onCheckedChange={(checked) => {
                  const optionValue = option.charAt(0);
                  if (checked) {
                    setCurrentAnswer(prev => [...(prev as string[]), optionValue]);
                  } else {
                    setCurrentAnswer(prev => (prev as string[]).filter(a => a !== optionValue));
                  }
                }}
              />
              <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                {option}
              </Label>
            </div>
          ))}
        </div>
      );
    }

    // 单选题
    return (
      <RadioGroup value={currentAnswer as string} onValueChange={setCurrentAnswer}>
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <div key={index} className="flex items-center space-x-2">
              <RadioGroupItem value={option.charAt(0)} id={`option-${index}`} />
              <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                {option}
              </Label>
            </div>
          ))}
        </div>
      </RadioGroup>
    );
  }, [currentQuestion, currentAnswer]);

  if (quizCompleted) {
    // 显示练习结果
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-600" />
              练习完成！
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* 总体成绩 */}
            <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {practiceResult.correctAnswers}/{practiceResult.totalQuestions}
                  </div>
                  <div className="text-sm text-muted-foreground">正确题数</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {practiceResult.accuracy.toFixed(1)}%
                  </div>
                  <div className="text-sm text-muted-foreground">正确率</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {practiceResult.earnedPoints}/{practiceResult.totalPoints}
                  </div>
                  <div className="text-sm text-muted-foreground">得分</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {Math.round(practiceResult.timeSpent / 1000 / 60)}
                  </div>
                  <div className="text-sm text-muted-foreground">用时(分钟)</div>
                </div>
              </div>
            </div>

            {/* 分类成绩 */}
            <div className="space-y-3">
              <h4 className="font-medium">各类别成绩</h4>
              {Object.entries(practiceResult.categoryScores).map(([category, score]) => (
                <div key={category} className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="font-medium">{category}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">
                      {score.correct}/{score.total}
                    </span>
                    <Progress 
                      value={(score.correct / score.total) * 100} 
                      className="w-20 h-2"
                    />
                    <span className="text-sm font-medium">
                      {((score.correct / score.total) * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* 成绩评价 */}
            <div className={`p-4 border rounded-lg ${
              practiceResult.accuracy >= 80 ? 'bg-green-50 border-green-200' :
              practiceResult.accuracy >= 60 ? 'bg-yellow-50 border-yellow-200' :
              'bg-red-50 border-red-200'
            }`}>
              <h4 className={`font-medium mb-2 ${
                practiceResult.accuracy >= 80 ? 'text-green-800' :
                practiceResult.accuracy >= 60 ? 'text-yellow-800' :
                'text-red-800'
              }`}>
                {practiceResult.accuracy >= 80 ? '🎉 优秀！' :
                 practiceResult.accuracy >= 60 ? '👍 良好！' :
                 '💪 继续努力！'}
              </h4>
              <p className={`text-sm ${
                practiceResult.accuracy >= 80 ? 'text-green-700' :
                practiceResult.accuracy >= 60 ? 'text-yellow-700' :
                'text-red-700'
              }`}>
                {practiceResult.accuracy >= 80 ? 
                  '你对技术指标综合应用的掌握非常好！可以尝试更复杂的实战分析。' :
                 practiceResult.accuracy >= 60 ? 
                  '你已经掌握了基本的技术指标应用，建议多练习案例分析题。' :
                  '建议回顾相关理论知识，多做基础练习题巩固基础。'}
              </p>
            </div>

            <div className="flex gap-3">
              <Button onClick={restartQuiz} className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                重新练习
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 进度条 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              题目 {currentQuestionIndex + 1} / {QUESTION_BANK.length}
            </span>
            <span className="text-sm text-muted-foreground">
              已完成 {Math.round(((currentQuestionIndex) / QUESTION_BANK.length) * 100)}%
            </span>
          </div>
          <Progress value={((currentQuestionIndex) / QUESTION_BANK.length) * 100} />
        </CardContent>
      </Card>

      {/* 当前题目 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              {currentQuestion.title}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{currentQuestion.category}</Badge>
              <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
                {getDifficultyText(currentQuestion.difficulty)}
              </Badge>
              <Badge variant="secondary">{currentQuestion.points}分</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 题目描述 */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <pre className="whitespace-pre-wrap text-sm">{currentQuestion.description}</pre>
          </div>

          {/* 题目选项 */}
          {!showExplanation && (
            <div className="space-y-4">
              {renderQuestionOptions()}
              
              <div className="flex justify-end">
                <Button 
                  onClick={submitAnswer}
                  disabled={!currentAnswer || (Array.isArray(currentAnswer) && currentAnswer.length === 0)}
                >
                  提交答案
                </Button>
              </div>
            </div>
          )}

          {/* 答案解析 */}
          {showExplanation && (
            <div className="space-y-4">
              <div className={`p-4 border rounded-lg ${
                checkAnswer(currentAnswer, currentQuestion.correctAnswer) 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  {checkAnswer(currentAnswer, currentQuestion.correctAnswer) ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                  <span className={`font-medium ${
                    checkAnswer(currentAnswer, currentQuestion.correctAnswer) 
                      ? 'text-green-800' 
                      : 'text-red-800'
                  }`}>
                    {checkAnswer(currentAnswer, currentQuestion.correctAnswer) ? '回答正确！' : '回答错误'}
                  </span>
                </div>
                <div className="text-sm">
                  <div className="mb-1">
                    <strong>你的答案：</strong>
                    {Array.isArray(currentAnswer) ? currentAnswer.join(', ') : currentAnswer}
                  </div>
                  <div>
                    <strong>正确答案：</strong>
                    {Array.isArray(currentQuestion.correctAnswer) 
                      ? currentQuestion.correctAnswer.join(', ') 
                      : currentQuestion.correctAnswer}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-800 mb-2">📖 详细解析</h4>
                <div className="text-sm text-blue-700 whitespace-pre-wrap">
                  {currentQuestion.explanation}
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={nextQuestion}>
                  {isLastQuestion ? '查看结果' : '下一题'}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 练习说明 */}
      <Card>
        <CardHeader>
          <CardTitle>练习说明</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div>• <strong>题型说明：</strong>包含单选题、多选题、案例分析题和计算题</div>
          <div>• <strong>评分标准：</strong>简单题10-15分，中等题15-20分，困难题20-25分</div>
          <div>• <strong>通过标准：</strong>总分60%以上为合格，80%以上为优秀</div>
          <div>• <strong>学习建议：</strong>认真阅读解析，理解每个知识点的应用场景</div>
        </CardContent>
      </Card>
    </div>
  );
};