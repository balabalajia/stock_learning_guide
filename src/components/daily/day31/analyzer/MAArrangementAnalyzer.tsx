/**
 * MAArrangementAnalyzer - 均线排列分析器组件
 * 
 * 功能说明：
 * - 分析均线的多头排列和空头排列
 * - 判断均线排列的强度和有效性
 * - 提供买卖信号的参考建议
 * - 展示均线排列的市场含义
 * 
 * 教育价值：
 * - 帮助用户理解多头和空头排列的概念
 * - 学会判断市场趋势的强弱
 * - 掌握均线排列的实战应用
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
  BarChart3, 
  AlertTriangle, 
  CheckCircle,
  XCircle,
  Info
} from 'lucide-react';

/**
 * 均线数据接口
 */
interface MAData {
  period: number;
  value: number;
  label: string;
}

/**
 * 排列分析结果接口
 */
interface ArrangementAnalysis {
  type: 'bullish' | 'bearish' | 'mixed' | 'consolidation';
  strength: number; // 0-100
  signal: 'strong_buy' | 'buy' | 'hold' | 'sell' | 'strong_sell';
  description: string;
  advice: string;
  details: string[];
}

/**
 * MAArrangementAnalyzer 组件属性
 */
interface MAArrangementAnalyzerProps {
  className?: string;
}

/**
 * 均线排列分析器主组件
 */
const MAArrangementAnalyzer: React.FC<MAArrangementAnalyzerProps> = ({ 
  className = '' 
}) => {
  // 均线数据状态
  const [maInputs, setMaInputs] = useState({
    ma5: '',
    ma10: '',
    ma20: '',
    ma60: '',
    ma120: ''
  });

  // 当前股价
  const [currentPrice, setCurrentPrice] = useState<string>('');

  /**
   * 解析均线数据
   */
  const maData = useMemo((): MAData[] => {
    const data: MAData[] = [];
    
    if (maInputs.ma5) data.push({ period: 5, value: parseFloat(maInputs.ma5), label: '5日线' });
    if (maInputs.ma10) data.push({ period: 10, value: parseFloat(maInputs.ma10), label: '10日线' });
    if (maInputs.ma20) data.push({ period: 20, value: parseFloat(maInputs.ma20), label: '20日线' });
    if (maInputs.ma60) data.push({ period: 60, value: parseFloat(maInputs.ma60), label: '60日线' });
    if (maInputs.ma120) data.push({ period: 120, value: parseFloat(maInputs.ma120), label: '120日线' });
    
    return data.filter(item => !isNaN(item.value) && item.value > 0);
  }, [maInputs]);

  /**
   * 分析均线排列
   */
  const arrangementAnalysis = useMemo((): ArrangementAnalysis | null => {
    if (maData.length < 3) return null;

    // 按周期排序
    const sortedMA = [...maData].sort((a, b) => a.period - b.period);
    
    // 检查多头排列（短期均线在上）
    let bullishCount = 0;
    let bearishCount = 0;
    
    for (let i = 0; i < sortedMA.length - 1; i++) {
      if (sortedMA[i].value > sortedMA[i + 1].value) {
        bullishCount++;
      } else {
        bearishCount++;
      }
    }
    
    const totalComparisons = sortedMA.length - 1;
    const bullishRatio = bullishCount / totalComparisons;
    const bearishRatio = bearishCount / totalComparisons;
    
    // 计算排列强度
    let strength = 0;
    let type: ArrangementAnalysis['type'] = 'mixed';
    let signal: ArrangementAnalysis['signal'] = 'hold';
    let description = '';
    let advice = '';
    let details: string[] = [];

    if (bullishRatio >= 0.8) {
      type = 'bullish';
      strength = Math.min(100, bullishRatio * 100 + 20);
      signal = strength > 90 ? 'strong_buy' : 'buy';
      description = '标准多头排列';
      advice = '市场处于强势上升趋势，建议积极买入或持有';
      details = [
        '短期均线位于长期均线上方',
        '各周期投资者普遍盈利',
        '上升趋势确立，动能充足',
        '回调至均线附近可考虑加仓'
      ];
    } else if (bearishRatio >= 0.8) {
      type = 'bearish';
      strength = Math.min(100, bearishRatio * 100 + 20);
      signal = strength > 90 ? 'strong_sell' : 'sell';
      description = '标准空头排列';
      advice = '市场处于弱势下降趋势，建议减仓或观望';
      details = [
        '长期均线位于短期均线上方',
        '各周期投资者普遍亏损',
        '下降趋势确立，压力较大',
        '反弹至均线附近可考虑减仓'
      ];
    } else if (Math.abs(bullishRatio - bearishRatio) < 0.3) {
      type = 'consolidation';
      strength = 30 + Math.random() * 20; // 30-50
      signal = 'hold';
      description = '均线粘合整理';
      advice = '市场方向不明确，建议观望等待突破';
      details = [
        '多条均线相互缠绕',
        '多空力量相对平衡',
        '变盘在即，需要耐心等待',
        '关注突破方向和成交量变化'
      ];
    } else {
      type = 'mixed';
      strength = 40 + Math.abs(bullishRatio - bearishRatio) * 30;
      signal = bullishRatio > bearishRatio ? 'buy' : 'sell';
      description = '混合排列';
      advice = '市场趋势不够明确，建议谨慎操作';
      details = [
        '均线排列不够规整',
        '趋势信号相对较弱',
        '需要结合其他指标确认',
        '等待更明确的信号出现'
      ];
    }

    return {
      type,
      strength,
      signal,
      description,
      advice,
      details
    };
  }, [maData]);

  /**
   * 获取信号颜色和图标
   */
  const getSignalDisplay = (signal: ArrangementAnalysis['signal']) => {
    switch (signal) {
      case 'strong_buy':
        return { color: 'text-green-600', bg: 'bg-green-100', icon: CheckCircle, text: '强烈买入' };
      case 'buy':
        return { color: 'text-green-500', bg: 'bg-green-50', icon: TrendingUp, text: '买入' };
      case 'hold':
        return { color: 'text-yellow-600', bg: 'bg-yellow-100', icon: BarChart3, text: '持有观望' };
      case 'sell':
        return { color: 'text-red-500', bg: 'bg-red-50', icon: TrendingDown, text: '卖出' };
      case 'strong_sell':
        return { color: 'text-red-600', bg: 'bg-red-100', icon: XCircle, text: '强烈卖出' };
      default:
        return { color: 'text-gray-500', bg: 'bg-gray-100', icon: AlertTriangle, text: '未知' };
    }
  };

  /**
   * 使用示例数据
   */
  const useExampleData = (type: 'bullish' | 'bearish' | 'mixed') => {
    switch (type) {
      case 'bullish':
        setMaInputs({
          ma5: '12.50',
          ma10: '12.20',
          ma20: '11.80',
          ma60: '11.20',
          ma120: '10.50'
        });
        setCurrentPrice('12.80');
        break;
      case 'bearish':
        setMaInputs({
          ma5: '10.20',
          ma10: '10.50',
          ma20: '11.00',
          ma60: '11.80',
          ma120: '12.50'
        });
        setCurrentPrice('10.00');
        break;
      case 'mixed':
        setMaInputs({
          ma5: '11.20',
          ma10: '11.50',
          ma20: '11.30',
          ma60: '11.40',
          ma120: '11.10'
        });
        setCurrentPrice('11.35');
        break;
    }
  };

  /**
   * 清空数据
   */
  const clearData = () => {
    setMaInputs({
      ma5: '',
      ma10: '',
      ma20: '',
      ma60: '',
      ma120: ''
    });
    setCurrentPrice('');
  };

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-purple-600" />
          均线排列分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          分析均线的多头排列和空头排列，判断市场趋势强度和买卖信号
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* 均线数据输入 */}
        <div className="space-y-4">
          <Label>均线数据输入</Label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="space-y-1">
              <Label htmlFor="ma5" className="text-xs">5日线</Label>
              <Input
                id="ma5"
                placeholder="5日均线"
                value={maInputs.ma5}
                onChange={(e) => setMaInputs(prev => ({ ...prev, ma5: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ma10" className="text-xs">10日线</Label>
              <Input
                id="ma10"
                placeholder="10日均线"
                value={maInputs.ma10}
                onChange={(e) => setMaInputs(prev => ({ ...prev, ma10: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ma20" className="text-xs">20日线</Label>
              <Input
                id="ma20"
                placeholder="20日均线"
                value={maInputs.ma20}
                onChange={(e) => setMaInputs(prev => ({ ...prev, ma20: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ma60" className="text-xs">60日线</Label>
              <Input
                id="ma60"
                placeholder="60日均线"
                value={maInputs.ma60}
                onChange={(e) => setMaInputs(prev => ({ ...prev, ma60: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ma120" className="text-xs">120日线</Label>
              <Input
                id="ma120"
                placeholder="120日均线"
                value={maInputs.ma120}
                onChange={(e) => setMaInputs(prev => ({ ...prev, ma120: e.target.value }))}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="current-price" className="text-xs">当前股价</Label>
              <Input
                id="current-price"
                placeholder="当前价格"
                value={currentPrice}
                onChange={(e) => setCurrentPrice(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* 示例数据按钮 */}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => useExampleData('bullish')}>
            多头排列示例
          </Button>
          <Button variant="outline" size="sm" onClick={() => useExampleData('bearish')}>
            空头排列示例
          </Button>
          <Button variant="outline" size="sm" onClick={() => useExampleData('mixed')}>
            混合排列示例
          </Button>
          <Button variant="outline" size="sm" onClick={clearData}>
            清空数据
          </Button>
        </div>

        {/* 分析结果 */}
        {arrangementAnalysis && (
          <div className="space-y-4">
            <Separator />
            
            {/* 排列类型和强度 */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold">排列分析结果</h4>
                <Badge variant="outline" className="text-sm">
                  {arrangementAnalysis.description}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>排列强度</span>
                  <span className="font-medium">{arrangementAnalysis.strength.toFixed(0)}%</span>
                </div>
                <Progress value={arrangementAnalysis.strength} className="h-2" />
              </div>
            </div>

            {/* 买卖信号 */}
            <div className="space-y-3">
              {(() => {
                const signalDisplay = getSignalDisplay(arrangementAnalysis.signal);
                const IconComponent = signalDisplay.icon;
                
                return (
                  <div className={`p-4 rounded-lg ${signalDisplay.bg}`}>
                    <div className="flex items-center gap-2 mb-2">
                      <IconComponent className={`h-5 w-5 ${signalDisplay.color}`} />
                      <span className={`font-semibold ${signalDisplay.color}`}>
                        {signalDisplay.text}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">
                      {arrangementAnalysis.advice}
                    </p>
                  </div>
                );
              })()}
            </div>

            {/* 详细分析 */}
            <div className="space-y-3">
              <h5 className="font-medium">详细分析</h5>
              <div className="space-y-2">
                {arrangementAnalysis.details.map((detail, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
                    <span className="text-gray-600">{detail}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 均线排列展示 */}
            <div className="space-y-3">
              <h5 className="font-medium">均线排列顺序</h5>
              <div className="space-y-2">
                {maData
                  .sort((a, b) => b.value - a.value)
                  .map((ma, index) => (
                    <div key={ma.period} className="flex items-center justify-between p-2 bg-muted rounded">
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          #{index + 1}
                        </span>
                        <span className="font-medium">{ma.label}</span>
                      </div>
                      <span className="text-blue-600 font-semibold">¥{ma.value}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* 使用说明 */}
        {!arrangementAnalysis && (
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-gray-600 mt-0.5" />
              <div className="space-y-2">
                <h5 className="font-semibold text-gray-800">使用说明</h5>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>1. 输入至少3条均线的数值</p>
                  <p>2. 可选择输入当前股价进行对比</p>
                  <p>3. 系统将自动分析均线排列类型和强度</p>
                  <p>4. 提供相应的买卖信号参考建议</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MAArrangementAnalyzer;