/**
 * 盘口语言解读器组件
 * 
 * 功能描述：
 * - 解读盘口信息的含义
 * - 提供盘口语言学习功能
 * - 分析盘口背后的主力意图
 * - 帮助用户理解盘口信号
 * 
 * 设计特点：
 * - 交互式盘口场景学习
 * - 实时盘口信号解读
 * - 多种盘口模式展示
 * - 详细的解读说明
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Brain, 
  Target, 
  AlertCircle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Lightbulb
} from 'lucide-react';

/**
 * 盘口场景接口定义
 */
interface OrderBookScenario {
  id: string;
  title: string;
  description: string;
  buyOrders: Array<{ price: number; volume: number }>;
  sellOrders: Array<{ price: number; volume: number }>;
  signals: string[];
  interpretation: string;
  mainForceIntent: string;
  tradingAdvice: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

/**
 * 学习进度接口定义
 */
interface LearningProgress {
  totalScenarios: number;
  completedScenarios: number;
  correctAnswers: number;
  accuracy: number;
}

/**
 * 盘口语言解读器组件
 * 
 * @returns {JSX.Element} 盘口语言解读器组件
 */
export const OrderBookLanguage: React.FC = () => {
  const [currentScenario, setCurrentScenario] = useState<OrderBookScenario | null>(null);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [showAnswer, setShowAnswer] = useState(false);
  const [progress, setProgress] = useState<LearningProgress>({
    totalScenarios: 0,
    completedScenarios: 0,
    correctAnswers: 0,
    accuracy: 0
  });
  const [activeTab, setActiveTab] = useState('learning');

  /**
   * 预定义的盘口场景数据
   */
  const scenarios: OrderBookScenario[] = [
    {
      id: '1',
      title: '主力吸筹模式',
      description: '观察以下盘口信息，判断主力意图',
      buyOrders: [
        { price: 10.45, volume: 1200 },
        { price: 10.44, volume: 800 },
        { price: 10.43, volume: 1500 },
        { price: 10.42, volume: 2000 },
        { price: 10.41, volume: 3000 }
      ],
      sellOrders: [
        { price: 10.46, volume: 500 },
        { price: 10.47, volume: 300 },
        { price: 10.48, volume: 400 },
        { price: 10.49, volume: 600 },
        { price: 10.50, volume: 800 }
      ],
      signals: [
        '买盘挂单量逐级递增',
        '卖盘挂单量相对较小',
        '买一到买五形成托盘',
        '卖盘压力不大'
      ],
      interpretation: '主力在低位大量挂买单，形成强力托盘，同时卖盘压力较小，显示主力有吸筹意图。',
      mainForceIntent: '主力正在吸筹建仓，希望在当前价位附近收集筹码。',
      tradingAdvice: '可以考虑跟随主力建仓，但要注意控制仓位，设置止损。',
      difficulty: 'easy'
    },
    {
      id: '2',
      title: '主力出货模式',
      description: '分析盘口特征，识别主力出货信号',
      buyOrders: [
        { price: 12.45, volume: 300 },
        { price: 12.44, volume: 200 },
        { price: 12.43, volume: 400 },
        { price: 12.42, volume: 500 },
        { price: 12.41, volume: 600 }
      ],
      sellOrders: [
        { price: 12.46, volume: 2000 },
        { price: 12.47, volume: 2500 },
        { price: 12.48, volume: 3000 },
        { price: 12.49, volume: 1800 },
        { price: 12.50, volume: 2200 }
      ],
      signals: [
        '卖盘挂单量明显偏大',
        '买盘挂单量相对较小',
        '卖一到卖五形成压盘',
        '上方抛压沉重'
      ],
      interpretation: '主力在高位大量挂卖单，形成明显压盘，买盘力量不足，显示主力有出货意图。',
      mainForceIntent: '主力正在出货，希望在高位派发筹码给散户。',
      tradingAdvice: '应该谨慎操作，考虑减仓或观望，避免接盘。',
      difficulty: 'medium'
    },
    {
      id: '3',
      title: '主力洗盘模式',
      description: '识别主力洗盘手法，判断真假突破',
      buyOrders: [
        { price: 11.25, volume: 800 },
        { price: 11.24, volume: 1200 },
        { price: 11.23, volume: 600 },
        { price: 11.22, volume: 1500 },
        { price: 11.21, volume: 2000 }
      ],
      sellOrders: [
        { price: 11.26, volume: 1000 },
        { price: 11.27, volume: 800 },
        { price: 11.28, volume: 1200 },
        { price: 11.29, volume: 600 },
        { price: 11.30, volume: 400 }
      ],
      signals: [
        '买卖盘力量相对均衡',
        '挂单量时大时小',
        '盘口变化频繁',
        '价格在区间震荡'
      ],
      interpretation: '主力通过频繁变换盘口挂单，制造震荡走势，意图洗出不坚定的筹码。',
      mainForceIntent: '主力在洗盘，清洗浮筹，为后续拉升做准备。',
      tradingAdvice: '如果基本面良好，可以考虑逢低加仓，但要控制风险。',
      difficulty: 'hard'
    },
    {
      id: '4',
      title: '盘口陷阱模式',
      description: '识别虚假盘口信号，避免陷阱',
      buyOrders: [
        { price: 9.85, volume: 5000 },
        { price: 9.84, volume: 3000 },
        { price: 9.83, volume: 2000 },
        { price: 9.82, volume: 1000 },
        { price: 9.81, volume: 500 }
      ],
      sellOrders: [
        { price: 9.86, volume: 100 },
        { price: 9.87, volume: 200 },
        { price: 9.88, volume: 150 },
        { price: 9.89, volume: 300 },
        { price: 9.90, volume: 250 }
      ],
      signals: [
        '买一挂单异常巨大',
        '卖盘挂单极少',
        '买盘看似强势',
        '但成交量萎缩'
      ],
      interpretation: '主力故意挂大单制造买盘强势假象，实际可能是诱多陷阱。',
      mainForceIntent: '主力设置陷阱，诱导散户买入，然后撤单出货。',
      tradingAdvice: '保持警惕，观察实际成交情况，不要被表面现象迷惑。',
      difficulty: 'hard'
    }
  ];

  /**
   * 盘口语言知识点
   */
  const knowledgePoints = [
    {
      title: '托盘现象',
      description: '买盘挂单量逐级递增，形成强力支撑',
      signal: '主力吸筹或护盘意图',
      example: '买一100手，买二200手，买三300手...'
    },
    {
      title: '压盘现象',
      description: '卖盘挂单量巨大，形成明显阻力',
      signal: '主力出货或压制股价',
      example: '卖一5000手，卖二3000手，卖三2000手...'
    },
    {
      title: '夹板现象',
      description: '买卖盘同时挂大单，价格被锁定',
      signal: '主力控盘，准备变盘',
      example: '买一卖一都有大单，价格不动'
    },
    {
      title: '倒挂现象',
      description: '买盘价格高于卖盘价格',
      signal: '系统错误或特殊操作',
      example: '买一10.50元，卖一10.49元'
    }
  ];

  /**
   * 获取随机场景
   */
  const getRandomScenario = (): OrderBookScenario => {
    const randomIndex = Math.floor(Math.random() * scenarios.length);
    return scenarios[randomIndex];
  };

  /**
   * 开始新的学习场景
   */
  const startNewScenario = () => {
    const scenario = getRandomScenario();
    setCurrentScenario(scenario);
    setUserAnswer('');
    setShowAnswer(false);
  };

  /**
   * 提交答案
   */
  const submitAnswer = () => {
    if (!currentScenario || !userAnswer.trim()) return;
    
    setShowAnswer(true);
    
    // 更新学习进度
    setProgress(prev => {
      const newCompleted = prev.completedScenarios + 1;
      const isCorrect = userAnswer.toLowerCase().includes(currentScenario.mainForceIntent.toLowerCase().substring(0, 2));
      const newCorrect = prev.correctAnswers + (isCorrect ? 1 : 0);
      
      return {
        totalScenarios: scenarios.length,
        completedScenarios: newCompleted,
        correctAnswers: newCorrect,
        accuracy: newCompleted > 0 ? (newCorrect / newCompleted) * 100 : 0
      };
    });
  };

  /**
   * 获取难度标签样式
   */
  const getDifficultyStyle = (difficulty: string): string => {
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

  /**
   * 获取难度中文名称
   */
  const getDifficultyName = (difficulty: string): string => {
    switch (difficulty) {
      case 'easy':
        return '初级';
      case 'medium':
        return '中级';
      case 'hard':
        return '高级';
      default:
        return '未知';
    }
  };

  /**
   * 组件初始化
   */
  useEffect(() => {
    startNewScenario();
  }, []);

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          盘口语言解读器
        </CardTitle>
        <p className="text-sm text-gray-600">
          学习盘口语言，理解主力意图，提升交易技能
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="learning">互动学习</TabsTrigger>
            <TabsTrigger value="knowledge">知识点</TabsTrigger>
            <TabsTrigger value="progress">学习进度</TabsTrigger>
          </TabsList>

          {/* 互动学习 */}
          <TabsContent value="learning" className="space-y-6">
            {currentScenario && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 盘口展示 */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{currentScenario.title}</h3>
                    <Badge className={getDifficultyStyle(currentScenario.difficulty)}>
                      {getDifficultyName(currentScenario.difficulty)}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-gray-600">{currentScenario.description}</p>

                  {/* 五档盘口 */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-3 text-center">五档盘口</h4>
                    
                    {/* 卖盘 */}
                    <div className="space-y-1 mb-4">
                      {currentScenario.sellOrders.map((order, index) => (
                        <div key={index} className="flex justify-between items-center py-1 px-2 bg-green-50 rounded">
                          <span className="text-sm text-gray-600">卖{5-index}</span>
                          <span className="font-mono text-green-600">{order.price.toFixed(2)}</span>
                          <span className="text-sm text-green-600">{order.volume}</span>
                        </div>
                      )).reverse()}
                    </div>

                    {/* 分割线 */}
                    <div className="border-t border-gray-300 my-2"></div>

                    {/* 买盘 */}
                    <div className="space-y-1">
                      {currentScenario.buyOrders.map((order, index) => (
                        <div key={index} className="flex justify-between items-center py-1 px-2 bg-red-50 rounded">
                          <span className="text-sm text-gray-600">买{index+1}</span>
                          <span className="font-mono text-red-600">{order.price.toFixed(2)}</span>
                          <span className="text-sm text-red-600">{order.volume}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 盘口信号 */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-3">观察到的信号</h4>
                    <div className="space-y-2">
                      {currentScenario.signals.map((signal, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-blue-600" />
                          <span className="text-sm">{signal}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 答题区域 */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">你的分析</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        请分析这个盘口反映的主力意图：
                      </label>
                      <textarea
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        placeholder="请输入你的分析..."
                        className="w-full h-32 p-3 border rounded-lg resize-none"
                        disabled={showAnswer}
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        onClick={submitAnswer}
                        disabled={!userAnswer.trim() || showAnswer}
                        className="flex items-center gap-1"
                      >
                        <Brain className="w-4 h-4" />
                        提交分析
                      </Button>
                      <Button 
                        variant="outline"
                        onClick={startNewScenario}
                        className="flex items-center gap-1"
                      >
                        <RefreshCw className="w-4 h-4" />
                        下一题
                      </Button>
                    </div>

                    {/* 答案解析 */}
                    {showAnswer && (
                      <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                        <h4 className="font-semibold text-blue-800">标准解析</h4>
                        
                        <div className="space-y-3 text-sm">
                          <div>
                            <span className="font-medium text-blue-700">盘口解读：</span>
                            <p className="text-blue-600 mt-1">{currentScenario.interpretation}</p>
                          </div>
                          
                          <div>
                            <span className="font-medium text-blue-700">主力意图：</span>
                            <p className="text-blue-600 mt-1">{currentScenario.mainForceIntent}</p>
                          </div>
                          
                          <div>
                            <span className="font-medium text-blue-700">操作建议：</span>
                            <p className="text-blue-600 mt-1">{currentScenario.tradingAdvice}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* 知识点 */}
          <TabsContent value="knowledge" className="space-y-6">
            <h3 className="text-lg font-semibold">盘口语言知识点</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {knowledgePoints.map((point, index) => (
                <Card key={index} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-blue-600" />
                      <h4 className="font-semibold">{point.title}</h4>
                    </div>
                    
                    <p className="text-sm text-gray-600">{point.description}</p>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-yellow-600" />
                        <span className="text-sm font-medium">信号含义：</span>
                      </div>
                      <p className="text-sm text-yellow-700 pl-6">{point.signal}</p>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium">典型例子：</span>
                      </div>
                      <p className="text-sm text-green-700 pl-6 font-mono">{point.example}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* 学习提示 */}
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h4 className="text-sm font-semibold text-yellow-800 mb-2">学习提示</h4>
              <div className="text-xs text-yellow-700 space-y-1">
                <p>• 盘口语言需要结合成交量、K线形态等多维度分析</p>
                <p>• 主力可能制造虚假信号，要注意识别陷阱</p>
                <p>• 不同市场环境下，同样的盘口可能有不同含义</p>
                <p>• 多练习、多观察，逐步提高盘口解读能力</p>
              </div>
            </div>
          </TabsContent>

          {/* 学习进度 */}
          <TabsContent value="progress" className="space-y-6">
            <h3 className="text-lg font-semibold">学习进度统计</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4 text-center">
                <div className="space-y-2">
                  <CheckCircle className="w-8 h-8 mx-auto text-green-600" />
                  <div className="text-2xl font-bold text-green-600">
                    {progress.completedScenarios}
                  </div>
                  <div className="text-sm text-gray-600">已完成场景</div>
                </div>
              </Card>
              
              <Card className="p-4 text-center">
                <div className="space-y-2">
                  <Target className="w-8 h-8 mx-auto text-blue-600" />
                  <div className="text-2xl font-bold text-blue-600">
                    {progress.correctAnswers}
                  </div>
                  <div className="text-sm text-gray-600">正确分析</div>
                </div>
              </Card>
              
              <Card className="p-4 text-center">
                <div className="space-y-2">
                  <Brain className="w-8 h-8 mx-auto text-purple-600" />
                  <div className="text-2xl font-bold text-purple-600">
                    {progress.accuracy.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">准确率</div>
                </div>
              </Card>
            </div>

            {/* 学习建议 */}
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-3">学习建议</h4>
              <div className="space-y-2 text-sm">
                {progress.accuracy >= 80 ? (
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="w-4 h-4" />
                    <span>表现优秀！继续保持，可以尝试更高难度的场景。</span>
                  </div>
                ) : progress.accuracy >= 60 ? (
                  <div className="flex items-center gap-2 text-yellow-600">
                    <AlertCircle className="w-4 h-4" />
                    <span>进步明显！建议多练习中级场景，巩固基础知识。</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-red-600">
                    <XCircle className="w-4 h-4" />
                    <span>需要加强练习！建议先学习知识点，然后从初级场景开始。</span>
                  </div>
                )}
                
                <p className="text-gray-600 mt-2">
                  建议每天练习3-5个场景，持续学习可以显著提高盘口解读能力。
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};