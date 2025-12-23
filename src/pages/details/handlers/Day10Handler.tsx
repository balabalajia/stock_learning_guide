/**
 * Day10 处理器
 * 负责动态加载和渲染第10天学习内容的特殊组件
 * 
 * @module Day10Handler
 * @description 管理第10天学习内容的特殊组件，包括板块详情、新股申购规则和开通条件对比组件
 */

import React, { Suspense, lazy } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle } from 'lucide-react';

/**
 * 动态导入特殊组件
 * 使用懒加载优化性能，只在需要时加载组件
 */
const BoardCard = lazy(() => 
  import('@/components/daily/day10/trading').then(module => ({
    default: module.BoardCard
  }))
);

const IPORulesCard = lazy(() => 
  import('@/components/daily/day10/trading').then(module => ({
    default: module.IPORulesCard
  }))
);

const AccessRequirementsCard = lazy(() => 
  import('@/components/daily/day10/trading').then(module => ({
    default: module.AccessRequirementsCard
  }))
);

/**
 * 组件加载状态骨架屏
 * 
 * @returns {JSX.Element} 加载状态的骨架屏组件
 */
const ComponentSkeleton: React.FC = () => (
  <Card className="w-full">
    <CardContent className="p-6">
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
        <Skeleton className="h-[200px] w-full" />
        <div className="flex space-x-2">
          <Skeleton className="h-10 w-[100px]" />
          <Skeleton className="h-10 w-[100px]" />
        </div>
      </div>
    </CardContent>
  </Card>
);

/**
 * 组件错误状态显示
 * 
 * @param {Object} props - 组件属性
 * @param {Error} [props.error] - 错误对象
 * @param {string} props.componentName - 组件名称
 * @returns {JSX.Element} 错误状态的组件
 */
const ComponentError: React.FC<{ error?: Error; componentName: string }> = ({ 
  error, 
  componentName 
}) => (
  <Card className="w-full border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950">
    <CardContent className="p-6">
      <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
        <AlertTriangle className="h-5 w-5" />
        <h3 className="font-semibold">组件加载失败</h3>
      </div>
      <p className="mt-2 text-sm text-red-600 dark:text-red-400">
        无法加载 {componentName} 组件
        {error && (
          <span className="block mt-1 text-xs opacity-75">
            错误信息: {error.message}
          </span>
        )}
      </p>
      <button 
        onClick={() => window.location.reload()} 
        className="mt-3 text-sm text-red-600 dark:text-red-400 underline hover:no-underline"
      >
        刷新页面重试
      </button>
    </CardContent>
  </Card>
);

/**
 * Day10Handler 类
 * 提供静态方法来渲染第10天学习内容的特殊组件
 */
export class Day10Handler {
  /**
   * 根据组件名称渲染对应的特殊组件
   * 
   * @param {string} componentName - 组件名称
   * @returns {JSX.Element | null} 渲染的组件或null
   */
  static renderComponent(componentName: string): JSX.Element | null {
    try {
      switch (componentName) {
        case 'board-details-main':
          return (
            <ErrorBoundary componentName="板块详情">
              <Suspense fallback={<ComponentSkeleton />}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* 主板市场 */}
                  <BoardCard
                    title="主板市场"
                    code="600-603(沪) / 000-001(深)"
                    exchange="上海/深圳证券交易所"
                    positioning="大型成熟企业"
                    threshold="净利润连续3年≥3000万元"
                    features={['监管严格', '流动性好', '投资者门槛低', '信息披露完善']}
                    companies={['中国平安', '贵州茅台', '招商银行', '万科A']}
                    tradingRules={{
                      priceLimit: '±10%',
                      minUnit: '100股',
                      tradingUnit: '手',
                      requirement: '无特殊要求'
                    }}
                    variant="main"
                  />
                  
                  {/* 创业板 */}
                  <BoardCard
                    title="创业板"
                    code="300xxx"
                    exchange="深圳证券交易所"
                    positioning="创新型企业"
                    threshold="净利润≥5000万元或营收≥5亿元"
                    features={['注册制', '高成长性', '高风险', '投资门槛较高']}
                    companies={['宁德时代', '迈瑞医疗', '爱尔眼科', '东方财富']}
                    tradingRules={{
                      priceLimit: '前5日无涨跌幅限制，之后±20%',
                      minUnit: '100股',
                      tradingUnit: '手',
                      requirement: '2年交易经验+10万资产'
                    }}
                    variant="chinext"
                  />
                  
                  {/* 科创板 */}
                  <BoardCard
                    title="科创板"
                    code="688xxx"
                    exchange="上海证券交易所"
                    positioning="科技创新企业"
                    threshold="市值≥10亿元+净利润≥1.5亿元"
                    features={['注册制', '科技导向', '高门槛', '机构投资者为主']}
                    companies={['中芯国际', '金山办公', '澜起科技', '传音控股']}
                    tradingRules={{
                      priceLimit: '前5日无涨跌幅限制，之后±20%',
                      minUnit: '100股',
                      tradingUnit: '手',
                      requirement: '2年交易经验+50万资产'
                    }}
                    variant="star"
                  />
                  
                  {/* 中小板（已并入主板） */}
                  <BoardCard
                    title="中小板"
                    code="002xxx (已并入主板)"
                    exchange="深圳证券交易所"
                    positioning="中小企业"
                    threshold="已并入深市主板"
                    features={['历史板块', '已并入主板', '交易规则同主板', '存量股票继续交易']}
                    companies={['海康威视', '美的集团', '格力电器', '五粮液']}
                    tradingRules={{
                      priceLimit: '±10%',
                      minUnit: '100股',
                      tradingUnit: '手',
                      requirement: '无特殊要求'
                    }}
                    variant="main"
                  />
                </div>
              </Suspense>
            </ErrorBoundary>
          );



        case 'ipo-rules':
          return (
            <ErrorBoundary componentName="新股申购规则">
              <Suspense fallback={<ComponentSkeleton />}>
                <IPORulesCard />
              </Suspense>
            </ErrorBoundary>
          );

        case 'access-requirements':
          return (
            <ErrorBoundary componentName="开通条件对比">
              <Suspense fallback={<ComponentSkeleton />}>
                <AccessRequirementsCard />
              </Suspense>
            </ErrorBoundary>
          );

        default:
          console.warn(`Day10Handler: 未知的组件名称 "${componentName}"`);
          return <ComponentError componentName={componentName} />;
      }
    } catch (error) {
      console.error(`Day10Handler: 渲染组件 "${componentName}" 时发生错误:`, error);
      return <ComponentError error={error as Error} componentName={componentName} />;
    }
  }

  /**
   * 获取所有可用的组件名称列表
   * 
   * @returns {string[]} 可用组件名称数组
   */
  static getAvailableComponents(): string[] {
    return [
      'board-details-main',
      'board-details-chinext', 
      'board-details-star',
      'ipo-rules',
      'access-requirements'
    ];
  }

  /**
   * 检查指定组件是否存在
   * 
   * @param {string} componentName - 组件名称
   * @returns {boolean} 组件是否存在
   */
  static hasComponent(componentName: string): boolean {
    return this.getAvailableComponents().includes(componentName);
  }

  /**
   * 获取组件信息
   * 
   * @param {string} componentName - 组件名称
   * @returns {Object | null} 组件信息对象或null
   */
  static getComponentInfo(componentName: string): {
    name: string;
    description: string;
    category: string;
  } | null {
    const componentInfoMap: Record<string, { name: string; description: string; category: string }> = {
      'board-details-main': { name: '主板详情', description: '主板市场详细信息', category: '板块详情' },
      'board-details-chinext': { name: '创业板详情', description: '创业板市场详细信息', category: '板块详情' },
      'board-details-star': { name: '科创板详情', description: '科创板市场详细信息', category: '板块详情' },
      'ipo-rules': { name: '新股申购规则', description: '新股申购流程和规则说明', category: '交易规则' },
      'access-requirements': { name: '开通条件对比', description: '不同板块开通条件对比', category: '准入条件' }
    };

    return componentInfoMap[componentName] || null;
  }
}

/**
 * 错误边界组件状态接口
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
  componentName: string;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  /**
   * 捕获错误并更新状态
   */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error
    };
  }

  /**
   * 记录错误信息
   */
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Day10Handler ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ComponentError 
          error={this.state.error} 
          componentName={this.props.componentName} 
        />
      );
    }

    return this.props.children;
  }
}

export default Day10Handler;