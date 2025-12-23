import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  Calculator, 
  BarChart3, 
  Clock, 
  Target,
  BookOpen,
  Lightbulb
} from 'lucide-react';

// 导入第9天的特殊组件
import { OrderTypeComparison, TradingRuleSimulator, AuctionCalculator } from '@/components/daily/day9';

/**
 * Day9Handler - 第9天学习内容处理器
 * 负责渲染第9天的特殊组件：委托方式与成交规则
 */
export class Day9Handler {
  /**
   * 渲染指定的组件
   * @param componentName - 组件名称
   * @returns React组件或null
   */
  static renderComponent(componentName: string): React.ReactNode {
    switch (componentName) {
      // 与 dayConfigs.tabs 中的值保持一致
      case 'order-types':
      case 'order-comparison': // 兼容旧命名
        return <Day9HandlerComponent activeTab="order-types" />;
      case 'trading-rules':
      case 'trading-simulator': // 兼容旧命名
        return <Day9HandlerComponent activeTab="trading-rules" />;
      case 'auction-calculator':
        return <Day9HandlerComponent activeTab="auction-calculator" />;
      default:
        return <Day9HandlerComponent />;
    }
  }
}

/**
 * Day9HandlerComponent组件属性接口
 */
interface Day9HandlerComponentProps {
  activeTab?: string;
  className?: string;
}

/**
 * Day 9 Handler组件
 * 提供第9天学习内容的完整交互式体验
 * 
 * @param {Day9HandlerComponentProps} props - 组件属性
 * @returns {JSX.Element} Day9Handler组件
 */
const Day9HandlerComponent: React.FC<Day9HandlerComponentProps> = ({ 
  activeTab = 'order-types',
  className = '' 
}) => {
  return (
    <div className={`w-full space-y-6 ${className}`}>
      {/* 主要内容区域 */}
      <Tabs defaultValue={activeTab} className="w-full">
        {/* 委托方式对比标签页 */}
        <TabsContent value="order-types" className="space-y-6">
          <OrderTypeComparison />
        </TabsContent>

        {/* 成交规则模拟标签页 */}
        <TabsContent value="trading-rules" className="space-y-6">
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center text-green-900">
                <Lightbulb className="w-5 h-5 mr-2" />
                学习重点
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-green-800">
                <div>
                  <h4 className="font-semibold mb-2">成交原则</h4>
                  <ul className="space-y-1">
                    <li>• 价格优先：更优价格先成交</li>
                    <li>• 时间优先：同价格先到先成交</li>
                    <li>• 撮合机制：自动匹配买卖订单</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">实战应用</h4>
                  <ul className="space-y-1">
                    <li>• 理解盘口变化规律</li>
                    <li>• 掌握委托时机选择</li>
                    <li>• 提高成交概率技巧</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <TradingRuleSimulator />
        </TabsContent>

        {/* 集合竞价计算标签页 */}
        <TabsContent value="auction-calculator" className="space-y-6">
          <Card className="bg-gradient-to-r from-purple-50 to-violet-50 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center text-purple-900">
                <Lightbulb className="w-5 h-5 mr-2" />
                学习重点
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-purple-800">
                <div>
                  <h4 className="font-semibold mb-2">集合竞价机制</h4>
                  <ul className="space-y-1">
                    <li>• 开盘前的价格发现过程</li>
                    <li>• 最大成交量原则</li>
                    <li>• 剩余量最小化原则</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">参与策略</h4>
                  <ul className="space-y-1">
                    <li>• 合理设置委托价格</li>
                    <li>• 观察委托量变化</li>
                    <li>• 预判开盘价走势</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <AuctionCalculator />
        </TabsContent>
      </Tabs>

     
    </div>
  );
};