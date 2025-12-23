/**
 * Day30Handler - 支撑位与阻力位学习页面处理器
 * 
 * 功能说明：
 * - 管理第30天学习内容的特殊组件
 * - 提供支撑阻力位识别、强度评估和转换分析工具
 * - 支持组件的动态加载和渲染
 * 
 * 组件列表：
 * - SupportResistanceIdentifier: 支撑阻力位识别器
 * - StrengthEvaluator: 支撑阻力强度评估器
 * - ConversionAnalyzer: 支撑阻力转换分析器
 */

import React from 'react';

// 使用动态导入实现代码分割，提高页面加载性能
const SupportResistanceIdentifier = React.lazy(() => import('@/components/daily/day30/analysis/SupportResistanceIdentifier'));
const StrengthEvaluator = React.lazy(() => import('@/components/daily/day30/analysis/StrengthEvaluator'));
const ConversionAnalyzer = React.lazy(() => import('@/components/daily/day30/analysis/ConversionAnalyzer'));

// 组件映射表，用于根据组件名称获取对应的React组件
const componentMap = {
  // 支撑阻力位识别器
  SupportResistanceIdentifier,
  'support-resistance-identifier': SupportResistanceIdentifier,
  '支撑阻力识别器': SupportResistanceIdentifier,
  '支撑阻力位识别': SupportResistanceIdentifier,
  
  // 强度评估器
  StrengthEvaluator,
  'strength-evaluator': StrengthEvaluator,
  '强度评估器': StrengthEvaluator,
  '支撑阻力强度评估': StrengthEvaluator,
  
  // 转换分析器
  ConversionAnalyzer,
  'conversion-analyzer': ConversionAnalyzer,
  '转换分析器': ConversionAnalyzer,
  '支撑阻力转换分析': ConversionAnalyzer,
};

/**
 * 验证组件名称是否有效
 * @param componentName - 要验证的组件名称
 * @returns 是否为有效的组件名称
 */
function isValidComponent(componentName: string): boolean {
  return componentName in componentMap;
}

/**
 * 标准化组件名称
 * 将各种可能的组件名称格式统一为标准格式
 * @param componentName - 原始组件名称
 * @returns 标准化后的组件名称，如果无效则返回null
 */
function normalizeComponentName(componentName: string): string | null {
  // 移除前后空格并转换为小写
  const normalized = componentName.trim().toLowerCase();
  
  // 查找匹配的组件名称
  for (const [key, component] of Object.entries(componentMap)) {
    if (key.toLowerCase() === normalized) {
      return key;
    }
  }
  
  return null;
}

/**
 * 渲染指定的组件
 * @param componentName - 要渲染的组件名称
 * @param props - 传递给组件的属性
 * @returns 渲染的React元素，如果组件不存在则返回错误信息
 */
function renderComponent(componentName: string, props: any = {}): React.ReactElement {
  // 标准化组件名称
  const normalizedName = normalizeComponentName(componentName);
  
  if (!normalizedName) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
        <h3 className="text-red-800 font-medium mb-2">组件未找到</h3>
        <p className="text-red-600 text-sm">
          无法找到名为 "{componentName}" 的组件。
        </p>
        <p className="text-red-600 text-sm mt-2">
          可用的组件包括：
        </p>
        <ul className="text-red-600 text-sm mt-1 ml-4">
          <li>• SupportResistanceIdentifier (支撑阻力位识别器)</li>
          <li>• StrengthEvaluator (强度评估器)</li>
          <li>• ConversionAnalyzer (转换分析器)</li>
        </ul>
      </div>
    );
  }

  // 获取对应的组件
  const Component = componentMap[normalizedName];
  
  if (!Component) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 rounded-lg">
        <h3 className="text-red-800 font-medium mb-2">组件加载失败</h3>
        <p className="text-red-600 text-sm">
          组件 "{componentName}" 存在但无法正确加载。
        </p>
      </div>
    );
  }

  // 使用React.Suspense包装组件以支持懒加载
  return (
    <React.Suspense 
      fallback={
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">加载组件中...</span>
        </div>
      }
    >
      <Component {...props} />
    </React.Suspense>
  );
}

/**
 * 获取所有可用组件的信息
 * @returns 包含组件信息的数组
 */
function getAvailableComponents() {
  return [
    {
      name: 'SupportResistanceIdentifier',
      displayName: '支撑阻力位识别器',
      description: '智能识别股票的支撑位和阻力位，分析关键价位的形成原因和市场意义',
      category: '识别工具'
    },
    {
      name: 'StrengthEvaluator',
      displayName: '强度评估器',
      description: '基于时间、成交量、价格和基本面四个维度，量化评估支撑阻力位的强度',
      category: '分析工具'
    },
    {
      name: 'ConversionAnalyzer',
      displayName: '转换分析器',
      description: '分析支撑位与阻力位的相互转换，识别有效突破和虚假突破的特征',
      category: '分析工具'
    }
  ];
}

// 导出Day30Handler对象，包含所有必要的方法和元数据
const Day30Handler = {
  // 组件映射表
  components: componentMap,
  
  // 核心方法
  renderComponent,
  
  // 工具方法
  isValidComponent,
  normalizeComponentName,
  getAvailableComponents,
  
  // 元数据
  metadata: {
    day: 30,
    title: '支撑位与阻力位',
    description: '学习支撑位与阻力位的识别、强度评估和转换分析',
    componentCount: Object.keys(componentMap).length,
    categories: ['识别工具', '分析工具'],
    lastUpdated: new Date().toISOString()
  }
};

export default Day30Handler;