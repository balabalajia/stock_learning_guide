/**
 * 互动工具相关的类型定义
 * 定义互动工具的数据结构和接口
 */

/**
 * 互动工具接口
 * 描述每个互动工具的基本信息
 */
export interface InteractiveTool {
  /** 工具唯一标识 */
  id: string;
  /** 工具名称 */
  name: string;
  /** 工具描述 */
  description: string;
  /** 工具图标名称（Lucide图标） */
  iconName: string;
  /** 所属天数 */
  dayNumber: number;
  /** 在详情页中的tab值 */
  tabValue: string;
  /** 工具分类 */
  category: string;
  /** 工具标签 */
  tags: string[];
  /** 是否为热门工具 */
  isPopular?: boolean;
}

/**
 * 工具分类接口
 * 用于对工具进行分类展示
 */
export interface ToolCategory {
  /** 分类名称 */
  name: string;
  /** 分类描述 */
  description: string;
  /** 分类图标 */
  iconName: string;
  /** 该分类下的工具列表 */
  tools: InteractiveTool[];
}

/**
 * 工具跳转参数接口
 * 用于跳转到详情页并激活指定工具
 */
export interface ToolNavigationParams {
  /** 天数 */
  dayNumber: number;
  /** tab值 */
  tabValue: string;
}