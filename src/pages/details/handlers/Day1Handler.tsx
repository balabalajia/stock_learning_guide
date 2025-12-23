/**
 * Day1特殊组件处理器
 * 负责第1天学习内容的特殊组件导入和渲染逻辑
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Day1特殊组件的动态导入配置
const Day1Components = {
  CommissionCalculator: React.lazy(() => 
    import('@/components/daily/day1').then(m => ({ default: m.CommissionCalculator }))
  )
};

/**
 * 渲染Day1特殊组件的函数
 * 根据组件名称动态渲染对应的组件
 * 
 * @param componentName - 组件名称
 * @returns 渲染的组件或null
 */
const renderDay1Component = (componentName: string): React.ReactElement | null => {
  const { CommissionCalculator } = Day1Components;

  switch (componentName) {
    case 'calculator':
      return (
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle>佣金费率计算器</CardTitle>
          </CardHeader>
          <CardContent>
            <React.Suspense fallback={<div className="text-center text-muted-foreground">佣金计算器加载中...</div>}>
              <CommissionCalculator />
            </React.Suspense>
          </CardContent>
        </Card>
      );

    default:
      return null;
  }
};


// 导出Day1Handler对象
export const Day1Handler = {
  components: Day1Components,
  renderComponent: renderDay1Component
};