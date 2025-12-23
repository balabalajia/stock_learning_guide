/**
 * MASupportResistanceAnalyzer - 均线支撑阻力分析器组件
 * 
 * 功能说明：
 * - 分析均线的支撑和阻力作用
 * - 判断支撑阻力的强度和有效性
 * - 提供突破和回调的操作建议
 * - 展示不同均线的支撑阻力效果
 * 
 * 教育价值：
 * - 帮助用户理解均线支撑阻力的原理
 * - 学会判断支撑阻力的强弱
 * - 掌握支撑阻力位的实战应用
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
  Shield, 
  TrendingUp, 
  TrendingDown, 
  Target,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowUp,
  ArrowDown,
  Info,
  Zap
} from 'lucide-react';

/**
 * 支撑阻力数据接口
 */
interface SupportResistanceData {
  currentPrice: number;
  maLevels: {
    period: number;
    value: number;
    label: string;
    slope: number; // 均线斜率
    testCount: number; // 测试次数
  }[];
}

/**
 * 支撑阻力分析结果接口
 */
interface SRAnalysisResult {
  type: 'support' | 'resistance' | 'neutral';
  level: number;
  strength: number; // 0-100
  distance: number; // 距离当前价格的距离
  distancePercent: number; // 距离百分比
  reliability: number; // 可靠性 0-100
  action: 'buy_support' | 'sell_resistance' | 'breakout_buy' | 'breakdown_sell' | 'hold';
  description: string;
  advice: string;
  details: string[];
}

/**
 * MASupportResistanceAnalyzer 组件属性
 */
interface MASupportResistanceAnalyzerProps {
  className?: string;
}

/**
 * 均线支撑阻力分析器主组件
 */
const MASupportResistanceAnalyzer: React.FC<MASupportResistanceAnalyzerProps> = ({ 
  className = '' 
}) => {
  // 当前股价
  const [currentPrice, setCurrentPrice] = useState<string>('');
  
  // 均线数据
  const [maLevels, setMaLevels] = useState([
    { period: '5', value: '', label: '5日线', slope: '', testCount: '0' },
    { period: '10', value: '', label: '10日线', slope: '', testCount: '0' },
    { period: '20', value: '', label: '20日线', slope: '', testCount: '0' },
    { period: '60', value: '', label: '60日线', slope: '', testCount: '0' }
  ]);

  /**
   * 解析支撑阻力数据
   */
  const srData = useMemo((): SupportResistanceData | null => {
    const price = parseFloat(currentPrice);
    if (isNaN(price) || price <= 0) return null;

    const validLevels = maLevels
      .filter(level => {
        const value = parseFloat(level.value);
        const slope = parseFloat(level.slope);
        const testCount = parseInt(level.testCount);
        return !isNaN(value) && value > 0 && !isNaN(slope) && !isNaN(testCount);
      })
      .map(level => ({
        period: parseInt(level.period),
        value: parseFloat(level.value),
        label: level.label,
        slope: parseFloat(level.slope),
        testCount: parseInt(level.testCount)
      }));

    if (validLevels.length === 0) return null;

    return {
      currentPrice: price,
      maLevels: validLevels
    };
  }, [currentPrice, maLevels]);

  /**
   * 分析支撑阻力
   */
  const srAnalysis = useMemo((): SRAnalysisResult[] => {
    if (!srData) return [];

    return srData.maLevels.map(level => {
      const distance = level.value - srData.currentPrice;
      const distancePercent = (distance / srData.currentPrice) * 100;
      const absDistancePercent = Math.abs(distancePercent);
      
      // 判断是支撑还是阻力
      const type: SRAnalysisResult['type'] = 
        distance < 0 ? 'support' : distance > 0 ? 'resistance' : 'neutral';
      
      // 计算强度（基于周期、斜率、测试次数、距离）
      let strength = 0;
      
      // 周期权重（长期均线权重更高）
      const periodWeight = Math.min(100, (level.period / 250) * 100);
      
      // 斜率权重（与价格方向一致的斜率权重更高）
      const slopeWeight = type === 'support' 
        ? (level.slope > 0 ? 30 : 10) 
        : (level.slope < 0 ? 30 : 10);
      
      // 测试次数权重（测试次数少的更强）
      const testWeight = Math.max(10, 50 - level.testCount * 10);
      
      // 距离权重（距离适中的更有效）
      const distanceWeight = absDistancePercent < 1 ? 30 : 
                           absDistancePercent < 3 ? 20 : 
                           absDistancePercent < 5 ? 10 : 5;
      
      strength = (periodWeight * 0.3 + slopeWeight * 0.3 + testWeight * 0.2 + distanceWeight * 0.2);
      strength = Math.min(100, Math.max(0, strength));
      
      // 计算可靠性
      let reliability = strength;
      if (level.testCount > 3) reliability -= 20; // 测试次数过多降低可靠性
      if (absDistancePercent > 5) reliability -= 30; // 距离过远降低可靠性
      reliability = Math.min(100, Math.max(0, reliability));
      
      // 确定操作建议
      let action: SRAnalysisResult['action'] = 'hold';
      let description = '';
      let advice = '';
      let details: string[] = [];
      
      if (type === 'support') {
        if (absDistancePercent < 2 && strength > 70) {
          action = 'buy_support';
          description = '强支撑位';
          advice = '接近强支撑位，可考虑买入';
        } else if (absDistancePercent > 5) {
          action = 'breakdown_sell';
          description = '支撑失效';
          advice = '已跌破支撑位，建议止损';
        } else {
          description = '支撑位';
          advice = '关注支撑位表现';
        }
        
        details = [
          `支撑位：¥${level.value}`,
          `距离：${Math.abs(distance).toFixed(2)}元 (${absDistancePercent.toFixed(1)}%)`,
          `均线斜率：${level.slope > 0 ? '上升' : level.slope < 0 ? '下降' : '平缓'}`,
          `历史测试：${level.testCount}次`,
          level.slope > 0 ? '上升趋势中的支撑更强' : '下降趋势中的支撑较弱'
        ];
      } else if (type === 'resistance') {
        if (absDistancePercent < 2 && strength > 70) {
          action = 'sell_resistance';
          description = '强阻力位';
          advice = '接近强阻力位，可考虑减仓';
        } else if (absDistancePercent > 5) {
          action = 'breakout_buy';
          description = '突破阻力';
          advice = '已突破阻力位，可考虑追涨';
        } else {
          description = '阻力位';
          advice = '关注阻力位表现';
        }
        
        details = [
          `阻力位：¥${level.value}`,
          `距离：${distance.toFixed(2)}元 (${distancePercent.toFixed(1)}%)`,
          `均线斜率：${level.slope > 0 ? '上升' : level.slope < 0 ? '下降' : '平缓'}`,
          `历史测试：${level.testCount}次`,
          level.slope < 0 ? '下降趋势中的阻力更强' : '上升趋势中的阻力较弱'
        ];
      } else {
        description = '当前位置';
        advice = '价格正好在均线上';
        details = [
          `当前正好在${level.label}上`,
          '关注价格突破方向',
          '可能成为支撑或阻力'
        ];
      }
      
      return {
        type,
        level: level.value,
        strength,
        distance,
        distancePercent,
        reliability,
        action,
        description,
        advice,
        details
      };
    }).sort((a, b) => Math.abs(a.distance) - Math.abs(b.distance)); // 按距离排序
  }, [srData]);

  /**
   * 获取操作建议的显示样式
   */
  const getActionDisplay = (action: SRAnalysisResult['action']) => {
    switch (action) {
      case 'buy_support':
        return { color: 'text-green-600', bg: 'bg-green-100', icon: ArrowUp, text: '支撑买入' };
      case 'sell_resistance':
        return { color: 'text-red-600', bg: 'bg-red-100', icon: ArrowDown, text: '阻力卖出' };
      case 'breakout_buy':
        return { color: 'text-blue-600', bg: 'bg-blue-100', icon: TrendingUp, text: '突破买入' };
      case 'breakdown_sell':
        return { color: 'text-orange-600', bg: 'bg-orange-100', icon: TrendingDown, text: '破位卖出' };
      default:
        return { color: 'text-gray-600', bg: 'bg-gray-100', icon: Target, text: '持有观望' };
    }
  };

  /**
   * 更新均线数据
   */
  const updateMALevel = (index: number, field: string, value: string) => {
    setMaLevels(prev => prev.map((level, i) => 
      i === index ? { ...level, [field]: value } : level
    ));
  };

  /**
   * 使用示例数据
   */
  const useExampleData = () => {
    setCurrentPrice('12.35');
    setMaLevels([
      { period: '5', value: '12.20', label: '5日线', slope: '0.05', testCount: '1' },
      { period: '10', value: '12.00', label: '10日线', slope: '0.03', testCount: '2' },
      { period: '20', value: '11.80', label: '20日线', slope: '0.02', testCount: '1' },
      { period: '60', value: '12.50', label: '60日线', slope: '-0.01', testCount: '3' }
    ]);
  };

  /**
   * 清空数据
   */
  const clearData = () => {
    setCurrentPrice('');
    setMaLevels([
      { period: '5', value: '', label: '5日线', slope: '', testCount: '0' },
      { period: '10', value: '', label: '10日线', slope: '', testCount: '0' },
      { period: '20', value: '', label: '20日线', slope: '', testCount: '0' },
      { period: '60', value: '', label: '60日线', slope: '', testCount: '0' }
    ]);
  };

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-indigo-600" />
          均线支撑阻力分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          分析均线的支撑和阻力作用，判断关键位置的强度和操作建议
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 当前股价输入 */}
        <div className="space-y-2">
          <Label htmlFor="current-price">当前股价</Label>
          <Input
            id="current-price"
            placeholder="输入当前股价"
            value={currentPrice}
            onChange={(e) => setCurrentPrice(e.target.value)}
            className="text-lg font-semibold"
          />
        </div>

        {/* 均线数据输入 */}
        <div className="space-y-4">
          <Label>均线数据</Label>
          <div className="space-y-3">
            {maLevels.map((level, index) => (
              <div key={index} className="grid grid-cols-5 gap-2">
                <Input
                  placeholder="周期"
                  value={level.period}
                  onChange={(e) => updateMALevel(index, 'period', e.target.value)}
                  className="text-center"
                />
                <Input
                  placeholder="均线值"
                  value={level.value}
                  onChange={(e) => updateMALevel(index, 'value', e.target.value)}
                />
                <Input
                  placeholder="斜率"
                  value={level.slope}
                  onChange={(e) => updateMALevel(index, 'slope', e.target.value)}
                  className="text-center"
                />
                <Input
                  placeholder="测试次数"
                  value={level.testCount}
                  onChange={(e) => updateMALevel(index, 'testCount', e.target.value)}
                  className="text-center"
                />
                <Input
                  placeholder="标签"
                  value={level.label}
                  onChange={(e) => updateMALevel(index, 'label', e.target.value)}
                />
              </div>
            ))}
          </div>
          <div className="text-xs text-muted-foreground">
            斜率：正数表示上升，负数表示下降；测试次数：历史上测试该位置的次数
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={useExampleData}>
            使用示例数据
          </Button>
          <Button variant="outline" size="sm" onClick={clearData}>
            清空数据
          </Button>
        </div>

        {/* 分析结果 */}
        {srAnalysis.length > 0 && (
          <div className="space-y-4">
            <Separator />
            
            <div className="space-y-3">
              <h4 className="font-semibold flex items-center gap-2">
                <Target className="h-4 w-4" />
                支撑阻力分析结果
              </h4>
              
              <div className="space-y-3">
                {srAnalysis.map((analysis, index) => {
                  const actionDisplay = getActionDisplay(analysis.action);
                  const IconComponent = actionDisplay.icon;
                  
                  return (
                    <div key={index} className={`p-4 rounded-lg border ${actionDisplay.bg}`}>
                      {/* 标题行 */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <IconComponent className={`h-4 w-4 ${actionDisplay.color}`} />
                          <span className="font-semibold">{analysis.description}</span>
                          <Badge variant="outline" className="text-xs">
                            ¥{analysis.level}
                          </Badge>
                        </div>
                        <span className={`text-sm font-medium ${actionDisplay.color}`}>
                          {actionDisplay.text}
                        </span>
                      </div>
                      
                      {/* 建议 */}
                      <p className="text-sm text-gray-700 mb-3">
                        {analysis.advice}
                      </p>
                      
                      {/* 强度和可靠性 */}
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>强度</span>
                            <span>{analysis.strength.toFixed(0)}%</span>
                          </div>
                          <Progress value={analysis.strength} className="h-2" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>可靠性</span>
                            <span>{analysis.reliability.toFixed(0)}%</span>
                          </div>
                          <Progress value={analysis.reliability} className="h-2" />
                        </div>
                      </div>
                      
                      {/* 详细信息 */}
                      <div className="space-y-1">
                        {analysis.details.map((detail, detailIndex) => (
                          <div key={detailIndex} className="flex items-start gap-2 text-xs">
                            <div className="w-1 h-1 rounded-full bg-gray-400 mt-1.5 flex-shrink-0"></div>
                            <span className="text-gray-600">{detail}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 总体建议 */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-start gap-2">
                <Zap className="h-4 w-4 text-blue-600 mt-0.5" />
                <div className="space-y-2">
                  <h5 className="font-semibold text-blue-800">操作建议</h5>
                  <div className="text-sm text-blue-700 space-y-1">
                    <p>• 关注最近的支撑阻力位，距离越近影响越大</p>
                    <p>• 强度和可靠性高的位置更值得重视</p>
                    <p>• 结合成交量确认突破或支撑的有效性</p>
                    <p>• 设置合理的止损位，防范支撑失效风险</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 使用说明 */}
        {srAnalysis.length === 0 && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-gray-600 mt-0.5" />
              <div className="space-y-2">
                <h5 className="font-semibold text-gray-800">使用说明</h5>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>1. 输入当前股价</p>
                  <p>2. 输入各条均线的数值、斜率和历史测试次数</p>
                  <p>3. 系统将分析每条均线的支撑阻力作用</p>
                  <p>4. 根据分析结果制定操作策略</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MASupportResistanceAnalyzer;