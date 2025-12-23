/**
 * 交易时间组件
 * 展示A股市场的详细交易时间安排，包括集合竞价和连续竞价时间
 * 
 * @module TradingHours
 * @description 提供完整的A股交易时间信息，帮助用户了解市场开放时间和交易规则
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Calendar, AlertCircle, TrendingUp, TrendingDown } from 'lucide-react';

/**
 * 交易时间段接口定义
 */
interface TradingPeriod {
  /** 时间段名称 */
  name: string;
  /** 开始时间 */
  startTime: string;
  /** 结束时间 */
  endTime: string;
  /** 时间段描述 */
  description: string;
  /** 时间段类型 */
  type: 'auction' | 'continuous' | 'break';
  /** 是否可以撤单 */
  canCancel?: boolean;
  /** 特殊说明 */
  note?: string;
}

/**
 * 交易时间数据配置
 */
const tradingSchedule: TradingPeriod[] = [
  {
    name: '早盘集合竞价',
    startTime: '09:15',
    endTime: '09:25',
    description: '开盘价格形成阶段',
    type: 'auction',
    canCancel: false,
    note: '9:20-9:25不能撤单'
  },
  {
    name: '早盘连续竞价',
    startTime: '09:30',
    endTime: '11:30',
    description: '上午正常交易时间',
    type: 'continuous',
    canCancel: true
  },
  {
    name: '午间休市',
    startTime: '11:30',
    endTime: '13:00',
    description: '中午休息时间',
    type: 'break'
  },
  {
    name: '午盘连续竞价',
    startTime: '13:00',
    endTime: '15:00',
    description: '下午正常交易时间',
    type: 'continuous',
    canCancel: true
  }
];

/**
 * 深市收盘集合竞价数据
 */
const shenzhenClosingAuction: TradingPeriod = {
  name: '收盘集合竞价',
  startTime: '14:57',
  endTime: '15:00',
  description: '深市收盘价格形成',
  type: 'auction',
  canCancel: false,
  note: '仅深市有此阶段'
};

/**
 * 获取时间段类型对应的样式
 * @param type - 时间段类型
 * @returns 样式类名和图标
 */
const getPeriodStyle = (type: TradingPeriod['type']) => {
  switch (type) {
    case 'auction':
      return {
        badgeVariant: 'default' as const,
        bgColor: 'bg-primary/10',
        borderColor: 'border-primary/20',
        icon: TrendingUp
      };
    case 'continuous':
      return {
        badgeVariant: 'secondary' as const,
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
        icon: TrendingUp
      };
    case 'break':
      return {
        badgeVariant: 'outline' as const,
        bgColor: 'bg-gray-50',
        borderColor: 'border-gray-200',
        icon: Clock
      };
    default:
      return {
        badgeVariant: 'secondary' as const,
        bgColor: 'bg-gray-50',
        borderColor: 'border-gray-200',
        icon: Clock
      };
  }
};

/**
 * 交易时间组件
 * 
 * @returns {JSX.Element} 交易时间展示组件
 */
export const TradingHours: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* 主要交易时间表 */}
      <Card className="shadow-card hover:shadow-hover transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            A股交易时间表
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            了解每个交易时段的具体安排和规则
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tradingSchedule.map((period, index) => {
              const style = getPeriodStyle(period.type);
              const IconComponent = style.icon;
              
              return (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${style.bgColor} ${style.borderColor} transition-all duration-200 hover:shadow-sm`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <IconComponent className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-foreground">{period.name}</h3>
                          <Badge variant={style.badgeVariant} className="text-xs">
                            {period.type === 'auction' ? '集合竞价' : 
                             period.type === 'continuous' ? '连续竞价' : '休市'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{period.description}</p>
                        {period.note && (
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-warning" />
                            <p className="text-xs text-warning">{period.note}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-lg font-semibold text-primary">
                        {period.startTime} - {period.endTime}
                      </div>
                      {period.canCancel !== undefined && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {period.canCancel ? '可撤单' : '不可撤单'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 深市特殊规则 */}
      <Card className="shadow-card hover:shadow-hover transition-all duration-300">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-accent" />
            深市特殊规则
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            深圳证券交易所独有的收盘集合竞价
          </p>
        </CardHeader>
        <CardContent>
          <div className="p-4 rounded-lg border bg-accent/10 border-accent/20">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <TrendingDown className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-foreground">{shenzhenClosingAuction.name}</h3>
                    <Badge variant="default" className="text-xs bg-accent text-accent-foreground">
                      深市专有
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{shenzhenClosingAuction.description}</p>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-accent" />
                    <p className="text-xs text-accent">{shenzhenClosingAuction.note}</p>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono text-lg font-semibold text-accent">
                  {shenzhenClosingAuction.startTime} - {shenzhenClosingAuction.endTime}
                </div>
                <p className="text-xs text-muted-foreground mt-1">不可撤单</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 重要提醒 */}
      <Card className="shadow-card border-warning/20 bg-warning/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-warning">
            <AlertCircle className="w-5 h-5" />
            重要提醒
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-warning mt-2 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                <strong>集合竞价时间：</strong>9:20-9:25期间不能撤单，请谨慎下单
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-warning mt-2 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                <strong>沪深差异：</strong>上海证券交易所没有收盘集合竞价，深圳证券交易所有
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 rounded-full bg-warning mt-2 flex-shrink-0" />
              <p className="text-sm text-muted-foreground">
                <strong>节假日：</strong>法定节假日和周末不开市，具体安排以交易所公告为准
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TradingHours;