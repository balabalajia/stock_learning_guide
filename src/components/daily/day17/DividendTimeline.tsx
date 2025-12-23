/**
 * 分红时间轴组件
 * 
 * 功能说明：
 * - 展示分红流程的关键时间节点
 * - 可视化分红的完整时间线
 * - 帮助用户理解分红的时间安排
 * - 支持交互式查看每个节点的详细信息
 * 
 *
 * 
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  DollarSign,
  TrendingDown,
  Users,
  FileText
} from 'lucide-react';

/**
 * 时间轴节点接口
 */
interface TimelineNode {
  /** 节点ID */
  id: string;
  /** 节点标题 */
  title: string;
  /** 节点描述 */
  description: string;
  /** 节点日期 */
  date: string;
  /** 节点状态 */
  status: 'completed' | 'current' | 'upcoming';
  /** 节点图标 */
  icon: React.ReactNode;
  /** 详细信息 */
  details: string[];
  /** 重要提示 */
  tips?: string[];
}

/**
 * 分红时间轴组件
 */
export const DividendTimeline: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  /**
   * 时间轴数据
   */
  const timelineData: TimelineNode[] = [
    {
      id: 'announcement',
      title: '分红公告发布',
      description: '公司发布年度分红预案',
      date: '2024年3月15日',
      status: 'completed',
      icon: <FileText className="h-4 w-4" />,
      details: [
        '董事会审议通过分红预案',
        '公告分红方案详情',
        '确定股东大会召开时间',
        '投资者可查看分红具体安排'
      ],
      tips: [
        '分红预案需要股东大会通过才能实施',
        '关注公告中的具体分红比例和时间安排'
      ]
    },
    {
      id: 'approval',
      title: '股东大会通过',
      description: '股东大会审议通过分红方案',
      date: '2024年4月20日',
      status: 'completed',
      icon: <Users className="h-4 w-4" />,
      details: [
        '股东大会投票表决',
        '分红方案正式确定',
        '公布具体实施时间表',
        '确定股权登记日等关键日期'
      ],
      tips: [
        '只有通过股东大会的方案才会实施',
        '关注实施时间表的具体安排'
      ]
    },
    {
      id: 'registration',
      title: '股权登记日',
      description: '确定享有分红权利的股东',
      date: '2024年5月10日',
      status: 'current',
      icon: <Calendar className="h-4 w-4" />,
      details: [
        '在此日收盘前持有股票的投资者享有分红权',
        '在此日收盘后买入的投资者不享有分红权',
        '系统自动记录股东名册',
        '为除权除息做准备'
      ],
      tips: [
        '这是最重要的时间节点',
        '想要获得分红必须在此日收盘前持有股票',
        '此日之后买入股票不享受本次分红'
      ]
    },
    {
      id: 'exdividend',
      title: '除权除息日',
      description: '股票开始除权除息交易',
      date: '2024年5月11日',
      status: 'upcoming',
      icon: <TrendingDown className="h-4 w-4" />,
      details: [
        '股票价格进行除权除息调整',
        '开盘价按除权除息价计算',
        '股票代码前标注"XD"或"XR"',
        '正常交易，价格已调整'
      ],
      tips: [
        '股价下跌是正常的技术性调整',
        '投资者总资产价值理论上不变',
        '不要误认为是股价下跌'
      ]
    },
    {
      id: 'payment',
      title: '分红派息日',
      description: '现金分红到账',
      date: '2024年5月12日',
      status: 'upcoming',
      icon: <DollarSign className="h-4 w-4" />,
      details: [
        '现金分红自动到账',
        '送股和转增股票到账',
        '可在账户中查看分红明细',
        '分红完成'
      ],
      tips: [
        '现金分红会自动到账，无需操作',
        '送股和转增的股票也会自动到账',
        '注意查看账户变化'
      ]
    }
  ];

  /**
   * 处理节点点击事件
   */
  const handleNodeClick = useCallback((nodeId: string) => {
    setSelectedNode(selectedNode === nodeId ? null : nodeId);
  }, [selectedNode]);

  /**
   * 获取状态样式
   */
  const getStatusStyle = useCallback((status: TimelineNode['status']) => {
    switch (status) {
      case 'completed':
        return {
          bg: 'bg-green-100',
          border: 'border-green-300',
          text: 'text-green-800',
          icon: 'text-green-600'
        };
      case 'current':
        return {
          bg: 'bg-blue-100',
          border: 'border-blue-300',
          text: 'text-blue-800',
          icon: 'text-blue-600'
        };
      case 'upcoming':
        return {
          bg: 'bg-gray-100',
          border: 'border-gray-300',
          text: 'text-gray-600',
          icon: 'text-gray-500'
        };
    }
  }, []);

  /**
   * 获取状态标签
   */
  const getStatusBadge = useCallback((status: TimelineNode['status']) => {
    switch (status) {
      case 'completed':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">已完成</Badge>;
      case 'current':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">进行中</Badge>;
      case 'upcoming':
        return <Badge variant="outline">待进行</Badge>;
    }
  }, []);

  return (
    <div className="w-full space-y-6">
      {/* 时间轴标题 */}
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            分红流程时间轴
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            了解分红的完整流程和关键时间节点，把握投资时机
          </p>
        </CardHeader>
      </Card>

      {/* 时间轴内容 */}
      <div className="space-y-4">
        {timelineData.map((node, index) => {
          const style = getStatusStyle(node.status);
          const isSelected = selectedNode === node.id;
          const isLast = index === timelineData.length - 1;

          return (
            <div key={node.id} className="relative">
              {/* 连接线 */}
              {!isLast && (
                <div className="absolute left-6 top-12 w-0.5 h-16 bg-gray-300 z-0" />
              )}

              {/* 时间轴节点 */}
              <Card 
                className={`relative z-10 cursor-pointer transition-all duration-200 ${
                  isSelected ? 'ring-2 ring-blue-500 shadow-lg' : 'hover:shadow-md'
                } ${style.bg} ${style.border} border`}
                onClick={() => handleNodeClick(node.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    {/* 节点图标 */}
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full ${style.bg} border-2 ${style.border} flex items-center justify-center ${style.icon}`}>
                      {node.status === 'completed' ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : node.status === 'current' ? (
                        <AlertCircle className="h-5 w-5" />
                      ) : (
                        node.icon
                      )}
                    </div>

                    {/* 节点内容 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className={`font-semibold ${style.text}`}>
                          {node.title}
                        </h3>
                        {getStatusBadge(node.status)}
                      </div>
                      
                      <p className={`text-sm ${style.text} opacity-80 mb-2`}>
                        {node.description}
                      </p>
                      
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        <span>{node.date}</span>
                      </div>

                      {/* 展开的详细信息 */}
                      {isSelected && (
                        <div className="mt-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
                          <div>
                            <h4 className="font-medium text-sm mb-2">详细说明：</h4>
                            <ul className="space-y-1">
                              {node.details.map((detail, idx) => (
                                <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                                  <span className="w-1 h-1 bg-current rounded-full mt-2 flex-shrink-0" />
                                  <span>{detail}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {node.tips && (
                            <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
                              <h4 className="font-medium text-sm text-amber-800 mb-2">💡 重要提示：</h4>
                              <ul className="space-y-1">
                                {node.tips.map((tip, idx) => (
                                  <li key={idx} className="text-sm text-amber-700 flex items-start gap-2">
                                    <span className="w-1 h-1 bg-current rounded-full mt-2 flex-shrink-0" />
                                    <span>{tip}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      {/* 操作提示 */}
      <Card className="shadow-elegant">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <span>点击时间轴节点可查看详细信息</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};