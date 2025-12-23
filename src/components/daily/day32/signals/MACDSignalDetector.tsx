/**
 * MACDSignalDetector - MACD信号检测器组件
 * 
 * 功能说明：
 * - 识别MACD的金叉、死叉信号
 * - 分析信号强度和位置
 * - 提供交易建议
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TrendingUp, TrendingDown, AlertTriangle, Target } from 'lucide-react';

/**
 * 信号类型
 */
type SignalType = 'golden_cross' | 'death_cross' | 'zero_cross' | 'divergence';

/**
 * 信号数据接口
 */
interface SignalData {
  type: SignalType;
  date: string;
  strength: 'strong' | 'medium' | 'weak';
  position: 'above_zero' | 'below_zero' | 'near_zero';
  description: string;
  suggestion: string;
}

/**
 * 组件属性
 */
interface MACDSignalDetectorProps {
  className?: string;
}

/**
 * 示例信号数据
 */
const SAMPLE_SIGNALS: SignalData[] = [
  {
    type: 'golden_cross',
    date: '2025-02-08',
    strength: 'strong',
    position: 'above_zero',
    description: 'DIF线从下方向上穿越DEA线，形成金叉',
    suggestion: '强势金叉，建议买入或加仓'
  },
  {
    type: 'death_cross',
    date: '2025-01-25',
    strength: 'medium',
    position: 'below_zero',
    description: 'DIF线从上方向下穿越DEA线，形成死叉',
    suggestion: '空头死叉，建议减仓观望'
  },
  {
    type: 'zero_cross',
    date: '2025-02-01',
    strength: 'strong',
    position: 'above_zero',
    description: 'DIF线突破零轴向上',
    suggestion: '多头确认，可以考虑建仓'
  }
];

/**
 * MACD信号检测器组件
 */
const MACDSignalDetector: React.FC<MACDSignalDetectorProps> = ({ className = '' }) => {
  const [signals] = useState<SignalData[]>(SAMPLE_SIGNALS);
  const [selectedSignal, setSelectedSignal] = useState<SignalData | null>(null);

  /**
   * 获取信号图标
   */
  const getSignalIcon = (type: SignalType) => {
    switch (type) {
      case 'golden_cross':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'death_cross':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      case 'zero_cross':
        return <Target className="h-4 w-4 text-blue-600" />;
      case 'divergence':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  /**
   * 获取信号颜色
   */
  const getSignalColor = (type: SignalType) => {
    switch (type) {
      case 'golden_cross':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'death_cross':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'zero_cross':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'divergence':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  /**
   * 获取信号名称
   */
  const getSignalName = (type: SignalType) => {
    switch (type) {
      case 'golden_cross':
        return '金叉信号';
      case 'death_cross':
        return '死叉信号';
      case 'zero_cross':
        return '零轴穿越';
      case 'divergence':
        return '背离信号';
      default:
        return '未知信号';
    }
  };

  /**
   * 获取强度颜色
   */
  const getStrengthColor = (strength: string) => {
    switch (strength) {
      case 'strong':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'weak':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-blue-600" />
            MACD信号检测器
          </CardTitle>
          <p className="text-muted-foreground">
            识别和分析MACD的各种交易信号，提供专业的操作建议
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 信号列表 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">检测到的信号</h3>
            <div className="grid gap-4">
              {signals.map((signal, index) => (
                <Card 
                  key={index} 
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    selectedSignal === signal ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setSelectedSignal(signal)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getSignalIcon(signal.type)}
                        <div>
                          <div className="font-semibold">{getSignalName(signal.type)}</div>
                          <div className="text-sm text-muted-foreground">{signal.date}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getSignalColor(signal.type)}>
                          {getSignalName(signal.type)}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <div className={`w-2 h-2 rounded-full ${getStrengthColor(signal.strength)}`}></div>
                          <span className="text-xs text-muted-foreground capitalize">
                            {signal.strength}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* 信号详情 */}
          {selectedSignal && (
            <Card className="border-blue-200 bg-blue-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {getSignalIcon(selectedSignal.type)}
                  {getSignalName(selectedSignal.type)} 详细分析
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">信号特征</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>信号类型：</span>
                        <Badge className={getSignalColor(selectedSignal.type)}>
                          {getSignalName(selectedSignal.type)}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>信号强度：</span>
                        <span className="capitalize">{selectedSignal.strength}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>相对位置：</span>
                        <span>{selectedSignal.position === 'above_zero' ? '零轴上方' : 
                               selectedSignal.position === 'below_zero' ? '零轴下方' : '零轴附近'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>发生日期：</span>
                        <span>{selectedSignal.date}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">操作建议</h4>
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        {selectedSignal.suggestion}
                      </AlertDescription>
                    </Alert>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">信号描述</h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedSignal.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 信号说明 */}
          <Card>
            <CardHeader>
              <CardTitle>MACD信号类型说明</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <span className="font-semibold">金叉信号</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    DIF线从下方向上穿越DEA线，通常预示上涨趋势的开始。
                    零轴上方的金叉信号更强。
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="h-4 w-4 text-red-600" />
                    <span className="font-semibold">死叉信号</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    DIF线从上方向下穿越DEA线，通常预示下跌趋势的开始。
                    零轴下方的死叉信号更强。
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-blue-600" />
                    <span className="font-semibold">零轴穿越</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    DIF线穿越零轴，向上穿越表示多头确认，
                    向下穿越表示空头确认。
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="font-semibold">背离信号</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    价格与MACD指标走势相反，可能预示趋势反转。
                    需要结合其他指标确认。
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 使用提示 */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>风险提示：</strong>
              MACD信号仅供参考，实际交易中应结合其他技术指标和基本面分析，
              并严格执行风险管理策略。市场有风险，投资需谨慎。
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
};

export default MACDSignalDetector;