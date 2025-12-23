/**
 * ROE实战练习组件
 * 
 * 功能说明：
 * - 提供多项选择题与判断题，巩固ROE与杜邦分析相关知识
 * - 支持即时判分与解析展示
 * - 输出练习总结与下一步学习建议
 * 
 * 教学目标：
 * - 强化对ROE计算与质量评估的理解
 * - 掌握杜邦分析法的实际应用
 * - 形成以现金流与可持续性为核心的分析思维
 */
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BookOpen, HelpCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

/**
 * 题目与答案类型
 */
interface QuizQuestion {
  id: string;
  type: 'single' | 'truefalse';
  question: string;
  options?: string[];
  answer: string; // 对于truefalse，使用 '正确' / '错误'
  explanation: string;
}

/**
 * 题库（简化版）
 */
const questions: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'single',
    question: '下列关于ROE的说法，哪项更为准确？',
    options: [
      'ROE越高企业就越好，无需其它指标',
      'ROE应结合盈利质量与现金流等维度综合评估',
      'ROE只受杠杆影响，与利润率无关',
      'ROE等同于净利润增长率'
    ],
    answer: 'ROE应结合盈利质量与现金流等维度综合评估',
    explanation: 'ROE是结果性指标，需结合现金流、可持续性、杠杆与一次性因素综合判断。'
  },
  {
    id: 'q2',
    type: 'truefalse',
    question: '杜邦分析法中，ROE = 净利率 × 总资产周转率 × 权益乘数。',
    answer: '正确',
    explanation: '该公式是杜邦分析的核心，将盈利能力、营运效率与杠杆三维度综合起来评估ROE。'
  },
  {
    id: 'q3',
    type: 'single',
    question: '若某公司ROE为16%，现金ROE为8%，非经常性损益占比为30%，下列判断更合理的是：',
    options: [
      '盈利质量较高，可积极配置',
      '现金匹配度与可持续性较弱，需谨慎评估',
      '杠杆很高导致ROE高，因此较好',
      'ROE足够高无需考虑其它因素'
    ],
    answer: '现金匹配度与可持续性较弱，需谨慎评估',
    explanation: '现金ROE显著低于ROE，且一次性损益占比偏高，盈利质量较弱。'
  },
];

/**
 * ROE实战练习主组件
 */
export const ROEPracticeQuiz: React.FC = () => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('quiz');

  /**
   * 计算得分与总结
   */
  const { score, summary, wrongIds } = useMemo(() => {
    let correct = 0;
    const wrong: string[] = [];
    for (const q of questions) {
      if (answers[q.id] === q.answer) correct += 1;
      else wrong.push(q.id);
    }
    const total = questions.length;
    const score = Math.round((correct / total) * 100);
    const summary = score >= 85 ? '表现优秀，已较好掌握ROE与杜邦分析核心知识。' :
      score >= 70 ? '表现良好，建议加强对盈利质量与现金流匹配度的理解。' :
      '基础掌握一般，建议复习ROE计算、杜邦公式与质量评估方法。';
    return { score, summary, wrongIds: wrong };
  }, [answers]);

  /**
   * 提交答案
   */
  const submit = () => {
    setSubmitted(true);
    setActiveTab('results');
  };

  /**
   * 重置练习
   */
  const reset = () => {
    setAnswers({});
    setSubmitted(false);
    setActiveTab('quiz');
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          ROE实战练习
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          通过练习巩固ROE与杜邦分析知识，形成实战分析思维
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="quiz">练习题</TabsTrigger>
            <TabsTrigger value="results" disabled={!submitted}>结果与解析</TabsTrigger>
            <TabsTrigger value="guide">练习指南</TabsTrigger>
          </TabsList>

          <TabsContent value="quiz" className="space-y-6">
            <div className="space-y-4">
              {questions.map((q) => (
                <div key={q.id} className="p-4 border rounded-lg space-y-3">
                  <div className="font-medium flex items-center gap-2">
                    <HelpCircle className="h-4 w-4" />
                    {q.question}
                  </div>
                  {q.type === 'single' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {q.options!.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={q.id}
                            value={opt}
                            checked={answers[q.id] === opt}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          />
                          <span className="text-sm">{opt}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="flex gap-4">
                      {['正确', '错误'].map((opt) => (
                        <label key={opt} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name={q.id}
                            value={opt}
                            checked={answers[q.id] === opt}
                            onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          />
                          <span className="text-sm">{opt}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Button onClick={submit} className="flex-1">提交答案</Button>
              <Button variant="outline" onClick={reset}>重置</Button>
            </div>
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {submitted && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">得分</span>
                    <div className="text-xl font-semibold">{score} 分</div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">表现</span>
                    <div className="text-sm">{summary}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-muted">
                    <span className="text-sm text-muted-foreground">错题数</span>
                    <div className="text-xl font-semibold text-primary">{wrongIds.length}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4" /> 题目解析
                  </h3>
                  <div className="space-y-3">
                    {questions.map((q) => (
                      <div key={`exp-${q.id}`} className="p-3 rounded-md border">
                        <div className="text-sm font-medium">{q.question}</div>
                        <div className="text-sm mt-1">正确答案：{q.answer}</div>
                        <div className="text-xs text-muted-foreground mt-1">{q.explanation}</div>
                        {wrongIds.includes(q.id) && (
                          <div className="mt-2 text-xs text-destructive flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" />
                            本题作答错误，建议复习相关知识点
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="guide" className="space-y-4">
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">练习指南</h3>
              <ul className="list-disc pl-5 text-sm space-y-1">
                <li>先掌握ROE定义与计算，再理解杜邦分解的三大因子</li>
                <li>从现金流与可持续性评估盈利质量，避免被一次性因素误导</li>
                <li>适度使用杠杆，关注负债结构与财务安全边际</li>
                <li>结合行业对比与历史数据，形成稳健的判断框架</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};