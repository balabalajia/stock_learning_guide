/**
 * T+1制度组件
 * 详细介绍A股市场的T+1交易制度，包括制度优势、限制和资金交收规则
 * 
 * @module TPlusOneSystem
 * @description 帮助用户全面理解T+1制度的运作机制和对交易的影响
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, AlertCircle, DollarSign, Calendar, Shield, TrendingDown } from 'lucide-react';

/**
 * T+1制度优势数据
 */
const advantages = [
  {
    title: '降低市场波动',
    description: '限制频繁交易，减少市场投机行为',
    icon: Shield
  },
  {
    title: '保护中小投资者',
    description: '防止大资金恶意操纵股价',
    icon: CheckCircle
  },
  {
    title: '促进理性投资',
    description: '鼓励投资者进行深度研究和长期投资',
    icon: TrendingDown
  },
  {
    title: '降低系统性风险',
    description: '给市场更多时间消化信息，减少恐慌性交易',
    icon: Shield
  },
  {
    title: '培养价值投资理念',
    description: '有利于价值投资理念的培养和实践',
    icon: CheckCircle
  }
];

/**
 * T+1制度限制数据
 */
const limitations = [
  {
    title: '无法日内回转交易',
    description: '当天买入的股票无法当天卖出',
    severity: 'high' as const
  },
  {
    title: '无法及时止损',
    description: '遇到突发利空消息时，当天无法及时止损',
    severity: 'high' as const
  },
  {
    title: '降低资金使用效率',
    description: '资金周转速度相对较慢',
    severity: 'medium' as const
  },
  {
    title: '错过短期机会',
    description: '无法把握日内短期交易机会',
    severity: 'medium' as const
  }
];

/**
 * 资金状态接口定义
 */
interface FundStatus {
  /** 资金状态名称 */
  status: string;
  /** 状态含义 */
  meaning: string;
  /** 主要用途 */
  usage: string;
  /** 到账时间 */
  availableTime: string;
  /** 状态类型 */
  type: 'available' | 'withdrawable' | 'frozen';
}

/**
 * 资金交收制度数据
 */
const fundStatuses: FundStatus[] = [
  {
    status: '可用资金',
    meaning: '可以买股票的资金',
    usage: '购买股票',
    availableTime: '卖出后T+1可用',
    type: 'available'
  },
  {
    status: '可取资金',
    meaning: '可以转出的资金',
    usage: '银证转账',
    availableTime: '卖出后T+1可取',
    type: 'withdrawable'
  },
  {
    status: '冻结资金',
    meaning: '已委托未成交的资金',
    usage: '暂时不可用',
    availableTime: '撤单后立即释放',
    type: 'frozen'
  }
];

/**
 * 获取资金状态对应的样式
 * @param type - 资金状态类型
 * @returns 样式配置
 */
const getFundStatusStyle = (type: FundStatus['type']) => {
  switch (type) {
    case 'available':
      return {
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        textColor: 'text-green-700',
        badgeVariant: 'default' as const
      };
    case 'withdrawable':
      return {
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200',
        textColor: 'text-blue-700',
        badgeVariant: 'secondary' as const
      };
    case 'frozen':
      return {
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
        textColor: 'text-orange-700',
        badgeVariant: 'outline' as const
      };
    default:
      return {
        bgColor: 'bg-gray-50',
        borderColor: 'border-gray-200',
        textColor: 'text-gray-700',
        badgeVariant: 'secondary' as const
      };
  }
};

/**
 * 获取限制严重程度对应的样式
 * @param severity - 严重程度
 * @returns 样式配置
 */
const getSeverityStyle = (severity: 'high' | 'medium' | 'low') => {
  switch (severity) {
    case 'high':
      return 'text-destructive';
    case 'medium':
      return 'text-warning';
    case 'low':
      return 'text-muted-foreground';
    default:
      return 'text-muted-foreground';
  }
};

/**
 * T+1制度组件
 * 
 * @returns {JSX.Element} T+1制度展示组件
 */
export const TPlusOneSystem: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* T+1制度概述 */}
      <Card className="shadow-card hover:shadow-hover transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            T+1制度概述
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            T+1是指交易登记日的次一个工作日完成交割
          </p>
        </CardHeader>
        <CardContent>
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <h3 className="font-medium text-primary">什么是T+1？</h3>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                T+1中的"T"指交易日（Trade Day），"1"指1个工作日。
                这意味着当天买入的股票，需要等到下一个交易日才能卖出。
                需要注意的是，这里的"1"指的是交易日，不是自然日。
              </p>
              <div className="mt-4 p-3 bg-accent/10 rounded-lg border border-accent/20">
                <p className="text-sm text-accent font-medium">
                  💡 举例：周五买入的股票，需要等到下周一才能卖出（假设周末无交易日）
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* T+1制度优势和限制 - 横向并排布局 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* T+1制度优势 */}
        <Card className="shadow-card hover:shadow-hover transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-700">
              <CheckCircle className="w-5 h-5" />
              T+1制度优势
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              T+1制度为市场带来的积极影响
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {advantages.map((advantage, index) => {
                const IconComponent = advantage.icon;
                return (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 rounded-lg bg-green-50 border border-green-200 hover:bg-green-100 transition-colors duration-200"
                  >
                    <IconComponent className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="font-medium text-green-800 mb-1">{advantage.title}</h3>
                      <p className="text-sm text-green-700">{advantage.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* T+1制度限制 */}
        <Card className="shadow-card hover:shadow-hover transition-all duration-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="w-5 h-5" />
              T+1制度限制
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              T+1制度对交易带来的限制和影响
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {limitations.map((limitation, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 p-3 rounded-lg bg-red-50 border border-red-200"
                >
                  <AlertCircle className={`w-4 h-4 mt-1 flex-shrink-0 ${getSeverityStyle(limitation.severity)}`} />
                  <div>
                    <h3 className={`font-medium mb-1 ${getSeverityStyle(limitation.severity)}`}>
                      {limitation.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{limitation.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 资金交收制度 */}
      <Card className="shadow-card hover:shadow-hover transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" />
            资金交收制度
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            理解资金可用与可取的区别
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {fundStatuses.map((fund, index) => {
              const style = getFundStatusStyle(fund.type);
              return (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${style.bgColor} ${style.borderColor} transition-all duration-200 hover:shadow-sm`}
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className={`font-medium ${style.textColor}`}>{fund.status}</h3>
                        <Badge variant={style.badgeVariant} className="text-xs">
                          {fund.type === 'available' ? '可用' : 
                           fund.type === 'withdrawable' ? '可取' : '冻结'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{fund.meaning}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span><strong>用途：</strong>{fund.usage}</span>
                        <span><strong>时间：</strong>{fund.availableTime}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 重点提示 */}
      <Card className="shadow-card border-warning/20 bg-warning/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-warning">
            <AlertCircle className="w-5 h-5" />
            重点提示
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
              <h3 className="font-medium text-primary mb-2">时间概念</h3>
              <p className="text-sm text-muted-foreground">
                T+1的"1"指交易日，不是自然日。周五买入，周一才能卖出。
              </p>
            </div>
            <div className="p-4 bg-accent/10 rounded-lg border border-accent/20">
              <h3 className="font-medium text-accent mb-2">集合竞价</h3>
              <p className="text-sm text-muted-foreground">
                9:20-9:25不能撤单，深市有收盘集合竞价，沪市没有。
              </p>
            </div>
            <div className="p-4 bg-warning/10 rounded-lg border border-warning/20">
              <h3 className="font-medium text-warning mb-2">资金规则</h3>
              <p className="text-sm text-muted-foreground">
                卖出的钱当天可用于买股票，但要T+1才能提现。
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TPlusOneSystem;