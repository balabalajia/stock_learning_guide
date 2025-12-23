/**
 * MACDPracticeQuiz - MACD实战练习组件
 * 
 * 功能说明：
 * - 提供MACD相关的练习题
 * - 包含计算题、信号识别题、背离分析题
 * - 实时反馈和详细解析
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Calculator, Target, BarChart3, BookOpen } from 'lucide-react';

/**
 * 练习题类型
 */
type QuestionType = 'calculation' | 'signal' | 'divergence' | 'comprehensive';

/**
 * 练习题接口
 */
interface Question {
  id: string;
  type: QuestionType;
  title: string;
  description: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

/**
 * 组件属性
 */
interface MACDPracticeQuizProps {
  className?: string;
}

/**
 * 练习题数据
 */
const QUESTIONS: Question[] = [
  {
    id: 'calc_1',
    type: 'calculation',
    title: 'MACD计算练习',
    description: '计算基础MACD指标值',
    question: '某股票的EMA12为11.50，EMA26为11.20，请计算DIF值（保留2位小数）',
    correctAnswer: '0.30',
    explanation: 'DIF = EMA12 - EMA26 = 11.50 - 11.20 = 0.30',
    difficulty: 'easy'
  },
  {
    id: 'calc_2',
    type: 'calculation',
    title: 'MACD柱状图计算',
    description: '计算MACD柱状图值',
    question: '已知DIF=0.25，DEA=0.15，请计算MACD柱状图值（保留2位小数）',
    correctAnswer: '0.20',
    explanation: 'MACD = (DIF - DEA) × 2 = (0.25 - 0.15) × 2 = 0.20',
    difficulty: 'easy'
  },
  {
    id: 'signal_1',
    type: 'signal',
    title: '金叉信号识别',
    description: '识别MACD金叉信号类型',
    question: 'DIF从-0.3上升到0.1，DEA从-0.2上升到0.05，当前DIF大于DEA，金叉位置在零轴上方。这是什么类型的金叉？',
    options: ['零轴上方金叉（强势金叉）', '零轴下方金叉（弱势金叉）', '零轴附近金叉', '假金叉'],
    correctAnswer: '零轴上方金叉（强势金叉）',
    explanation: '金叉发生在零轴上方，属于强势金叉，表示多头趋势中的回调结束，买入信号较为可靠。',
    difficulty: 'medium'
  },
  {
    id: 'divergence_1',
    type: 'divergence',
    title: '背离现象判断',
    description: '判断是否存在背离现象',
    question: '股价：第一个高点45元，第二个高点48元，第三个高点50元；MACD：第一个高点1.5，第二个高点1.2，第三个高点0.8。是否存在背离？',
    options: ['不存在背离', '存在底背离', '存在顶背离', '数据不足以判断'],
    correctAnswer: '存在顶背离',
    explanation: '股价连续创新高（45→48→50），但MACD连续创新低（1.5→1.2→0.8），形成明显的顶背离，预示可能的顶部反转。',
    difficulty: 'hard'
  }
];

/**
 * MACD实战练习组件
 */
const MACDPracticeQuiz: React.FC<MACDPracticeQuizProps> = ({ className = '' }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const currentQuestion = QUESTIONS[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === QUESTIONS.length - 1;

  /**
   * 提交答案
   */
  const handleSubmit = () => {
    const answer = currentQuestion.options ? selectedOption : userAnswer;
    const isCorrect = answer.toLowerCase().trim() === currentQuestion.correctAnswer.toLowerCase().trim();
    
    if (isCorrect) {
      setCorrectCount(prev => prev + 1);
    }
    
    setShowResult(true);
  };

  /**
   * 下一题
   */
  const handleNext = () => {
    if (isLastQuestion) {
      // 显示最终结果
      return;
    }

    setCurrentQuestionIndex(prev => prev + 1);
    setUserAnswer('');
    setSelectedOption('');
    setShowResult(false);
  };

  /**
   * 重新开始
   */
  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setSelectedOption('');
    setShowResult(false);
    setCorrectCount(0);
  };

  /**
   * 获取题目类型图标
   */
  const getQuestionIcon = (type: QuestionType) => {
    switch (type) {
      case 'calculation':
        return <Calculator className="h-4 w-4 text-blue-600" />;
      case 'signal':
        return <Target className="h-4 w-4 text-green-600" />;
      case 'divergence':
        return <BarChart3 className="h-4 w-4 text-purple-600" />;
      case 'comprehensive':
        return <BookOpen className="h-4 w-4 text-orange-600" />;
      default:
        return null;
    }
  };

  /**
   * 获取难度颜色
   */
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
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

  // 如果完成所有题目，显示最终结果
  if (isLastQuestion && showResult) {
    const score = Math.round((correctCount / QUESTIONS.length) * 100);

    return (
      <div className={`space-y-6 ${className}`}>
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              练习完成！
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <div className="text-4xl font-bold text-green-600">{score}分</div>
              <div className="text-lg">
                答对 {correctCount} / {QUESTIONS.length} 题
              </div>
              
              {score >= 80 && (
                <Alert className="border-green-200 bg-green-50">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>优秀！</strong> 您已经很好地掌握了MACD指标的应用。
                  </AlertDescription>
                </Alert>
              )}
              
              {score >= 60 && score < 80 && (
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertDescription className="text-yellow-800">
                    <strong>良好！</strong> 您对MACD有了基本的理解，建议继续练习提高。
                  </AlertDescription>
                </Alert>
              )}
              
              {score < 60 && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertDescription className="text-red-800">
                    <strong>需要加强！</strong> 建议重新学习MACD相关知识后再次练习。
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <div className="flex justify-center">
              <Button onClick={handleRestart} size="lg">
                重新练习
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getQuestionIcon(currentQuestion.type)}
            MACD实战练习
          </CardTitle>
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground">
              通过实战练习巩固MACD指标的理解和应用
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {currentQuestionIndex + 1} / {QUESTIONS.length}
              </span>
              <Badge className={getDifficultyColor(currentQuestion.difficulty)}>
                {currentQuestion.difficulty}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {!showResult ? (
            <>
              {/* 题目内容 */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">{currentQuestion.title}</h3>
                  <p className="text-muted-foreground mb-4">{currentQuestion.description}</p>
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="font-medium">{currentQuestion.question}</p>
                  </div>
                </div>

                {/* 答题区域 */}
                <div className="space-y-4">
                  {currentQuestion.options ? (
                    // 选择题
                    <div className="space-y-2">
                      {currentQuestion.options.map((option, index) => (
                        <label
                          key={index}
                          className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedOption === option ? 'border-blue-500 bg-blue-50' : 'hover:bg-muted'
                          }`}
                        >
                          <input
                            type="radio"
                            name="option"
                            value={option}
                            checked={selectedOption === option}
                            onChange={(e) => setSelectedOption(e.target.value)}
                            className="mr-3"
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    // 填空题
                    <div className="space-y-2">
                      <label className="text-sm font-medium">请输入您的答案：</label>
                      <Input
                        type="text"
                        placeholder="请输入答案"
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {/* 提交按钮 */}
                <div className="flex justify-end">
                  <Button 
                    onClick={handleSubmit}
                    disabled={currentQuestion.options ? !selectedOption : !userAnswer.trim()}
                  >
                    提交答案
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* 答题结果 */}
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {(currentQuestion.options ? selectedOption : userAnswer).toLowerCase().trim() === currentQuestion.correctAnswer.toLowerCase().trim() ? (
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  ) : (
                    <XCircle className="h-8 w-8 text-red-600" />
                  )}
                  <div>
                    <h3 className="text-lg font-semibold">
                      {(currentQuestion.options ? selectedOption : userAnswer).toLowerCase().trim() === currentQuestion.correctAnswer.toLowerCase().trim() ? '回答正确！' : '回答错误'}
                    </h3>
                    <p className="text-muted-foreground">
                      正确答案：{currentQuestion.correctAnswer}
                    </p>
                  </div>
                </div>

                <Alert>
                  <AlertDescription>
                    <strong>解析：</strong> {currentQuestion.explanation}
                  </AlertDescription>
                </Alert>
              </div>

              {/* 下一题按钮 */}
              <div className="flex justify-end">
                <Button onClick={handleNext}>
                  {isLastQuestion ? '查看结果' : '下一题'}
                </Button>
              </div>
            </>
          )}

          {/* 进度条 */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>练习进度</span>
              <span>{Math.round(((currentQuestionIndex + (showResult ? 1 : 0)) / QUESTIONS.length) * 100)}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${((currentQuestionIndex + (showResult ? 1 : 0)) / QUESTIONS.length) * 100}%` 
                }}
              ></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MACDPracticeQuiz;