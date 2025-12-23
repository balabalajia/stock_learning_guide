/**
 * 转账时间规则组件
 * 可视化展示银证转账的时间规定，帮助用户了解转账时间限制
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Calendar,
  Pause
} from 'lucide-react';

/**
 * 时间段接口定义
 */
interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  bankToSecurities: boolean;
  securitiesToBank: boolean;
  status: 'available' | 'paused' | 'unavailable';
  description: string;
  note?: string;
}

/**
 * 转账时间规则组件
 * 展示详细的转账时间规定，包括实时状态显示
 * 
 * @returns {JSX.Element} 转账时间规则组件
 */
export const TransferTimeRules: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isWorkingDay, setIsWorkingDay] = useState(true);

  /**
   * 交易日时间段配置
   */
  const timeSlots: TimeSlot[] = [
    {
      id: 'pre-market',
      startTime: '09:00',
      endTime: '09:15',
      bankToSecurities: true,
      securitiesToBank: true,
      status: 'available',
      description: '集合竞价前',
      note: '可以进行银证转账'
    },
    {
      id: 'call-auction',
      startTime: '09:15',
      endTime: '09:25',
      bankToSecurities: false,
      securitiesToBank: false,
      status: 'paused',
      description: '集合竞价时间',
      note: '暂停银证转账服务'
    },
    {
      id: 'pre-open',
      startTime: '09:25',
      endTime: '09:30',
      bankToSecurities: true,
      securitiesToBank: true,
      status: 'available',
      description: '开盘前准备',
      note: '恢复银证转账服务'
    },
    {
      id: 'morning-session',
      startTime: '09:30',
      endTime: '11:30',
      bankToSecurities: true,
      securitiesToBank: true,
      status: 'available',
      description: '上午交易时间',
      note: '正常交易时间，可转账'
    },
    {
      id: 'lunch-break',
      startTime: '11:30',
      endTime: '13:00',
      bankToSecurities: true,
      securitiesToBank: true,
      status: 'available',
      description: '午休时间',
      note: '休市期间仍可转账'
    },
    {
      id: 'afternoon-session',
      startTime: '13:00',
      endTime: '15:00',
      bankToSecurities: true,
      securitiesToBank: true,
      status: 'available',
      description: '下午交易时间',
      note: '正常交易时间，可转账'
    },
    {
      id: 'post-market',
      startTime: '15:00',
      endTime: '15:30',
      bankToSecurities: true,
      securitiesToBank: true,
      status: 'available',
      description: '收盘后清算',
      note: '收盘后仍可转账'
    },
    {
      id: 'after-hours',
      startTime: '15:30',
      endTime: '09:00',
      bankToSecurities: false,
      securitiesToBank: false,
      status: 'unavailable',
      description: '非转账时间',
      note: '系统维护，无法转账'
    }
  ];

  /**
   * 更新当前时间
   */
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  /**
   * 检查是否为工作日
   */
  useEffect(() => {
    const day = currentTime.getDay();
    setIsWorkingDay(day >= 1 && day <= 5); // 周一到周五
  }, [currentTime]);

  /**
   * 获取当前时间状态
   */
  const getCurrentTimeStatus = () => {
    if (!isWorkingDay) {
      return {
        canTransfer: false,
        currentSlot: null,
        reason: '非交易日'
      };
    }

    const currentTimeStr = currentTime.toTimeString().slice(0, 5);
    const currentSlot = timeSlots.find(slot => {
      const start = slot.startTime;
      const end = slot.endTime;
      
      if (slot.id === 'after-hours') {
        // 处理跨天的情况
        return currentTimeStr >= start || currentTimeStr < '09:00';
      }
      
      return currentTimeStr >= start && currentTimeStr < end;
    });

    return {
      canTransfer: currentSlot?.bankToSecurities || false,
      currentSlot,
      reason: currentSlot?.note || ''
    };
  };

  /**
   * 获取状态图标
   */
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      case 'unavailable':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  /**
   * 获取状态颜色类名
   */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950';
      case 'paused':
        return 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950';
      case 'unavailable':
        return 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950';
      default:
        return 'border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950';
    }
  };

  const timeStatus = getCurrentTimeStatus();

  return (
    <div className="space-y-6">
      {/* 当前时间状态 */}
      <Card className={`${timeStatus.canTransfer && isWorkingDay ? 
        'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950' : 
        'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950'
      }`}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5" />
              <div>
                <p className="font-medium">
                  当前时间：{currentTime.toLocaleString('zh-CN')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isWorkingDay ? '交易日' : '非交易日'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <Badge 
                variant={timeStatus.canTransfer && isWorkingDay ? 'default' : 'destructive'}
                className="mb-1"
              >
                {timeStatus.canTransfer && isWorkingDay ? '可以转账' : '无法转账'}
              </Badge>
              <p className="text-xs text-muted-foreground">
                {timeStatus.reason}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 交易日时间表 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            交易日转账时间表
          </CardTitle>
          <p className="text-muted-foreground">
            详细的银证转账时间规定（仅限交易日）
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {timeSlots.map((slot) => (
              <Card 
                key={slot.id} 
                className={`${getStatusColor(slot.status)} ${
                  timeStatus.currentSlot?.id === slot.id ? 'ring-2 ring-primary' : ''
                }`}
              >
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(slot.status)}
                      <div>
                        <p className="font-medium">
                          {slot.startTime} - {slot.endTime}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {slot.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right space-y-1">
                      <div className="flex gap-2">
                        <Badge 
                          variant={slot.bankToSecurities ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          银→证 {slot.bankToSecurities ? '✓' : '✗'}
                        </Badge>
                        <Badge 
                          variant={slot.securitiesToBank ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          证→银 {slot.securitiesToBank ? '✓' : '✗'}
                        </Badge>
                      </div>
                      {slot.note && (
                        <p className="text-xs text-muted-foreground">
                          {slot.note}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 重要提醒 */}
      <Card className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
        <CardContent className="pt-6">
          <div className="space-y-3">
            <h4 className="font-medium text-blue-700 dark:text-blue-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              重要提醒
            </h4>
            <ul className="space-y-2 text-sm text-blue-600 dark:text-blue-400">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>银证转账只能在交易日进行，周末和节假日无法操作</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>集合竞价时间（9:15-9:25）暂停转账服务</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>15:30后系统进入维护状态，无法进行转账</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>转账通常1-3分钟内到账，请耐心等待</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span>证转银遵循T+1规则：当日卖出股票资金次日可转出</span>
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* 快速操作指引 */}
      <Card>
        <CardHeader>
          <CardTitle>快速操作指引</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium text-green-700 dark:text-green-400">
                最佳转账时间
              </h4>
              <ul className="text-sm space-y-1">
                <li>• 上午：9:30-11:30</li>
                <li>• 下午：13:00-15:00</li>
                <li>• 收盘后：15:00-15:30</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium text-orange-700 dark:text-orange-400">
                避免转账时间
              </h4>
              <ul className="text-sm space-y-1">
                <li>• 集合竞价：9:15-9:25</li>
                <li>• 非交易日：周末、节假日</li>
                <li>• 系统维护：15:30后</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};