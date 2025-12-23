/**
 * MACDDivergenceAnalyzer - MACD背离分析器组件
 * 
 * 功能说明：
 * - 识别MACD的顶背离和底背离
 * - 分析背离的强度和可靠性
 * - 提供背离交易策略建议
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, AlertTriangle, BarChart3, Eye } from 'lucide-react';

/**
 * 背离类型
 */
type DivergenceType = 'bullish' | 'bearish';

/**
 * 背离数据接口
 */
interface DivergenceData {
  type: DivergenceType;
  startDate: string;
  endDate: string;
  priceHigh1: number;
  priceHigh2: number;
  macdHigh1: number;
  macdHigh2: number;
  strength: 'strong' | 'medium' | 'weak';
  reliability: number; // 0-100
  description: string;
  strategy: string;
}

/**
 * 组件属性
 */
interface MACDDivergenceAnalyzerProps {
  className?: string;
}

/**
 * 示例背离数据
 */
const SAMPLE_DIVERGENCES: DivergenceData[] = [
  {
    type: 'bearish',
    startDate: '2025-01-15',
    endDate: '2025-02-01',
    priceHigh1: 45.0,
    priceHigh2: 48.0,
    macdHigh1: 1.5,
    macdHigh2: 1.2,
    strength: 'strong',
    reliability: 85,
    description: '股价创新高但MACD未创新高，形成明显的顶背离',
    strategy: '考虑减仓或止盈，等待死叉确认后卖出'
  },
  {
    type: 'bullish',
    startDate: '2025-01-08',
    endDate: '2025-01-22',
    priceHigh1: 38.0,
    priceHigh2: 35.0,
    macdHigh1: -0.8,
    macdHigh2: -0.5,
    strength: 'medium',
    reliability: 72,
    description: '股价创新低但MACD未创新低，形成底背离',
    strategy: '可以关注，等待金叉确认后考虑买入'
  }
];

/**
 * MACD背离分析器组件
 */
const MACDDivergenceAnalyzer: React.FC<MACDDivergenceAnalyzerProps> = ({ className = '' }) => {
  const [divergences] = useState<DivergenceData[]>(SAMPLE_DIVERGENCES);
  const [selectedDivergence, setSelectedDivergence] = useState<DivergenceData | null>(null);

  /**
   * 获取背离图标
   */
  const getDivergenceIcon = (type: DivergenceType) => {
    return type === 'bullish' ? 
      <TrendingUp className="h-4 w-4 text-green-600" /> : 
      <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  /**
   * 获取背离颜色
   */
  const getDivergenceColor = (type: DivergenceType) => {
    return type === 'bullish' ? 
      'bg-green-100 text-green-800 border-green-200' : 
      'bg-red-100 text-red-800 border-red-200';
  };

  /**
   * 获取背离名称
   */
  const getDivergenceName = (type: DivergenceType) => {
    return type === 'bullish' ? '底背离' : '顶背离';
  };

  /**
   * 获取强度颜色
   */
  const getStrengthColor = (strength: string) => {
    switch (strength) {
      case 'strong':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'weak':
        return 'text-gray-600';
      default:
        return 'text-gray-600';
    }
  };

  /**
   * 获取可靠性颜色
   */
  const getReliabilityColor = (reliability: number) => {
    if (reliability >= 80) return 'text-green-600';
    if (reliability >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            MACD背离分析器
          </CardTitle>
          <p className="text-muted-foreground">
            识别和分析MACD背离现象，预测潜在的趋势反转机会
          </p>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="analysis" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="analysis">背离分析</TabsTrigger>
              <TabsTrigger value="education">背离教学</TabsTrigger>
              <TabsTrigger value="strategy">交易策略</TabsTrigger>
            </TabsList>

            {/* 背离分析标签页 */}
            <TabsContent value="analysis" className="space-y-6">
              {/* 背离列表 */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">检测到的背离</h3>
                <div className="grid gap-4">
                  {divergences.map((divergence, index) => (
                    <Card 
                      key={index} 
                      className={`cursor-pointer transition-all hover:shadow-md ${
                        selectedDivergence === divergence ? 'ring-2 ring-purple-500' : ''
                      }`}
                      onClick={() => setSelectedDivergence(divergence)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {getDivergenceIcon(divergence.type)}
                            <div>
                              <div className="font-semibold">{getDivergenceName(divergence.type)}</div>
                              <div className="text-sm text-muted-foreground">
                                {divergence.startDate} - {divergence.endDate}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getDivergenceColor(divergence.type)}>
                              {getDivergenceName(divergence.type)}
                            </Badge>
                            <div className="text-right text-sm">
                              <div className={`font-semibold ${getStrengthColor(divergence.strength)}`}>
                                {divergence.strength.toUpperCase()}
                              </div>
                              <div className={`text-xs ${getReliabilityColor(divergence.reliability)}`}>
                                可靠性: {divergence.reliability}%
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* 背离详情 */}
              {selectedDivergence && (
                <Card className="border-purple-200 bg-purple-50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {getDivergenceIcon(selectedDivergence.type)}
                      {getDivergenceName(selectedDivergence.type)} 详细分析
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3">价格数据对比</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>第一个{selectedDivergence.type === 'bullish' ? '低点' : '高点'}：</span>
                            <span className="font-mono">¥{selectedDivergence.priceHigh1.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>第二个{selectedDivergence.type === 'bullish' ? '低点' : '高点'}：</span>
                            <span className="font-mono">¥{selectedDivergence.priceHigh2.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-semibold">
                            <span>价格变化：</span>
                            <span className={selectedDivergence.priceHigh2 > selectedDivergence.priceHigh1 ? 'text-green-600' : 'text-red-600'}>
                              {selectedDivergence.priceHigh2 > selectedDivergence.priceHigh1 ? '+' : ''}
                              {((selectedDivergence.priceHigh2 - selectedDivergence.priceHigh1) / selectedDivergence.priceHigh1 * 100).toFixed(2)}%
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-3">MACD数据对比</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>第一个MACD值：</span>
                            <span className="font-mono">{selectedDivergence.macdHigh1.toFixed(4)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>第二个MACD值：</span>
                            <span className="font-mono">{selectedDivergence.macdHigh2.toFixed(4)}</span>
                          </div>
                          <div className="flex justify-between font-semibold">
                            <span>MACD变化：</span>
                            <span className={selectedDivergence.macdHigh2 > selectedDivergence.macdHigh1 ? 'text-green-600' : 'text-red-600'}>
                              {selectedDivergence.macdHigh2 > selectedDivergence.macdHigh1 ? '+' : ''}
                              {(selectedDivergence.macdHigh2 - selectedDivergence.macdHigh1).toFixed(4)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold mb-3">背离特征</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>背离类型：</span>
                            <Badge className={getDivergenceColor(selectedDivergence.type)}>
                              {getDivergenceName(selectedDivergence.type)}
                            </Badge>
                          </div>
                          <div className="flex justify-between">
                            <span>信号强度：</span>
                            <span className={`font-semibold ${getStrengthColor(selectedDivergence.strength)}`}>
                              {selectedDivergence.strength.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>可靠性评分：</span>
                            <span className={`font-semibold ${getReliabilityColor(selectedDivergence.reliability)}`}>
                              {selectedDivergence.reliability}%
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>持续时间：</span>
                            <span>{selectedDivergence.startDate} - {selectedDivergence.endDate}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-3">交易策略</h4>
                        <Alert>
                          <AlertTriangle className="h-4 w-4" />
                          <AlertDescription>
                            {selectedDivergence.strategy}
                          </AlertDescription>
                        </Alert>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-2">背离描述</h4>
                      <p className="text-sm text-muted-foreground">
                        {selectedDivergence.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* 背离教学标签页 */}
            <TabsContent value="education" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingDown className="h-5 w-5 text-red-600" />
                      顶背离（看跌信号）
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <h4 className="font-semibold">特征识别：</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• 股价形成两个或多个高点，后高点高于前高点</li>
                        <li>• 对应的MACD高点，后高点低于前高点</li>
                        <li>• 连接MACD的高点形成下降趋势线</li>
                      </ul>
                    </div>
                    <div className="space-y-3">
                      <h4 className="font-semibold">操作策略：</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• 出现顶背离时考虑减仓</li>
                        <li>• 等待死叉确认后卖出</li>
                        <li>• 设置止损位保护利润</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                      底背离（看涨信号）
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <h4 className="font-semibold">特征识别：</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• 股价形成两个或多个低点，后低点低于前低点</li>
                        <li>• 对应的MACD低点，后低点高于前低点</li>
                        <li>• 连接MACD的低点形成上升趋势线</li>
                      </ul>
                    </div>
                    <div className="space-y-3">
                      <h4 className="font-semibold">操作策略：</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• 出现底背离时可以关注</li>
                        <li>• 等待金叉确认后买入</li>
                        <li>• 控制仓位，分批建仓</li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5 text-blue-600" />
                    背离识别要点
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">提高准确率的方法：</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• 结合均线系统确认趋势</li>
                        <li>• 观察成交量配合情况</li>
                        <li>• 关注重要支撑阻力位</li>
                        <li>• 考虑市场整体环境</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">常见误区：</h4>
                      <ul className="text-sm space-y-1 text-muted-foreground">
                        <li>• 过度依赖单一背离信号</li>
                        <li>• 忽视背离的时效性</li>
                        <li>• 不区分背离的强弱</li>
                        <li>• 缺乏风险管理意识</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* 交易策略标签页 */}
            <TabsContent value="strategy" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>背离交易策略框架</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="border-green-200">
                      <CardHeader>
                        <CardTitle className="text-lg text-green-700">入场策略</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="space-y-2">
                          <h5 className="font-semibold">底背离买入：</h5>
                          <ul className="text-sm space-y-1 text-muted-foreground">
                            <li>• 确认底背离形成</li>
                            <li>• 等待金叉信号确认</li>
                            <li>• 分批建仓，控制风险</li>
                            <li>• 设置止损位</li>
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <h5 className="font-semibold">顶背离卖出：</h5>
                          <ul className="text-sm space-y-1 text-muted-foreground">
                            <li>• 识别顶背离信号</li>
                            <li>• 等待死叉确认</li>
                            <li>• 分批减仓或止盈</li>
                            <li>• 保护已有利润</li>
                          </ul>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="border-yellow-200">
                      <CardHeader>
                        <CardTitle className="text-lg text-yellow-700">风险管理</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <ul className="text-sm space-y-2 text-muted-foreground">
                          <li>• <strong>仓位控制：</strong>单次交易不超过总资金的10%</li>
                          <li>• <strong>止损设置：</strong>背离失效时及时止损</li>
                          <li>• <strong>时间止损：</strong>背离信号超时未确认则退出</li>
                          <li>• <strong>分批操作：</strong>避免一次性重仓</li>
                          <li>• <strong>市场环境：</strong>考虑大盘整体趋势</li>
                        </ul>
                      </CardContent>
                    </Card>

                    <Card className="border-blue-200">
                      <CardHeader>
                        <CardTitle className="text-lg text-blue-700">确认信号</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <ul className="text-sm space-y-2 text-muted-foreground">
                          <li>• <strong>成交量配合：</strong>背离伴随成交量变化</li>
                          <li>• <strong>其他指标：</strong>RSI、KDJ等指标共振</li>
                          <li>• <strong>K线形态：</strong>关键位置的反转形态</li>
                          <li>• <strong>均线支撑：</strong>重要均线的支撑阻力</li>
                          <li>• <strong>时间周期：</strong>多周期背离更可靠</li>
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>

              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>重要提醒：</strong>
                  背离信号并非100%准确，可能出现假背离或背离失效的情况。
                  实际交易中应结合多种分析方法，严格执行风险管理策略，
                  并根据市场变化及时调整操作计划。
                </AlertDescription>
              </Alert>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default MACDDivergenceAnalyzer;