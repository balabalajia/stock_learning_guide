/**
 * 委托方式对比组件
 * 展示限价委托、市价委托等不同委托方式的特点对比
 * 
 *
 * 
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Clock, Zap, Shield, AlertTriangle } from 'lucide-react';

/**
 * 委托方式类型定义
 */
interface OrderType {
  id: string;
  name: string;
  description: string;
  advantages: string[];
  disadvantages: string[];
  scenarios: string[];
  riskLevel: 'low' | 'medium' | 'high';
  speed: 'slow' | 'medium' | 'fast';
  priceControl: 'high' | 'medium' | 'low';
}

/**
 * 委托方式数据配置
 */
const orderTypes: OrderType[] = [
  {
    id: 'limit',
    name: '限价委托',
    description: '指定具体价格进行买卖，只能以指定价格或更优价格成交',
    advantages: [
      '价格可控，不会出现意外价格',
      '适合理性投资，避免冲动交易',
      '可以设置理想的买卖价位',
      '风险相对较低'
    ],
    disadvantages: [
      '可能无法成交',
      '错过快速变化的市场机会',
      '需要持续关注市场价格'
    ],
    scenarios: [
      '日常买卖操作（推荐）',
      '价格敏感的交易',
      '不急于成交的情况',
      '设置止损止盈'
    ],
    riskLevel: 'low',
    speed: 'medium',
    priceControl: 'high'
  },
  {
    id: 'market',
    name: '市价委托',
    description: '不指定具体价格，以当时市场最优价格成交',
    advantages: [
      '成交速度快，几乎立即成交',
      '不会错过交易机会',
      '操作简单，无需判断价格',
      '适合紧急情况'
    ],
    disadvantages: [
      '成交价格不可控',
      '可能出现不理想的价格',
      '在价格波动大时风险较高',
      '可能被"割韭菜"'
    ],
    scenarios: [
      '紧急买卖需求',
      '追涨杀跌操作',
      '止损时快速出场',
      '抢购热门股票'
    ],
    riskLevel: 'high',
    speed: 'fast',
    priceControl: 'low'
  },
  {
    id: 'fiveLevel',
    name: '五档即成剩撤',
    description: '在对手方五个价位内尽量成交，未成交部分自动撤销',
    advantages: [
      '兼顾成交速度和价格控制',
      '避免过度偏离市价',
      '减少挂单风险',
      '适合中等规模交易'
    ],
    disadvantages: [
      '可能部分成交',
      '需要重新委托剩余部分',
      '在极端行情下仍有风险'
    ],
    scenarios: [
      '中等金额的买卖',
      '希望快速成交但控制价格',
      '市场波动较大时',
      '专业投资者常用'
    ],
    riskLevel: 'medium',
    speed: 'fast',
    priceControl: 'medium'
  },
  {
    id: 'fiveLevelLimit',
    name: '五档即成剩转限价',
    description: '在对手方五个价位内尽量成交，未成交部分转为限价委托',
    advantages: [
      '提高成交概率',
      '保留未成交部分继续挂单',
      '灵活性较高',
      '适合大额交易'
    ],
    disadvantages: [
      '可能长时间部分成交',
      '需要监控委托状态',
      '复杂度较高'
    ],
    scenarios: [
      '大额交易分批成交',
      '希望提高成交率',
      '不急于全部成交',
      '机构投资者常用'
    ],
    riskLevel: 'medium',
    speed: 'medium',
    priceControl: 'medium'
  }
];

/**
 * 获取风险等级对应的颜色和图标
 */
const getRiskInfo = (level: string) => {
  switch (level) {
    case 'low':
      return { color: 'bg-green-100 text-green-800', icon: Shield, text: '低风险' };
    case 'medium':
      return { color: 'bg-yellow-100 text-yellow-800', icon: Clock, text: '中风险' };
    case 'high':
      return { color: 'bg-red-100 text-red-800', icon: AlertTriangle, text: '高风险' };
    default:
      return { color: 'bg-gray-100 text-gray-800', icon: Clock, text: '未知' };
  }
};

/**
 * 获取速度等级对应的信息
 */
const getSpeedInfo = (speed: string) => {
  switch (speed) {
    case 'fast':
      return { color: 'bg-blue-100 text-blue-800', text: '快速' };
    case 'medium':
      return { color: 'bg-purple-100 text-purple-800', text: '中等' };
    case 'slow':
      return { color: 'bg-gray-100 text-gray-800', text: '较慢' };
    default:
      return { color: 'bg-gray-100 text-gray-800', text: '未知' };
  }
};

/**
 * 获取价格控制等级对应的信息
 */
const getPriceControlInfo = (control: string) => {
  switch (control) {
    case 'high':
      return { color: 'bg-green-100 text-green-800', text: '强控制' };
    case 'medium':
      return { color: 'bg-yellow-100 text-yellow-800', text: '中控制' };
    case 'low':
      return { color: 'bg-red-100 text-red-800', text: '弱控制' };
    default:
      return { color: 'bg-gray-100 text-gray-800', text: '未知' };
  }
};

/**
 * 委托方式对比组件
 * 提供交互式的委托方式对比功能
 * 
 * @returns {JSX.Element} 委托方式对比组件
 */
export const OrderTypeComparison: React.FC = () => {
  const [selectedType, setSelectedType] = useState<string>('limit');
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [compareTypes, setCompareTypes] = useState<string[]>(['limit', 'market']);

  /**
   * 切换对比模式
   */
  const toggleCompareMode = () => {
    setCompareMode(!compareMode);
  };

  /**
   * 添加或移除对比项
   */
  const toggleCompareType = (typeId: string) => {
    if (compareTypes.includes(typeId)) {
      setCompareTypes(compareTypes.filter(id => id !== typeId));
    } else if (compareTypes.length < 3) {
      setCompareTypes([...compareTypes, typeId]);
    }
  };

  /**
   * 渲染单个委托方式详情
   */
  const renderOrderTypeDetail = (orderType: OrderType) => {
    const riskInfo = getRiskInfo(orderType.riskLevel);
    const speedInfo = getSpeedInfo(orderType.speed);
    const priceControlInfo = getPriceControlInfo(orderType.priceControl);
    const RiskIcon = riskInfo.icon;

    return (
      <Card key={orderType.id} className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{orderType.name}</CardTitle>
            <div className="flex gap-2">
              <Badge className={riskInfo.color}>
                <RiskIcon className="w-3 h-3 mr-1" />
                {riskInfo.text}
              </Badge>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">{orderType.description}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 特征标签 */}
          <div className="flex gap-2 flex-wrap">
            <Badge className={speedInfo.color}>
              <Zap className="w-3 h-3 mr-1" />
              成交速度: {speedInfo.text}
            </Badge>
            <Badge className={priceControlInfo.color}>
              <Shield className="w-3 h-3 mr-1" />
              价格控制: {priceControlInfo.text}
            </Badge>
          </div>

          {/* 优势 */}
          <div>
            <h4 className="font-semibold text-green-700 mb-2 flex items-center">
              <CheckCircle className="w-4 h-4 mr-1" />
              优势
            </h4>
            <ul className="space-y-1">
              {orderType.advantages.map((advantage, index) => (
                <li key={index} className="text-sm flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  {advantage}
                </li>
              ))}
            </ul>
          </div>

          {/* 劣势 */}
          <div>
            <h4 className="font-semibold text-red-700 mb-2 flex items-center">
              <XCircle className="w-4 h-4 mr-1" />
              劣势
            </h4>
            <ul className="space-y-1">
              {orderType.disadvantages.map((disadvantage, index) => (
                <li key={index} className="text-sm flex items-start">
                  <span className="text-red-500 mr-2">•</span>
                  {disadvantage}
                </li>
              ))}
            </ul>
          </div>

          {/* 适用场景 */}
          <div>
            <h4 className="font-semibold text-blue-700 mb-2">适用场景</h4>
            <ul className="space-y-1">
              {orderType.scenarios.map((scenario, index) => (
                <li key={index} className="text-sm flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  {scenario}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    );
  };

  /**
   * 渲染对比表格
   */
  const renderComparisonTable = () => {
    const selectedOrderTypes = orderTypes.filter(type => compareTypes.includes(type.id));

    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-200 p-3 text-left font-semibold">特征</th>
              {selectedOrderTypes.map(type => (
                <th key={type.id} className="border border-gray-200 p-3 text-center font-semibold">
                  {type.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-200 p-3 font-medium">风险等级</td>
              {selectedOrderTypes.map(type => {
                const riskInfo = getRiskInfo(type.riskLevel);
                return (
                  <td key={type.id} className="border border-gray-200 p-3 text-center">
                    <Badge className={riskInfo.color}>{riskInfo.text}</Badge>
                  </td>
                );
              })}
            </tr>
            <tr className="bg-gray-50">
              <td className="border border-gray-200 p-3 font-medium">成交速度</td>
              {selectedOrderTypes.map(type => {
                const speedInfo = getSpeedInfo(type.speed);
                return (
                  <td key={type.id} className="border border-gray-200 p-3 text-center">
                    <Badge className={speedInfo.color}>{speedInfo.text}</Badge>
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="border border-gray-200 p-3 font-medium">价格控制</td>
              {selectedOrderTypes.map(type => {
                const priceControlInfo = getPriceControlInfo(type.priceControl);
                return (
                  <td key={type.id} className="border border-gray-200 p-3 text-center">
                    <Badge className={priceControlInfo.color}>{priceControlInfo.text}</Badge>
                  </td>
                );
              })}
            </tr>
            <tr className="bg-gray-50">
              <td className="border border-gray-200 p-3 font-medium">主要优势</td>
              {selectedOrderTypes.map(type => (
                <td key={type.id} className="border border-gray-200 p-3">
                  <ul className="text-sm space-y-1">
                    {type.advantages.slice(0, 2).map((advantage, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-green-500 mr-1">•</span>
                        {advantage}
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
            <tr>
              <td className="border border-gray-200 p-3 font-medium">主要劣势</td>
              {selectedOrderTypes.map(type => (
                <td key={type.id} className="border border-gray-200 p-3">
                  <ul className="text-sm space-y-1">
                    {type.disadvantages.slice(0, 2).map((disadvantage, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-red-500 mr-1">•</span>
                        {disadvantage}
                      </li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* 控制面板 */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">委托方式对比</h3>
          <p className="text-sm text-muted-foreground">
            了解不同委托方式的特点，选择最适合的交易方式
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={compareMode ? "default" : "outline"}
            onClick={toggleCompareMode}
            size="sm"
          >
            {compareMode ? "退出对比" : "对比模式"}
          </Button>
        </div>
      </div>

      {compareMode ? (
        <div className="space-y-4">
          {/* 选择对比项 */}
          <div>
            <h4 className="font-medium mb-2">选择要对比的委托方式（最多3个）：</h4>
            <div className="flex flex-wrap gap-2">
              {orderTypes.map(type => (
                <Button
                  key={type.id}
                  variant={compareTypes.includes(type.id) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleCompareType(type.id)}
                  disabled={!compareTypes.includes(type.id) && compareTypes.length >= 3}
                >
                  {type.name}
                  {compareTypes.includes(type.id) && (
                    <CheckCircle className="w-3 h-3 ml-1" />
                  )}
                </Button>
              ))}
            </div>
          </div>

          {/* 对比表格 */}
          {compareTypes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>委托方式对比表</CardTitle>
              </CardHeader>
              <CardContent>
                {renderComparisonTable()}
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* 委托方式选择 */}
          <div className="flex flex-wrap gap-2">
            {orderTypes.map(type => (
              <Button
                key={type.id}
                variant={selectedType === type.id ? "default" : "outline"}
                onClick={() => setSelectedType(type.id)}
                size="sm"
              >
                {type.name}
              </Button>
            ))}
          </div>

          {/* 详细信息 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {orderTypes
              .filter(type => selectedType === 'all' || type.id === selectedType)
              .map(renderOrderTypeDetail)}
          </div>
        </div>
      )}

      {/* 使用提示 */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-blue-900 mb-1">使用建议</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• <strong>新手投资者</strong>：建议主要使用限价委托，价格可控风险较低</li>
                <li>• <strong>紧急情况</strong>：可以使用市价委托，但要注意价格风险</li>
                <li>• <strong>大额交易</strong>：建议使用五档即成剩转限价，分批成交</li>
                <li>• <strong>专业投资者</strong>：可根据市场情况灵活选择不同委托方式</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};