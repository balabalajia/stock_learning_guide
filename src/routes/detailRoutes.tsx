import { RouteObject } from 'react-router-dom';
import { DayDetail } from '@/pages/details/DayDetail';

/**
 * 详细页面路由配置
 * 统一管理所有学习日的详细页面路由
 * 
 * 路由规则：
 * - 使用 /day/:dayNumber 的格式，通过参数动态加载对应天数的内容
 * - 支持动态扩展新的学习日，无需手动添加路由
 * - 保持路由结构的一致性
 * - 使用通用的DayDetail组件，根据dayNumber参数自动加载对应内容
 */
export const detailRoutes: RouteObject[] = [
  {
    path: '/day/:dayNumber',
    element: <DayDetail />,
    // 可以添加更多路由配置，如 loader、errorElement 等
  }
];

/**
 * 动态路由生成器（可选）
 * 如果需要动态生成路由，可以使用此函数
 * 
 * @param dayNumber - 学习日编号
 * @returns 路由路径
 */
export const generateDayRoute = (dayNumber: number): string => {
  return `/day/${dayNumber}`;
};

/**
 * 检查指定天数的详细页面是否存在
 * 由于使用了通用的DayDetail组件，所有天数都支持详细页面
 * 具体内容的存在性由markdown文件和配置决定
 * 
 * @param dayNumber - 学习日编号
 * @returns 是否存在对应的详细页面（现在总是返回true，因为使用通用组件）
 */
export const hasDetailPage = (dayNumber: number): boolean => {
  // 由于使用通用路由，理论上所有天数都支持
  // 具体内容的存在性在DayDetail组件内部处理
  return dayNumber > 0 && dayNumber <= 72; // 支持第1-72天的学习内容
};