/**
 * 互动工具数据收集器
 * 从dayConfigs中收集所有互动工具信息，提供统一的工具数据访问接口
 */

import { dayConfigs } from '@/config/dayConfigs';
import type { InteractiveTool, ToolCategory } from '@/types/tools';

/**
 * 从dayConfigs中收集所有互动工具
 * 
 * @returns {InteractiveTool[]} 所有互动工具的列表
 */
export function collectAllTools(): InteractiveTool[] {
  const tools: InteractiveTool[] = [];

  // 遍历所有天数配置
  Object.values(dayConfigs).forEach(dayConfig => {
    if (dayConfig.hasSpecialComponents && dayConfig.tabs) {
      // 为每个tab创建工具对象
      dayConfig.tabs.forEach(tab => {
        const tool: InteractiveTool = {
          id: `day${dayConfig.dayNumber}-${tab.value}`,
          name: tab.cardTitle,
          description: tab.cardDescription,
          iconName: tab.iconName,
          dayNumber: dayConfig.dayNumber,
          tabValue: tab.value,
          category: getCategoryByDay(dayConfig.dayNumber),
          tags: getTagsByDay(dayConfig.dayNumber, tab.value),
          isPopular: isPopularTool(dayConfig.dayNumber, tab.value)
        };
        tools.push(tool);
      });
    }
  });

  return tools;
}

/**
 * 根据天数获取工具分类
 * 
 * @param dayNumber - 天数
 * @returns {string} 工具分类
 */
function getCategoryByDay(dayNumber: number): string {
  const categoryMap: Record<number, string> = {
    1: '券商选择',
    2: '开户流程',
    3: '费用计算',
    8: '交易规则',
    20: '图表分析'
  };
  
  return categoryMap[dayNumber] || '其他工具';
}

/**
 * 根据天数和tab值获取工具标签
 * 
 * @param dayNumber - 天数
 * @param tabValue - tab值
 * @returns {string[]} 工具标签列表
 */
function getTagsByDay(dayNumber: number, tabValue: string): string[] {
  const tagMap: Record<string, string[]> = {
    // 第1天
    'day1-calculator': ['计算器', '费率', '佣金'],
    'day1-brokers': ['推荐', '券商', '选择'],
    
    // 第2天
    'day2-account-steps': ['开户', '流程', '指导'],
    'day2-security': ['安全', '防护', '风险'],
    
    // 第3天
    'day3-calculator': ['计算器', '费用', '交易'],
    'day3-comparison': ['对比', '分析', '费用'],
    
    // 第8天
    'day8-overview': ['市场', '概览', '规则'],
    'day8-calculator': ['计算器', '涨跌停', '价格'],
    'day8-strategies': ['策略', '交易', '技巧'],
    
    // 第20天
    'day20-timing-chart-simulator': ['分时图', '模拟器', '图表'],
    'day20-volume-analyzer': ['量价关系', '分析', '成交量'],
    'day20-signal-identifier': ['信号识别', '买卖点', '训练']
  };
  
  const key = `day${dayNumber}-${tabValue}`;
  return tagMap[key] || ['工具'];
}

/**
 * 判断是否为热门工具
 * 
 * @param dayNumber - 天数
 * @param tabValue - tab值
 * @returns {boolean} 是否为热门工具
 */
function isPopularTool(dayNumber: number, tabValue: string): boolean {
  // 计算器类工具和分析工具通常比较热门
  const popularTools = [

  ];
  
  const key = `day${dayNumber}-${tabValue}`;
  return popularTools.includes(key);
}

/**
 * 按分类组织工具
 * 
 * @returns {ToolCategory[]} 按分类组织的工具列表
 */
export function getToolsByCategory(): ToolCategory[] {
  const tools = collectAllTools();
  const categoryMap = new Map<string, InteractiveTool[]>();

  // 按分类分组
  tools.forEach(tool => {
    if (!categoryMap.has(tool.category)) {
      categoryMap.set(tool.category, []);
    }
    categoryMap.get(tool.category)!.push(tool);
  });

  // 转换为ToolCategory格式
  const categories: ToolCategory[] = [];
  categoryMap.forEach((tools, categoryName) => {
    categories.push({
      name: categoryName,
      description: getCategoryDescription(categoryName),
      iconName: getCategoryIcon(categoryName),
      tools: tools.sort((a, b) => a.dayNumber - b.dayNumber) // 按天数排序
    });
  });

  return categories.sort((a, b) => {
    // 按分类优先级排序
    const priority = ['券商选择', '开户流程', '费用计算', '交易规则', '图表分析', '其他工具'];
    return priority.indexOf(a.name) - priority.indexOf(b.name);
  });
}

/**
 * 获取分类描述
 * 
 * @param categoryName - 分类名称
 * @returns {string} 分类描述
 */
function getCategoryDescription(categoryName: string): string {
  const descriptions: Record<string, string> = {
    '券商选择': '帮助选择合适券商的工具',
    '开户流程': '开户相关的指导和安全工具',
    '费用计算': '交易费用计算和对比工具',
    '交易规则': '交易规则和策略相关工具',
    '图表分析': '股票图表分析和技术指标工具',
    '其他工具': '其他实用工具'
  };
  
  return descriptions[categoryName] || '实用工具集合';
}

/**
 * 获取分类图标
 * 
 * @param categoryName - 分类名称
 * @returns {string} 图标名称
 */
function getCategoryIcon(categoryName: string): string {
  const icons: Record<string, string> = {
    '券商选择': 'TrendingUp',
    '开户流程': 'UserPlus',
    '费用计算': 'Calculator',
    '交易规则': 'BarChart3',
    '图表分析': 'LineChart',
    '其他工具': 'Wrench'
  };
  
  return icons[categoryName] || 'Wrench';
}

/**
 * 获取热门工具
 * 
 * @param limit - 限制数量，默认为6
 * @returns {InteractiveTool[]} 热门工具列表
 */
export function getPopularTools(limit: number = 6): InteractiveTool[] {
  const tools = collectAllTools();
  return tools
    .filter(tool => tool.isPopular)
    .slice(0, limit);
}

/**
 * 根据关键词搜索工具
 * 
 * @param keyword - 搜索关键词
 * @returns {InteractiveTool[]} 匹配的工具列表
 */
export function searchTools(keyword: string): InteractiveTool[] {
  if (!keyword.trim()) {
    return collectAllTools();
  }

  const tools = collectAllTools();
  const lowerKeyword = keyword.toLowerCase();

  return tools.filter(tool => 
    tool.name.toLowerCase().includes(lowerKeyword) ||
    tool.description.toLowerCase().includes(lowerKeyword) ||
    tool.category.toLowerCase().includes(lowerKeyword) ||
    tool.tags.some(tag => tag.toLowerCase().includes(lowerKeyword))
  );
}