/**
 * MACrossSignalDetector - 均线交叉信号检测器组件
 * 
 * 功能说明：
 * - 检测均线的金叉和死叉信号
 * - 分析交叉信号的强度和可靠性
 * - 提供交叉信号的买卖建议
 * - 展示不同均线组合的交叉效果
 * 
 * 教育价值：
 * - 帮助用户理解金叉和死叉的概念
 * - 学会判断交叉信号的有效性
 * - 掌握均线交叉的实战应用技巧
 */

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  AlertCircle,
  CheckCircle,
  XCircle,
  ArrowUp,
  ArrowDown,
  Info
} from 'lucide-react';

/**
 * 均线交叉数据接口
 */
interface CrossData {
  shortMA: {
    period: number;
    current: number;
    previous: number;
    label: string;
  };
  longMA: {
    period: number;
    current: number;
    previous: number;
    label: string;
  };
}

/**
 * 交叉信号分析结果接口
 */
interface CrossSignalAnalysis {
  type: 'golden_cross' | 'death_cross' | 'no_cross' | 'approaching';
  strength: number; // 0-100
  reliability: number; // 0-100
  signal: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
  description: string;
  advice: string;
  details: string[];
  crossPoint?: number;
}

/**
 * MACrossSignalDetector 组件属性
 */
interface MACrossSignalDetectorProps {
  className?: string;
}

/**
 * 均线交叉信号检测器主组件
 */
const MACrossSignalDetector: React.FC<MACrossSignalDetectorProps> = ({ 
  className = '' 
}) => {
  // 短期均线数据
  const [shortMAData, setShortMAData] = useState({
    period: '5',
    current: '',
    previous: '',
    label: '5日线'
  });

  // 长期均线数据
  const [longMAData, setLongMAData] = useState({
    period: '20',
    current: '',
    previous: '',
    label: '20日线'
  });

  // 预设的均线组合
  const presetCombinations = [
    { short: { period: 5, label: '5日线' }, long: { period: 10, label: '10日线' } },
    { short: { period: 5, label: '5日线' }, long: { period: 20, label: '20日线' } },
    { short: { period: 10, label: '10日线' }, long: { period: 20, label: '20日线' } },
    { short: { period: 20, label: '20日线' }, long: { period: 60, label: '60日线' } },
    { short: { period: 60, label: '60日线' }, long: { period: 120, label: '120日线' } }
  ];

  /**
   * 解析交叉数据
   */
  const crossData = useMemo((): CrossData | null => {
    const shortCurrent = parseFloat(shortMAData.current);
    const shortPrevious = parseFloat(shortMAData.previous);
    const longCurrent = parseFloat(longMAData.current);
    const longPrevious = parseFloat(longMAData.previous);

    if (isNaN(shortCurrent) || isNaN(shortPrevious) || isNaN(longCurrent) || isNaN(longPrevious)) {
      return null;
    }

    return {
      shortMA: {
        period: parseInt(shortMAData.period),
        current: shortCurrent,
        previous: shortPrevious,
        label: shortMAData.label
      },
      longMA: {
        period: parseInt(longMAData.period),
        current: longCurrent,
        previous: longPrevious,
        label: longMAData.label
      }
    };
  }, [shortMAData, longMAData]);

  /**
   * 分析交叉信号
   */
  const crossSignalAnalysis = useMemo((): CrossSignalAnalysis | null => {
    if (!crossData) return null;

    const { shortMA, longMA } = crossData;
    
    // 检查是否发生交叉
    const wasShortAbove = shortMA.previous > longMA.previous;
    const isShortAbove = shortMA.current > longMA.current;
    
    // 计算交叉点（线性插值估算）
    let crossPoint: number | undefined;
    if (wasShortAbove !== isShortAbove) {
      // 发生了交叉，计算大致的交叉点
      const shortDiff = shortMA.current - shortMA.previous;
      const longDiff = longMA.current - longMA.previous;
      const relativeDiff = shortDiff - longDiff;
      
      if (Math.abs(relativeDiff) > 0.001) {
        const ratio = (longMA.previous - shortMA.previous) / relativeDiff;
        crossPoint = shortMA.previous + shortDiff * ratio;
      }
    }

    // 计算距离和强度
    const currentDistance = Math.abs(shortMA.current - longMA.current);
    const previousDistance = Math.abs(shortMA.previous - longMA.previous);
    const distanceChange = currentDistance - previousDistance;
    
    // 计算信号强度（基于交叉幅度和均线斜率）
    const shortSlope = shortMA.current - shortMA.previous;
    const longSlope = longMA.current - longMA.previous;
    const slopeStrength = Math.abs(shortSlope - longSlope) * 10;
    
    let type: CrossSignalAnalysis['type'];
    let strength: number;
    let reliability: number;
    let signal: CrossSignalAnalysis['signal'];
    let description: string;
    let advice: string;
    let details: string[] = [];

    if (!wasShortAbove && isShortAbove) {
      // 金叉
      type = 'golden_cross';
      strength = Math.min(100, 60 + slopeStrength);
      reliability = Math.min(100, 70 + (shortSlope > 0 ? 20 : 0) + (longSlope > 0 ? 10 : 0));
      signal = strength > 80 ? 'strong_buy' : 'buy';
      description = '金叉信号';
      advice = '短期均线上穿长期均线，看涨信号';
      details = [
        `${shortMA.label}从下方突破${longMA.label}`,
        `交叉点位约为 ¥${crossPoint?.toFixed(2) || '计算中'}`,
        `短期均线斜率：${shortSlope > 0 ? '上升' : '下降'}`,
        `长期均线斜率：${longSlope > 0 ? '上升' : '下降'}`,
        reliability > 80 ? '信号可靠性较高' : '建议结合其他指标确认'
      ];
    } else if (wasShortAbove && !isShortAbove) {
      // 死叉
      type = 'death_cross';
      strength = Math.min(100, 60 + slopeStrength);
      reliability = Math.min(100, 70 + (shortSlope < 0 ? 20 : 0) + (longSlope < 0 ? 10 : 0));
      signal = strength > 80 ? 'strong_sell' : 'sell';
      description = '死叉信号';
      advice = '短期均线下穿长期均线，看跌信号';
      details = [
        `${shortMA.label}从上方跌破${longMA.label}`,
        `交叉点位约为 ¥${crossPoint?.toFixed(2) || '计算中'}`,
        `短期均线斜率：${shortSlope > 0 ? '上升' : '下降'}`,
        `长期均线斜率：${longSlope > 0 ? '上升' : '下降'}`,
        reliability > 80 ? '信号可靠性较高' : '建议结合其他指标确认'
      ];
    } else {
      // 未发生交叉，检查是否接近交叉
      const distanceRatio = currentDistance / Math.max(shortMA.current, longMA.current);
      
      if (distanceRatio < 0.02 && distanceChange < 0) {
        type = 'approaching';
        strength = Math.min(100, 40 + (1 - distanceRatio * 50) * 30);
        reliability = 50;
        signal = 'hold';
        description = '接近交叉';
        advice = '均线距离缩小，可能即将发生交叉';
        details = [
          `当前距离：¥${currentDistance.toFixed(3)}`,
          `距离变化：${distanceChange > 0 ? '扩大' : '缩小'}`,
          `${isShortAbove ? shortMA.label + '在上方' : longMA.label + '在上方'}`,
          '建议密切关注后续走势'
        ];
      } else {
        type = 'no_cross';
        strength = 20;
        reliability = 30;
        signal = 'hold';
        description = '无交叉信号';
        advice = '均线未发生交叉，保持观望';
        details = [
          `当前距离：¥${currentDistance.toFixed(3)}`,
          `${isShortAbove ? shortMA.label + '在上方' : longMA.label + '在上方'}`,
          '均线走势相对稳定',
          '等待更明确的信号'
        ];
      }
    }

    return {
      type,
      strength,
      reliability,
      signal,
      description,
      advice,
      details,
      crossPoint
    };
  }, [crossData]);

  /**
   * 获取信号显示样式
   */
  const getSignalDisplay = (type: CrossSignalAnalysis['type']) => {
    switch (type) {
      case 'golden_cross':
        return { 
          color: 'text-green-600', 
          bg: 'bg-green-100', 
          icon: ArrowUp, 
          text: '金叉',
          borderColor: 'border-green-300'
        };
      case 'death_cross':
        return { 
          color: 'text-red-600', 
          bg: 'bg-red-100', 
          icon: ArrowDown, 
          text: '死叉',
          borderColor: 'border-red-300'
        };
      case 'approaching':
        return { 
          color: 'text-yellow-600', 
          bg: 'bg-yellow-100', 
          icon: AlertCircle, 
          text: '接近交叉',
          borderColor: 'border-yellow-300'
        };
      default:
        return { 
          color: 'text-gray-600', 
          bg: 'bg-gray-100', 
          icon: Info, 
          text: '无信号',
          borderColor: 'border-gray-300'
        };
    }
  };

  /**
   * 使用预设组合
   */
  const usePresetCombination = (preset: typeof presetCombinations[0]) => {
    setShortMAData(prev => ({
      ...prev,
      period: preset.short.period.toString(),
      label: preset.short.label
    }));
    setLongMAData(prev => ({
      ...prev,
      period: preset.long.period.toString(),
      label: preset.long.label
    }));
  };

  /**
   * 使用示例数据
   */
  const useExampleData = (type: 'golden' | 'death' | 'approaching') => {
    switch (type) {
      case 'golden':
        setShortMAData({
          period: '5',
          current: '12.50',
          previous: '12.20',
          label: '5日线'
        });
        setLongMAData({
          period: '20',
          current: '12.40',
          previous: '12.60',
          label: '20日线'
        });
        break;
      case 'death':
        setShortMAData({
          period: '5',
          current: '11.80',
          previous: '12.10',
          label: '5日线'
        });
        setLongMAData({
          period: '20',
          current: '12.00',
          previous: '11.90',
          label: '20日线'
        });
        break;
      case 'approaching':
        setShortMAData({
          period: '5',
          current: '12.02',
          previous: '12.05',
          label: '5日线'
        });
        setLongMAData({
          period: '20',
          current: '12.00',
          previous: '12.00',
          label: '20日线'
        });
        break;
    }
  };

  /**
   * 清空数据
   */
  const clearData = () => {
    setShortMAData({
      period: '5',
      current: '',
      previous: '',
      label: '5日线'
    });
    setLongMAData({
      period: '20',
      current: '',
      previous: '',
      label: '20日线'
    });
  };

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-yellow-600" />
          均线交叉信号检测器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          检测均线金叉和死叉信号，分析交叉信号的强度和可靠性
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 均线组合选择 */}
        <div className="space-y-3">
          <Label>常用均线组合</Label>
          <div className="flex flex-wrap gap-2">
            {presetCombinations.map((preset, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => usePresetCombination(preset)}
                className="text-xs"
              >
                {preset.short.label} × {preset.long.label}
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        {/* 均线数据输入 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 短期均线 */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-green-700">短期均线</Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  placeholder="周期"
                  value={shortMAData.period}
                  onChange={(e) => setShortMAData(prev => ({ 
                    ...prev, 
                    period: e.target.value,
                    label: `${e.target.value}日线`
                  }))}
                  className="w-20"
                />
                <Input
                  placeholder="标签"
                  value={shortMAData.label}
                  onChange={(e) => setShortMAData(prev => ({ ...prev, label: e.target.value }))}
                  className="flex-1"
                />
              </div>
              <Input
                placeholder="当前值"
                value={shortMAData.current}
                onChange={(e) => setShortMAData(prev => ({ ...prev, current: e.target.value }))}
              />
              <Input
                placeholder="前一日值"
                value={shortMAData.previous}
                onChange={(e) => setShortMAData(prev => ({ ...prev, previous: e.target.value }))}
              />
            </div>
          </div>

          {/* 长期均线 */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-blue-700">长期均线</Label>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  placeholder="周期"
                  value={longMAData.period}
                  onChange={(e) => setLongMAData(prev => ({ 
                    ...prev, 
                    period: e.target.value,
                    label: `${e.target.value}日线`
                  }))}
                  className="w-20"
                />
                <Input
                  placeholder="标签"
                  value={longMAData.label}
                  onChange={(e) => setLongMAData(prev => ({ ...prev, label: e.target.value }))}
                  className="flex-1"
                />
              </div>
              <Input
                placeholder="当前值"
                value={longMAData.current}
                onChange={(e) => setLongMAData(prev => ({ ...prev, current: e.target.value }))}
              />
              <Input
                placeholder="前一日值"
                value={longMAData.previous}
                onChange={(e) => setLongMAData(prev => ({ ...prev, previous: e.target.value }))}
              />
            </div>
          </div>
        </div>

        {/* 示例数据按钮 */}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => useExampleData('golden')}>
            金叉示例
          </Button>
          <Button variant="outline" size="sm" onClick={() => useExampleData('death')}>
            死叉示例
          </Button>
          <Button variant="outline" size="sm" onClick={() => useExampleData('approaching')}>
            接近交叉示例
          </Button>
          <Button variant="outline" size="sm" onClick={clearData}>
            清空数据
          </Button>
        </div>

        {/* 分析结果 */}
        {crossSignalAnalysis && (
          <div className="space-y-4">
            <Separator />
            
            {/* 信号类型展示 */}
            <div className="space-y-3">
              {(() => {
                const signalDisplay = getSignalDisplay(crossSignalAnalysis.type);
                const IconComponent = signalDisplay.icon;
                
                return (
                  <div className={`p-4 rounded-lg border-2 ${signalDisplay.bg} ${signalDisplay.borderColor}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <IconComponent className={`h-6 w-6 ${signalDisplay.color}`} />
                      <span className={`text-lg font-bold ${signalDisplay.color}`}>
                        {signalDisplay.text}
                      </span>
                      <Badge variant="outline" className="ml-auto">
                        {crossSignalAnalysis.description}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700 mb-3">
                      {crossSignalAnalysis.advice}
                    </p>
                    
                    {/* 强度和可靠性 */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>信号强度</span>
                          <span>{crossSignalAnalysis.strength.toFixed(0)}%</span>
                        </div>
                        <Progress value={crossSignalAnalysis.strength} className="h-2" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>可靠性</span>
                          <span>{crossSignalAnalysis.reliability.toFixed(0)}%</span>
                        </div>
                        <Progress value={crossSignalAnalysis.reliability} className="h-2" />
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 详细分析 */}
            <div className="space-y-3">
              <h5 className="font-medium">详细分析</h5>
              <div className="space-y-2">
                {crossSignalAnalysis.details.map((detail, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
                    <span className="text-gray-600">{detail}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 当前状态 */}
            {crossData && (
              <div className="space-y-3">
                <h5 className="font-medium">当前状态</h5>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="text-xs text-green-700 mb-1">{crossData.shortMA.label}</div>
                    <div className="text-lg font-bold text-green-800">
                      ¥{crossData.shortMA.current}
                    </div>
                    <div className="text-xs text-green-600">
                      {crossData.shortMA.current > crossData.shortMA.previous ? '↗' : '↘'} 
                      {(crossData.shortMA.current - crossData.shortMA.previous).toFixed(3)}
                    </div>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="text-xs text-blue-700 mb-1">{crossData.longMA.label}</div>
                    <div className="text-lg font-bold text-blue-800">
                      ¥{crossData.longMA.current}
                    </div>
                    <div className="text-xs text-blue-600">
                      {crossData.longMA.current > crossData.longMA.previous ? '↗' : '↘'} 
                      {(crossData.longMA.current - crossData.longMA.previous).toFixed(3)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 使用说明 */}
        {!crossSignalAnalysis && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-gray-600 mt-0.5" />
              <div className="space-y-2">
                <h5 className="font-semibold text-gray-800">使用说明</h5>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>1. 选择或自定义均线组合</p>
                  <p>2. 输入两条均线的当前值和前一日值</p>
                  <p>3. 系统将自动检测交叉信号</p>
                  <p>4. 分析信号强度和可靠性</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MACrossSignalDetector;