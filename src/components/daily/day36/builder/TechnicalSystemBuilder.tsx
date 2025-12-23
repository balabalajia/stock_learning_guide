/**
 * 技术分析体系构建器组件
 * 
 * 功能说明：
 * - 引导用户构建个人技术分析体系
 * - 提供体系模板和自定义选项
 * - 支持参数配置和规则设定
 * - 生成完整的分析体系报告
 * 
 * 设计理念：
 * - 分步骤引导，降低学习门槛
 * - 模板化设计，快速上手
 * - 个性化定制，满足不同需求
 * - 教育性强，帮助理解体系构建原理
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Settings, 
  Target, 
  TrendingUp, 
  Shield, 
  BookOpen,
  CheckCircle,
  ArrowRight,
  Download,
  BarChart3,
  Activity
} from 'lucide-react';

// 投资风格类型
interface InvestmentStyle {
  id: string;
  name: string;
  description: string;
  timeframe: string;
  riskLevel: 'low' | 'medium' | 'high';
  characteristics: string[];
}

// 技术指标配置
interface IndicatorConfig {
  id: string;
  name: string;
  category: string;
  parameters: Record<string, number>;
  weight: number; // 权重 1-5
}

// 交易规则
interface TradingRule {
  type: 'entry' | 'exit' | 'risk';
  condition: string;
  action: string;
  priority: number;
}

// 分析体系
interface TechnicalSystem {
  name: string;
  style: string;
  timeframe: string;
  indicators: IndicatorConfig[];
  rules: TradingRule[];
  riskManagement: {
    stopLoss: number;
    positionSize: number;
    maxPositions: number;
  };
  notes: string;
}

// 预定义投资风格
const INVESTMENT_STYLES: InvestmentStyle[] = [
  {
    id: 'conservative',
    name: '稳健型',
    description: '注重资本保值，风险控制严格',
    timeframe: '中长期（1-6个月）',
    riskLevel: 'low',
    characteristics: ['低风险偏好', '注重趋势确认', '严格止损', '分散投资']
  },
  {
    id: 'balanced',
    name: '平衡型',
    description: '平衡收益与风险，适度进取',
    timeframe: '中期（2-8周）',
    riskLevel: 'medium',
    characteristics: ['中等风险承受', '趋势与震荡并重', '灵活调整', '适度集中']
  },
  {
    id: 'aggressive',
    name: '进取型',
    description: '追求高收益，承受较高风险',
    timeframe: '短期（1-4周）',
    riskLevel: 'high',
    characteristics: ['高风险偏好', '快速反应', '积极操作', '集中投资']
  },
  {
    id: 'swing',
    name: '波段型',
    description: '捕捉中短期波动机会',
    timeframe: '短中期（1-6周）',
    riskLevel: 'medium',
    characteristics: ['技术分析为主', '快进快出', '灵活应变', '注重时机']
  }
];

// 预定义指标模板
const INDICATOR_TEMPLATES = {
  conservative: [
    { id: 'ma20', name: '20日均线', category: '趋势', parameters: { period: 20 }, weight: 5 },
    { id: 'ma60', name: '60日均线', category: '趋势', parameters: { period: 60 }, weight: 4 },
    { id: 'macd', name: 'MACD', category: '趋势', parameters: { fast: 12, slow: 26, signal: 9 }, weight: 4 },
    { id: 'volume', name: '成交量', category: '成交量', parameters: { period: 20 }, weight: 3 }
  ],
  balanced: [
    { id: 'ma10', name: '10日均线', category: '趋势', parameters: { period: 10 }, weight: 4 },
    { id: 'ma30', name: '30日均线', category: '趋势', parameters: { period: 30 }, weight: 4 },
    { id: 'macd', name: 'MACD', category: '趋势', parameters: { fast: 12, slow: 26, signal: 9 }, weight: 5 },
    { id: 'rsi', name: 'RSI', category: '震荡', parameters: { period: 14 }, weight: 4 },
    { id: 'volume', name: '成交量', category: '成交量', parameters: { period: 20 }, weight: 3 }
  ],
  aggressive: [
    { id: 'ma5', name: '5日均线', category: '趋势', parameters: { period: 5 }, weight: 4 },
    { id: 'ma20', name: '20日均线', category: '趋势', parameters: { period: 20 }, weight: 3 },
    { id: 'macd', name: 'MACD', category: '趋势', parameters: { fast: 12, slow: 26, signal: 9 }, weight: 4 },
    { id: 'rsi', name: 'RSI', category: '震荡', parameters: { period: 14 }, weight: 5 },
    { id: 'kdj', name: 'KDJ', category: '震荡', parameters: { k: 9, d: 3, j: 3 }, weight: 4 },
    { id: 'volume', name: '成交量', category: '成交量', parameters: { period: 10 }, weight: 3 }
  ],
  swing: [
    { id: 'ma10', name: '10日均线', category: '趋势', parameters: { period: 10 }, weight: 4 },
    { id: 'ma20', name: '20日均线', category: '趋势', parameters: { period: 20 }, weight: 4 },
    { id: 'rsi', name: 'RSI', category: '震荡', parameters: { period: 14 }, weight: 5 },
    { id: 'kdj', name: 'KDJ', category: '震荡', parameters: { k: 9, d: 3, j: 3 }, weight: 4 },
    { id: 'bollinger', name: '布林带', category: '支撑阻力', parameters: { period: 20, std: 2 }, weight: 4 },
    { id: 'volume', name: '成交量', category: '成交量', parameters: { period: 20 }, weight: 3 }
  ]
};

export const TechnicalSystemBuilder: React.FC = () => {
  // 状态管理
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedStyle, setSelectedStyle] = useState<string>('');
  const [systemName, setSystemName] = useState('');
  const [customTimeframe, setCustomTimeframe] = useState('');
  const [selectedIndicators, setSelectedIndicators] = useState<IndicatorConfig[]>([]);
  const [tradingRules, setTradingRules] = useState<TradingRule[]>([]);
  const [riskConfig, setRiskConfig] = useState({
    stopLoss: 5,
    positionSize: 20,
    maxPositions: 3
  });
  const [systemNotes, setSystemNotes] = useState('');
  const [builtSystem, setBuiltSystem] = useState<TechnicalSystem | null>(null);

  /**
   * 选择投资风格
   */
  const handleStyleSelection = useCallback((styleId: string) => {
    setSelectedStyle(styleId);
    const style = INVESTMENT_STYLES.find(s => s.id === styleId);
    if (style) {
      setCustomTimeframe(style.timeframe);
      // 自动加载对应的指标模板
      const template = INDICATOR_TEMPLATES[styleId as keyof typeof INDICATOR_TEMPLATES];
      if (template) {
        setSelectedIndicators(template);
      }
      // 设置默认风险参数
      const riskDefaults = {
        conservative: { stopLoss: 3, positionSize: 15, maxPositions: 2 },
        balanced: { stopLoss: 5, positionSize: 20, maxPositions: 3 },
        aggressive: { stopLoss: 8, positionSize: 30, maxPositions: 5 },
        swing: { stopLoss: 6, positionSize: 25, maxPositions: 4 }
      };
      setRiskConfig(riskDefaults[styleId as keyof typeof riskDefaults]);
    }
  }, []);

  /**
   * 更新指标权重
   */
  const updateIndicatorWeight = useCallback((indicatorId: string, weight: number) => {
    setSelectedIndicators(prev => 
      prev.map(indicator => 
        indicator.id === indicatorId 
          ? { ...indicator, weight }
          : indicator
      )
    );
  }, []);

  /**
   * 添加交易规则
   */
  const addTradingRule = useCallback((rule: Omit<TradingRule, 'priority'>) => {
    const newRule: TradingRule = {
      ...rule,
      priority: tradingRules.length + 1
    };
    setTradingRules(prev => [...prev, newRule]);
  }, [tradingRules.length]);

  /**
   * 生成默认交易规则
   */
  const generateDefaultRules = useCallback(() => {
    const style = INVESTMENT_STYLES.find(s => s.id === selectedStyle);
    if (!style) return;

    const defaultRules: Omit<TradingRule, 'priority'>[] = [];

    if (style.id === 'conservative') {
      defaultRules.push(
        { type: 'entry', condition: '价格站上20日均线且MACD金叉', action: '分批建仓' },
        { type: 'exit', condition: '价格跌破20日均线或MACD死叉', action: '分批减仓' },
        { type: 'risk', condition: '亏损超过3%', action: '立即止损' }
      );
    } else if (style.id === 'aggressive') {
      defaultRules.push(
        { type: 'entry', condition: 'RSI突破50且KDJ金叉', action: '快速建仓' },
        { type: 'exit', condition: 'RSI跌破50或KDJ死叉', action: '快速减仓' },
        { type: 'risk', condition: '亏损超过8%', action: '立即止损' }
      );
    } else {
      defaultRules.push(
        { type: 'entry', condition: '多个指标确认买入信号', action: '适量建仓' },
        { type: 'exit', condition: '指标信号转弱', action: '适量减仓' },
        { type: 'risk', condition: `亏损超过${riskConfig.stopLoss}%`, action: '执行止损' }
      );
    }

    defaultRules.forEach(rule => addTradingRule(rule));
  }, [selectedStyle, riskConfig.stopLoss, addTradingRule]);

  /**
   * 构建完整体系
   */
  const buildSystem = useCallback(() => {
    const style = INVESTMENT_STYLES.find(s => s.id === selectedStyle);
    if (!style) return;

    const system: TechnicalSystem = {
      name: systemName || `${style.name}技术分析体系`,
      style: style.name,
      timeframe: customTimeframe,
      indicators: selectedIndicators,
      rules: tradingRules,
      riskManagement: riskConfig,
      notes: systemNotes
    };

    setBuiltSystem(system);
    setCurrentStep(5);
  }, [systemName, selectedStyle, customTimeframe, selectedIndicators, tradingRules, riskConfig, systemNotes]);

  /**
   * 导出体系配置
   */
  const exportSystem = useCallback(() => {
    if (!builtSystem) return;

    const exportData = {
      ...builtSystem,
      createdAt: new Date().toISOString(),
      version: '1.0'
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${builtSystem.name.replace(/\s+/g, '_')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [builtSystem]);

  /**
   * 获取风险等级颜色
   */
  const getRiskLevelColor = useCallback((level: string) => {
    switch (level) {
      case 'low': return 'text-green-600 bg-green-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'high': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  }, []);

  /**
   * 步骤导航
   */
  const steps = [
    { id: 1, title: '选择风格', icon: <Target className="w-4 h-4" /> },
    { id: 2, title: '配置指标', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 3, title: '设定规则', icon: <Settings className="w-4 h-4" /> },
    { id: 4, title: '风险管理', icon: <Shield className="w-4 h-4" /> },
    { id: 5, title: '完成构建', icon: <CheckCircle className="w-4 h-4" /> }
  ];

  return (
    <div className="space-y-6">
      {/* 步骤导航 */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className={`flex items-center gap-2 ${
                  currentStep >= step.id ? 'text-blue-600' : 'text-gray-400'
                }`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    currentStep >= step.id ? 'bg-blue-600 text-white' : 'bg-gray-200'
                  }`}>
                    {currentStep > step.id ? <CheckCircle className="w-4 h-4" /> : step.icon}
                  </div>
                  <span className="text-sm font-medium">{step.title}</span>
                </div>
                {index < steps.length - 1 && (
                  <ArrowRight className={`w-4 h-4 ${
                    currentStep > step.id ? 'text-blue-600' : 'text-gray-400'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 步骤内容 */}
      {currentStep === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>第一步：选择投资风格</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="system-name">体系名称（可选）</Label>
              <Input
                id="system-name"
                placeholder="为你的技术分析体系命名"
                value={systemName}
                onChange={(e) => setSystemName(e.target.value)}
              />
            </div>

            <div className="space-y-4">
              <Label>选择最符合你的投资风格</Label>
              <RadioGroup value={selectedStyle} onValueChange={handleStyleSelection}>
                <div className="grid gap-4">
                  {INVESTMENT_STYLES.map((style) => (
                    <div key={style.id} className="flex items-start space-x-3">
                      <RadioGroupItem value={style.id} id={style.id} className="mt-1" />
                      <div className="flex-1 space-y-2">
                        <Label htmlFor={style.id} className="text-base font-medium cursor-pointer">
                          {style.name}
                        </Label>
                        <p className="text-sm text-muted-foreground">{style.description}</p>
                        <div className="flex items-center gap-2 text-sm">
                          <span>时间周期：{style.timeframe}</span>
                          <Badge className={getRiskLevelColor(style.riskLevel)}>
                            {style.riskLevel === 'low' ? '低风险' : 
                             style.riskLevel === 'medium' ? '中等风险' : '高风险'}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {style.characteristics.map((char, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {char}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            <div className="flex justify-end">
              <Button 
                onClick={() => setCurrentStep(2)}
                disabled={!selectedStyle}
              >
                下一步：配置指标
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {currentStep === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>第二步：配置技术指标</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="timeframe">投资时间周期</Label>
              <Input
                id="timeframe"
                value={customTimeframe}
                onChange={(e) => setCustomTimeframe(e.target.value)}
                placeholder="如：中期（2-8周）"
              />
            </div>

            <div className="space-y-4">
              <Label>选择和配置技术指标</Label>
              <div className="space-y-3">
                {selectedIndicators.map((indicator, index) => (
                  <div key={indicator.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{indicator.name}</h4>
                        <p className="text-sm text-muted-foreground">{indicator.category}</p>
                      </div>
                      <Badge variant="outline">{indicator.category}</Badge>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>权重设置（1-5星，5星最重要）</Label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((weight) => (
                          <Button
                            key={weight}
                            variant={indicator.weight >= weight ? "default" : "outline"}
                            size="sm"
                            onClick={() => updateIndicatorWeight(indicator.id, weight)}
                          >
                            ★
                          </Button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                      {Object.entries(indicator.parameters).map(([key, value]) => (
                        <div key={key} className="space-y-1">
                          <Label className="text-xs">{key}</Label>
                          <Input
                            type="number"
                            value={value}
                            onChange={(e) => {
                              const newValue = parseInt(e.target.value) || 0;
                              setSelectedIndicators(prev => 
                                prev.map(ind => 
                                  ind.id === indicator.id 
                                    ? { ...ind, parameters: { ...ind.parameters, [key]: newValue } }
                                    : ind
                                )
                              );
                            }}
                            className="h-8 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setCurrentStep(1)}>
                上一步
              </Button>
              <Button onClick={() => setCurrentStep(3)}>
                下一步：设定规则
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {currentStep === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>第三步：设定交易规则</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-between items-center">
              <Label>交易规则设定</Label>
              <Button variant="outline" onClick={generateDefaultRules}>
                生成默认规则
              </Button>
            </div>

            {tradingRules.length > 0 && (
              <div className="space-y-3">
                {tradingRules.map((rule, index) => (
                  <div key={index} className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={
                        rule.type === 'entry' ? 'default' : 
                        rule.type === 'exit' ? 'secondary' : 'destructive'
                      }>
                        {rule.type === 'entry' ? '买入' : 
                         rule.type === 'exit' ? '卖出' : '风控'}
                      </Badge>
                      <span className="text-sm font-medium">规则 {index + 1}</span>
                    </div>
                    <div className="text-sm space-y-1">
                      <div><strong>条件：</strong>{rule.condition}</div>
                      <div><strong>动作：</strong>{rule.action}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">💡 规则设定建议</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• 买入规则：明确多个指标确认的条件</li>
                <li>• 卖出规则：设定明确的退出信号</li>
                <li>• 风控规则：设置止损和仓位管理规则</li>
                <li>• 保持规则简单明确，便于执行</li>
              </ul>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setCurrentStep(2)}>
                上一步
              </Button>
              <Button onClick={() => setCurrentStep(4)}>
                下一步：风险管理
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {currentStep === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>第四步：风险管理设置</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stop-loss">止损比例 (%)</Label>
                <Input
                  id="stop-loss"
                  type="number"
                  value={riskConfig.stopLoss}
                  onChange={(e) => setRiskConfig(prev => ({ 
                    ...prev, 
                    stopLoss: parseFloat(e.target.value) || 0 
                  }))}
                  min="1"
                  max="20"
                />
                <p className="text-xs text-muted-foreground">
                  建议设置在3-10%之间
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="position-size">单笔仓位 (%)</Label>
                <Input
                  id="position-size"
                  type="number"
                  value={riskConfig.positionSize}
                  onChange={(e) => setRiskConfig(prev => ({ 
                    ...prev, 
                    positionSize: parseFloat(e.target.value) || 0 
                  }))}
                  min="5"
                  max="50"
                />
                <p className="text-xs text-muted-foreground">
                  单只股票的最大仓位比例
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="max-positions">最大持仓数</Label>
                <Input
                  id="max-positions"
                  type="number"
                  value={riskConfig.maxPositions}
                  onChange={(e) => setRiskConfig(prev => ({ 
                    ...prev, 
                    maxPositions: parseInt(e.target.value) || 0 
                  }))}
                  min="1"
                  max="10"
                />
                <p className="text-xs text-muted-foreground">
                  同时持有的股票数量上限
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">体系说明和注意事项</Label>
              <Textarea
                id="notes"
                placeholder="记录你的体系特点、使用注意事项、优化想法等..."
                value={systemNotes}
                onChange={(e) => setSystemNotes(e.target.value)}
                rows={4}
              />
            </div>

            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="font-medium text-yellow-800 mb-2">⚠️ 风险管理要点</h4>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• 严格执行止损，不要心存侥幸</li>
                <li>• 控制单笔仓位，避免过度集中</li>
                <li>• 分散投资，降低系统性风险</li>
                <li>• 定期回顾和优化体系参数</li>
              </ul>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setCurrentStep(3)}>
                上一步
              </Button>
              <Button onClick={buildSystem}>
                完成构建
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {currentStep === 5 && builtSystem && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              技术分析体系构建完成
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">{builtSystem.name}</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">投资风格：</span>{builtSystem.style}
                </div>
                <div>
                  <span className="font-medium">时间周期：</span>{builtSystem.timeframe}
                </div>
                <div>
                  <span className="font-medium">指标数量：</span>{builtSystem.indicators.length}个
                </div>
                <div>
                  <span className="font-medium">交易规则：</span>{builtSystem.rules.length}条
                </div>
              </div>
            </div>

            <Tabs defaultValue="indicators" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="indicators">技术指标</TabsTrigger>
                <TabsTrigger value="rules">交易规则</TabsTrigger>
                <TabsTrigger value="risk">风险管理</TabsTrigger>
                <TabsTrigger value="summary">体系总结</TabsTrigger>
              </TabsList>

              <TabsContent value="indicators" className="space-y-3">
                {builtSystem.indicators.map((indicator, index) => (
                  <div key={index} className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{indicator.name}</h4>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{indicator.category}</Badge>
                        <span className="text-sm">
                          {'★'.repeat(indicator.weight)}{'☆'.repeat(5 - indicator.weight)}
                        </span>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      参数：{Object.entries(indicator.parameters).map(([k, v]) => `${k}=${v}`).join(', ')}
                    </div>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="rules" className="space-y-3">
                {builtSystem.rules.map((rule, index) => (
                  <div key={index} className="p-3 border rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={
                        rule.type === 'entry' ? 'default' : 
                        rule.type === 'exit' ? 'secondary' : 'destructive'
                      }>
                        {rule.type === 'entry' ? '买入规则' : 
                         rule.type === 'exit' ? '卖出规则' : '风控规则'}
                      </Badge>
                    </div>
                    <div className="text-sm space-y-1">
                      <div><strong>条件：</strong>{rule.condition}</div>
                      <div><strong>动作：</strong>{rule.action}</div>
                    </div>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="risk" className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-2xl font-bold text-red-600">
                      {builtSystem.riskManagement.stopLoss}%
                    </div>
                    <div className="text-sm text-muted-foreground">止损比例</div>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {builtSystem.riskManagement.positionSize}%
                    </div>
                    <div className="text-sm text-muted-foreground">单笔仓位</div>
                  </div>
                  <div className="text-center p-3 border rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {builtSystem.riskManagement.maxPositions}
                    </div>
                    <div className="text-sm text-muted-foreground">最大持仓数</div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="summary" className="space-y-4">
                {builtSystem.notes && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-medium mb-2">体系说明</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {builtSystem.notes}
                    </p>
                  </div>
                )}
                
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">📋 使用建议</h4>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• 严格按照体系规则执行，避免情绪化操作</li>
                    <li>• 定期回顾交易记录，总结经验教训</li>
                    <li>• 根据市场变化适时调整参数</li>
                    <li>• 保持学习，持续优化分析体系</li>
                  </ul>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex gap-3">
              <Button onClick={exportSystem} className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                导出体系配置
              </Button>
              <Button variant="outline" onClick={() => {
                setCurrentStep(1);
                setBuiltSystem(null);
                setSelectedStyle('');
                setSelectedIndicators([]);
                setTradingRules([]);
              }}>
                重新构建
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};