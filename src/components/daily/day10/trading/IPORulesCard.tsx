/**
 * 新股申购规则卡片组件
 * 展示新股申购的市值要求、申购额度计算和申购流程
 * 
 * 
 * 
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

/**
 * 新股申购规则卡片组件
 * 
 * 功能特点：
 * 1. 展示不同市场的市值要求
 * 2. 详细说明申购额度计算规则
 * 3. 可视化申购流程时间线
 * 4. 响应式设计，适配移动端和桌面端
 * 5. 使用统一的设计系统和色彩规范
 * 
 * @returns 新股申购规则卡片组件
 */
const IPORulesCard: React.FC = () => {
  /**
   * 市值要求数据配置
   * 包含不同市场的申购门槛要求
   */
  const marketValueRequirements = [
    {
      market: "沪市新股",
      requirement: "≥1万元",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      badgeColor: "bg-blue-500 text-white"
    },
    {
      market: "科创板新股", 
      requirement: "≥1万元",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200", 
      badgeColor: "bg-orange-500 text-white"
    },
    {
      market: "深市新股",
      requirement: "≥1万元", 
      bgColor: "bg-green-50",
      borderColor: "border-green-200",
      badgeColor: "bg-green-500 text-white"
    },
    {
      market: "创业板新股",
      requirement: "≥1万元",
      bgColor: "bg-purple-50", 
      borderColor: "border-purple-200",
      badgeColor: "bg-purple-500 text-white"
    }
  ];

  /**
   * 申购流程步骤配置
   * 定义申购的时间节点和操作内容
   */
  const applicationSteps = [
    {
      day: "T-2",
      title: "确定资格",
      description: "计算持有市值",
      bgColor: "bg-blue-500"
    },
    {
      day: "T", 
      title: "申购日",
      description: "9:30-15:00申购",
      bgColor: "bg-green-500"
    },
    {
      day: "T+1",
      title: "摇号抽签", 
      description: "公布中签结果",
      bgColor: "bg-orange-500"
    },
    {
      day: "T+2",
      title: "缴款日",
      description: "16:00前缴款", 
      bgColor: "bg-red-500"
    }
  ];

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-foreground">
          新股申购规则详解
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-2">
          了解新股申购的市值要求、额度计算和申购流程
        </p>
      </CardHeader>
      
      <CardContent className="space-y-8">
        {/* 市值要求部分 */}
        <div>
          <h4 className="font-semibold text-base text-foreground mb-4">
            市值要求
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {marketValueRequirements.map((item, index) => (
              <div 
                key={index} 
                className={`flex items-center justify-between p-4 rounded-lg border ${item.bgColor} ${item.borderColor} transition-all hover:shadow-md`}
              >
                <span className="text-sm font-medium text-foreground">
                  {item.market}
                </span>
                <Badge className={`${item.badgeColor} font-semibold`}>
                  {item.requirement}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <Separator className="my-6" />

        {/* 申购额度计算部分 */}
        <div>
          <h4 className="font-semibold text-base text-foreground mb-4">
            申购额度计算
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 沪市规则 */}
            <div className="p-5 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200">
              <h5 className="font-semibold text-blue-700 mb-3 flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                沪市（含科创板）
              </h5>
              <ul className="text-sm space-y-2 text-blue-800">
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  每1万元市值可申购1000股
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  不足1万元部分不计入
                </li>
                <li className="flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  申购上限为发行数量的千分之一
                </li>
              </ul>
            </div>

            {/* 深市规则 */}
            <div className="p-5 rounded-lg bg-gradient-to-br from-green-50 to-green-100 border border-green-200">
              <h5 className="font-semibold text-green-700 mb-3 flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                深市（含创业板）
              </h5>
              <ul className="text-sm space-y-2 text-green-800">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  每5000元市值可申购500股
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  不足5000元部分不计入
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">•</span>
                  申购上限为发行数量的千分之一
                </li>
              </ul>
            </div>
          </div>
        </div>

        <Separator className="my-6" />

        {/* 申购流程部分 */}
        <div>
          <h4 className="font-semibold text-base text-foreground mb-4">
            申购流程时间线
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {applicationSteps.map((step, index) => (
              <div key={index} className="text-center">
                <div className="relative">
                  {/* 连接线 */}
                  {index < applicationSteps.length - 1 && (
                    <div className="hidden md:block absolute top-4 left-full w-full h-0.5 bg-muted -translate-y-1/2 z-0"></div>
                  )}
                  
                  {/* 步骤圆圈 */}
                  <div className={`relative z-10 w-8 h-8 ${step.bgColor} text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-3 shadow-md`}>
                    {step.day}
                  </div>
                </div>
                
                {/* 步骤内容 */}
                <div className="p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="text-sm font-semibold text-foreground mb-1">
                    {step.title}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {step.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 重要提示 */}
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <div className="w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-white text-xs font-bold">!</span>
            </div>
            <div>
              <p className="text-sm font-medium text-amber-800 mb-1">
                重要提示
              </p>
              <p className="text-xs text-amber-700">
                市值计算以T-2日前20个交易日的日均持有市值为准。申购资金需在T+2日16:00前到账，否则视为放弃申购。
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default IPORulesCard;