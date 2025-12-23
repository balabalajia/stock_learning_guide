/**
 * Day22Handler - K线图入门学习处理器
 * 
 * 负责管理第22天学习内容的特殊组件
 * 包含K线形态识别器、K线分析器和量价关系分析器
 * 
 */

import React from 'react';

// 使用动态导入来实现代码分割和懒加载
const VolumeAnalyzer = React.lazy(() => 
  import('@/components/daily/day22').then(module => ({ 
    default: module.VolumeAnalyzer 
  }))
);

/**
 * 渲染Day22组件的函数
 * 
 * @param tabValue - 标签页值，用于确定渲染哪个组件
 * @returns React元素或null
 */
const renderDay22Component = (tabValue: string): React.ReactElement | null => {
  switch (tabValue) {
    case 'volume-analyzer':
      return (
        <React.Suspense fallback={
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-muted-foreground">加载量价关系分析器...</span>
          </div>
        }>
          <VolumeAnalyzer />
        </React.Suspense>
      );
    
    default:
      return null;
  }
};

/**
 * Day22组件集合
 */
const Day22Components = {
  VolumeAnalyzer
};

/**
 * Day22Handler导出对象
 * 
 * 包含第22天学习内容的所有特殊组件配置
 * 符合Handler接口规范，提供renderComponent方法
 */
export const Day22Handler = {
  components: Day22Components,
  renderComponent: renderDay22Component
};

/**
 * 默认导出Day22Handler
 * 
 * 用于在dayConfigs.ts中注册第22天的特殊组件
 */
export default Day22Handler;