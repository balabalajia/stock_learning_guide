/**
 * 资金流向图表组件
 * 
 * 功能说明：
 * - 展示北向资金流向趋势
 * - 模拟资金流向数据
 * - 提供资金流向分析
 * - 支持不同时间周期查看
 * 
 *
 * 
 */

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, DollarSign, BarChart3 } from 'lucide-react';

/**
 * 资金流向数据接口
 */
interface CapitalFlowData {
  /** 日期 */
  date: string;
  /** 北向资金净流入（亿元） */
  northboundFlow: number;
  /** 南向资金净流入（亿元） */
  southboundFlow: number;
  /** 累计净流入（亿元） */
  cumulativeFlow: number;
}

/**
 * 时间周期类型
 */
type TimePeriod = 'week' | 'month' | 'quarter';

/**
 * 资金流向图表组件
 */
export const CapitalFlowChart: React.FC = () => {
  // 当前选择的时间周期
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('week');

  /**
   * 生成模拟资金流向数据
   */
  const generateMockData = (period: TimePeriod): CapitalFlowData[] => {
    const data: CapitalFlowData[] = [];
    let cumulative = 0;
    
    const getDaysCount = () => {
      switch (period) {
        case 'week': return 7;
        case 'month': return 30;
        case 'quarter': return 90;
      }
    };
    
    const daysCount = getDaysCount();
    const today = new Date();
    
    for (let i = daysCount - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // 生成随机但有趋势的资金流向数据
      const baseFlow = Math.random() * 100 - 30; // -30 到 70 之间
      const northboundFlow = Math.round(baseFlow * 10) / 10;
      const southboundFlow = Math.round((Math.random() * 40 - 20) * 10) / 10;
      
      cumulative += northboundFlow;
      
      data.push({
        date: date.toISOString().split('T')[0],
        northboundFlow,
        southboundFlow,
        cumulativeFlow: Math.round(cumulative * 10) / 10
      });
    }
    
    return data;
  };

  /**
   * 获取当前周期的数据
   */
  const currentData = useMemo(() => generateMockData(selectedPeriod), [selectedPeriod]);

  /**
   * 计算统计数据
   */
  const statistics = useMemo(() => {
    const totalInflow = currentData.reduce((sum, item) => sum + Math.max(0, item.northboundFlow), 0);
    const totalOutflow = currentData.reduce((sum, item) => sum + Math.min(0, item.northboundFlow), 0);
    const netFlow = currentData.reduce((sum, item) => sum + item.northboundFlow, 0);
    const inflowDays = currentData.filter(item => item.northboundFlow > 0).length;
    const outflowDays = currentData.filter(item => item.northboundFlow < 0).length;
    
    return {
      totalInflow: Math.round(totalInflow * 10) / 10,
      totalOutflow: Math.round(Math.abs(totalOutflow) * 10) / 10,
      netFlow: Math.round(netFlow * 10) / 10,
      inflowDays,
      outflowDays,
      inflowRatio: Math.round((inflowDays / currentData.length) * 100)
    };
  }, [currentData]);

  /**
   * 获取资金流向趋势描述
   */
  const getTrendDescription = () => {
    const { netFlow, inflowRatio } = statistics;
    
    if (netFlow > 50 && inflowRatio > 60) {
      return { text: '强势流入', color: 'bg-green-500', icon: TrendingUp };
    } else if (netFlow > 0 && inflowRatio > 50) {
      return { text: '温和流入', color: 'bg-green-400', icon: TrendingUp };
    } else if (netFlow < -50 && inflowRatio < 40) {
      return { text: '强势流出', color: 'bg-red-500', icon: TrendingDown };
    } else if (netFlow < 0 && inflowRatio < 50) {
      return { text: '温和流出', color: 'bg-red-400', icon: TrendingDown };
    } else {
      return { text: '震荡整理', color: 'bg-yellow-400', icon: BarChart3 };
    }
  };

  const trendInfo = getTrendDescription();
  const TrendIcon = trendInfo.icon;

  return (
    <div className="w-full space-y-6">
      {/* 时间周期选择 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            北向资金流向分析
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedPeriod} onValueChange={(value) => setSelectedPeriod(value as TimePeriod)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="week">近一周</TabsTrigger>
              <TabsTrigger value="month">近一月</TabsTrigger>
              <TabsTrigger value="quarter">近三月</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* 统计概览 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>资金流向概览</span>
            <Badge className={`${trendInfo.color} text-white`}>
              <TrendIcon className="h-4 w-4 mr-1" />
              {trendInfo.text}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {statistics.totalInflow}亿
              </div>
              <div className="text-sm text-muted-foreground">总流入</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {statistics.totalOutflow}亿
              </div>
              <div className="text-sm text-muted-foreground">总流出</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className={`text-2xl font-bold ${statistics.netFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {statistics.netFlow >= 0 ? '+' : ''}{statistics.netFlow}亿
              </div>
              <div className="text-sm text-muted-foreground">净流入</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {statistics.inflowRatio}%
              </div>
              <div className="text-sm text-muted-foreground">流入占比</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 资金流向图表 */}
      <Card>
        <CardHeader>
          <CardTitle>资金流向趋势图</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* 简化的柱状图展示 */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>日期</span>
                <span>北向资金（亿元）</span>
              </div>
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {currentData.slice(-10).map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span className="text-sm font-mono">
                      {new Date(item.date).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' })}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center w-32">
                        <div 
                          className={`h-4 rounded ${item.northboundFlow >= 0 ? 'bg-green-500' : 'bg-red-500'}`}
                          style={{ 
                            width: `${Math.min(Math.abs(item.northboundFlow) / 100 * 100, 100)}%`,
                            minWidth: '2px'
                          }}
                        />
                      </div>
                      <span className={`text-sm font-semibold w-16 text-right ${
                        item.northboundFlow >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {item.northboundFlow >= 0 ? '+' : ''}{item.northboundFlow}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 累计流向 */}
            <div className="pt-4 border-t">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold">累计净流入：</span>
                <span className={`text-lg font-bold ${
                  currentData[currentData.length - 1]?.cumulativeFlow >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {currentData[currentData.length - 1]?.cumulativeFlow >= 0 ? '+' : ''}
                  {currentData[currentData.length - 1]?.cumulativeFlow}亿元
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 分析说明 */}
      <Card>
        <CardHeader>
          <CardTitle>资金流向分析</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold">流入天数统计</h4>
              <div className="flex justify-between">
                <span>流入天数：</span>
                <span className="font-semibold text-green-600">{statistics.inflowDays}天</span>
              </div>
              <div className="flex justify-between">
                <span>流出天数：</span>
                <span className="font-semibold text-red-600">{statistics.outflowDays}天</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${statistics.inflowRatio}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">市场解读</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                {statistics.netFlow > 0 ? (
                  <>
                    <p>• 北向资金整体呈净流入态势</p>
                    <p>• 外资对A股市场保持乐观态度</p>
                    <p>• 建议关注外资重仓股表现</p>
                  </>
                ) : (
                  <>
                    <p>• 北向资金整体呈净流出态势</p>
                    <p>• 外资对A股市场相对谨慎</p>
                    <p>• 需要关注市场风险偏好变化</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 使用说明 */}
      <Card>
        <CardHeader>
          <CardTitle>使用说明</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>• 北向资金指通过沪深港通流入A股的外资</p>
          <p>• 正值表示净流入，负值表示净流出</p>
          <p>• 北向资金被称为"聪明钱"，具有一定参考价值</p>
          <p>• 建议结合市场整体情况和个股基本面分析</p>
          <p>• 短期波动属正常现象，重点关注中长期趋势</p>
        </CardContent>
      </Card>
    </div>
  );
};