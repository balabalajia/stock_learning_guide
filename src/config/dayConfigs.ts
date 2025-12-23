/**
 * 每天学习页面的配置文件
 * 定义每天的特殊组件、标签页配置和元数据覆盖
 */

import { ReactNode } from 'react';

/**
 * 标签页配置接口
 */
export interface TabConfig {
  /** 标签页值 */
  value: string;
  /** 标签页标题 */
  title: string;
  /** 标签页图标名称（Lucide图标） */
  iconName: string;
  /** 标签页内容组件 */
  component: ReactNode;
  /** 卡片标题 */
  cardTitle: string;
  /** 卡片描述 */
  cardDescription: string;
}

/**
 * 每天的配置接口
 */
export interface DayConfig {
  /** 天数 */
  dayNumber: number;
  /** 是否有特殊组件 */
  hasSpecialComponents: boolean;
  /** 标签页配置 */
  tabs?: TabConfig[];
  /** 元数据覆盖（可选，用于覆盖从markdown解析的默认值） */
  metadataOverride?: {
    title?: string;
    description?: string;
    iconName?: string;
    estimatedTime?: string;
  };
}

/**
 * 所有天数的配置映射
 */
export const dayConfigs: Record<number, DayConfig> = {
  1: {
    dayNumber: 1,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第1天：券商选择攻略',
      description: '掌握券商选择要点，找到最适合自己的券商',
      iconName: 'TrendingUp',
      estimatedTime: '60-90分钟'
    },
    tabs: [
      {
        value: 'calculator',
        title: '费率计算',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '佣金费率计算器',
        cardDescription: '实际计算不同券商的交易费用，帮助做出明智选择'
      }
    ]
  },
  2: {
    dayNumber: 2,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第2天：开户流程详解',
      description: '掌握线上开户流程和账户安全防护要点',
      iconName: 'UserPlus',
      estimatedTime: '45-60分钟'
    },
    tabs: [
      {
        value: 'account-steps',
        title: '开户步骤',
        iconName: 'Smartphone',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '线上开户详细步骤',
        cardDescription: '交互式开户流程指导，逐步完成账户开通'
      },
      {
        value: 'security',
        title: '安全防护',
        iconName: 'Shield',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '账户安全防护',
        cardDescription: '全面的安全防护指导和实用工具'
      }
    ]
  },
  3: {
    dayNumber: 3,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第3天：交易费用全解析',
      description: '深入了解股票交易费用构成，掌握费用计算和优化策略',
      iconName: 'Calculator',
      estimatedTime: '60-75分钟'
    },
    tabs: [
      {
        value: 'calculator',
        title: '费用计算',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '交易费用计算器',
        cardDescription: '实时计算股票交易的各项费用，包括佣金、印花税和过户费'
      },
      {
        value: 'comparison',
        title: '费用对比',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '不同金额费用对比',
        cardDescription: '对比不同投资金额和券商的费用差异，制定最优交易策略'
      }
    ]
  },
  4: {
    dayNumber: 4,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第4天：银证转账与资金管理',
      description: '掌握银证转账操作流程，学习资金管理和安全防护策略',
      iconName: 'CreditCard',
      estimatedTime: '70-85分钟'
    },
    tabs: [
      {
        value: 'time-rules',
        title: '时间规则',
        iconName: 'Clock',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '转账时间规则详解',
        cardDescription: '了解银证转账的时间限制和最佳操作时机'
      },
      {
        value: 'fund-calculator',
        title: '资金管理',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '资金管理计算器',
        cardDescription: '智能资金配置建议，优化投资组合和风险控制'
      }
    ]
  },
  5: {
    dayNumber: 5,
    hasSpecialComponents: false,
    metadataOverride: {
      title: '第5天：交易软件安装与设置',
      description: '完成交易软件的安装配置和基本功能熟悉',
      iconName: 'Smartphone',
      estimatedTime: '60分钟'
    }
  },
  6: {
    dayNumber: 6,
    hasSpecialComponents: false,
    metadataOverride: {
      title: '第6天：本周总结与实践',
      description: '回顾第一周学习内容，进行实践练习',
      iconName: 'CheckCircle',
      estimatedTime: '90分钟'
    }
  },
  7: {
    dayNumber: 7,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第7天：A股交易时间与制度',
      description: '深入了解A股市场交易时间安排和T+1交易制度',
      iconName: 'Clock',
      estimatedTime: '50-65分钟'
    },
    tabs: [
      {
        value: 'trading-hours',
        title: '交易时间',
        iconName: 'Clock',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'A股交易时间详解',
        cardDescription: '全面了解A股市场的交易时间安排，包括集合竞价和连续竞价时间'
      },
      {
        value: 't-plus-one',
        title: 'T+1制度',
        iconName: 'Calendar',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'T+1交易制度解析',
        cardDescription: '深入理解T+1制度的运作机制、优势限制和资金交收规则'
      }
    ]
  },
  8: {
    dayNumber: 8,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第8天：涨跌停机制详解',
      description: '深入理解股票涨跌停机制与交易策略',
      iconName: 'TrendingUp',
      estimatedTime: '45分钟'
    },
    tabs: [
      {
        value: 'overview',
        title: '市场概览',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '市场板块与涨跌停规则',
        cardDescription: '了解不同市场板块的涨跌停限制和交易规则'
      },
      {
        value: 'calculator',
        title: '价格计算',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '涨跌停价格计算器',
        cardDescription: '实时计算股票的涨停价和跌停价，掌握价格计算方法'
      },
      {
        value: 'strategies',
        title: '交易策略',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '涨跌停交易策略',
        cardDescription: '学习涨跌停板的交易技巧和风险控制方法'
      }
    ]
  },
  9: {
    dayNumber: 9,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第9天：委托方式与成交规则',
      description: '深入理解股票委托方式、成交规则和集合竞价机制',
      iconName: 'TrendingUp',
      estimatedTime: '65-80分钟'
    },
    tabs: [
      {
        value: 'order-types',
        title: '委托方式对比',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '委托方式对比分析',
        cardDescription: '了解限价委托、市价委托等不同委托方式的特点和应用场景'
      },
      {
        value: 'trading-rules',
        title: '成交规则模拟',
        iconName: 'Clock',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '成交规则模拟器',
        cardDescription: '体验价格优先、时间优先的成交规则，理解股票撮合机制'
      },
      {
        value: 'auction-calculator',
        title: '集合竞价计算',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '集合竞价计算器',
        cardDescription: '模拟集合竞价过程，理解开盘价的确定机制和参与策略'
      }
    ]
  },
  10: {
    dayNumber: 10,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第10天：股票板块与新股申购',
      description: '深入了解股票市场板块分类、新股申购规则和开通条件',
      iconName: 'Building2',
      estimatedTime: '75-90分钟'
    },
    tabs: [
      {
        value: 'board-details',
        title: '板块详情',
        iconName: 'Building2',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '股票板块详情对比',
        cardDescription: '了解主板、创业板、科创板的特点和区别'
      },
      {
        value: 'ipo-rules',
        title: '新股申购',
        iconName: 'Sparkles',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '新股申购规则详解',
        cardDescription: '掌握新股申购的条件、流程和注意事项'
      },
      {
        value: 'access-requirements',
        title: '开通条件',
        iconName: 'Key',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '板块开通条件对比',
        cardDescription: '了解不同板块的开通门槛和具体要求'
      }
    ]
  },
  11: {
    dayNumber: 11,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第11天：股票代码与分类',
      description: '掌握股票代码编制规则，学会识别不同类型股票和特殊标记',
      iconName: 'Hash',
      estimatedTime: '60-75分钟'
    }
  },
  12: {
    dayNumber: 12,
    hasSpecialComponents: false,
    metadataOverride: {
      title: '第12天：模拟交易实践',
      description: '通过模拟交易平台进行实际操作练习',
      iconName: 'Target',
      estimatedTime: '90分钟'
    }
  },
  13: {
    dayNumber: 13,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第13天：股票基本属性',
      description: '深入理解股票基本属性，掌握股本结构分析和股东权益计算',
      iconName: 'Building',
      estimatedTime: '70-85分钟'
    },
    tabs: [
      {
        value: 'attribute-analyzer',
        title: '属性分析',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '股票属性分析器',
        cardDescription: '分析股票基本属性，理解面值、发行价与市价的关系'
      },
      {
        value: 'equity-calculator',
        title: '股本计算',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '股本结构计算器',
        cardDescription: '计算股本结构，分析流通股与限售股的影响'
      },
      {
        value: 'dividend-calculator',
        title: '分红计算',
        iconName: 'DollarSign',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '股息分红计算器',
        cardDescription: '计算股息收益率和分红收入，分析分红政策'
      },
      {
        value: 'unlock-analyzer',
        title: '解禁分析',
        iconName: 'Unlock',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '限售股解禁分析器',
        cardDescription: '分析限售股解禁对股价的潜在影响和投资策略'
      }
    ]
  },
  14: {
    dayNumber: 14,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第14天：价格相关概念',
      description: '深入理解股票价格相关概念，掌握价格计算和形态分析方法',
      iconName: 'TrendingUp',
      estimatedTime: '80-95分钟'
    },
    tabs: [
      {
        value: 'price-calculator',
        title: '价格计算',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '价格计算器',
        cardDescription: '计算涨跌额、涨跌幅和涨跌停价格，理解价格变动规律'
      },
      {
        value: 'average-price-analyzer',
        title: '均价分析',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '均价分析器',
        cardDescription: '分析VWAP、移动平均价等均价指标，掌握均价计算方法'
      },
      {
        value: 'price-pattern-analyzer',
        title: '形态分析',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '价格形态分析器',
        cardDescription: '识别K线形态，分析四价关系，提供市场信号判断'
      }
    ]
  },
  15: {
    dayNumber: 15,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第15天：成交量相关指标',
      description: '深入理解成交量指标，掌握换手率、量比、委比等核心指标的计算和分析',
      iconName: 'BarChart3',
      estimatedTime: '85-100分钟'
    },
    tabs: [
      {
        value: 'volume-indicator-calculator',
        title: '成交量指标',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '成交量指标计算器',
        cardDescription: '计算换手率、量比等核心成交量指标，提供专业的数据分析和投资建议'
      },
      {
        value: 'order-book-analyzer',
        title: '委比分析',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '委比分析器',
        cardDescription: '分析买卖盘力量对比，计算委比指标，判断短期价格走势'
      },
      {
        value: 'volume-price-analyzer',
        title: '量价关系',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '量价关系分析器',
        cardDescription: '综合分析量价配合情况，判断市场趋势的健康程度和投资信号'
      }
    ]
  },
  16: {
    dayNumber: 16,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第16天：市场情绪指标',
      description: '深入理解市场情绪指标，掌握涨跌家数、资金流向等关键指标的分析方法',
      iconName: 'TrendingUp',
      estimatedTime: '90-105分钟'
    },
    tabs: [
      {
        value: 'sentiment',
        title: '情绪计算',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '市场情绪计算器',
        cardDescription: '通过涨跌家数和涨跌停数据分析市场整体情绪状态，提供量化的情绪评估'
      },
      {
        value: 'capital',
        title: '资金流向',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '资金流向分析',
        cardDescription: '分析北向资金流向趋势，了解外资对A股市场的态度和投资偏好'
      },
      {
        value: 'analyzer',
        title: '综合分析',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '市场综合分析器',
        cardDescription: '综合多项市场情绪指标，提供市场状态评估和投资建议'
      }
    ]
  },
  17: {
    dayNumber: 17,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第17天：分红除权除息',
      description: '深入理解分红除权除息机制，掌握价格计算和税收政策',
      iconName: 'DollarSign',
      estimatedTime: '75-90分钟'
    },
    tabs: [
      {
        value: 'calculator',
        title: '分红计算器',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '分红除权除息计算器',
        cardDescription: '计算除权除息价格和投资者资产变化，理解分红的实际影响'
      },
      {
        value: 'timeline',
        title: '分红时间轴',
        iconName: 'Clock',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '分红流程时间轴',
        cardDescription: '了解分红的完整流程和关键时间节点，把握投资时机'
      },
      {
        value: 'tax',
        title: '税收计算器',
        iconName: 'Receipt',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '分红税收计算器',
        cardDescription: '根据持股时间计算分红税收，优化投资策略'
      }
    ]
  },
  18: {
    dayNumber: 18,
    hasSpecialComponents: false,
    metadataOverride: {
      title: '第18天：综合练习',
      description: '综合运用所学知识进行实战练习',
      iconName: 'CheckCircle',
      estimatedTime: '120分钟'
    }
  },
  19: {
    dayNumber: 19,
    hasSpecialComponents: false,
    metadataOverride: {
      title: '第19天：软件界面详解',
      description: '熟悉主流交易软件的界面布局和功能',
      iconName: 'Monitor',
      estimatedTime: '60-90分钟'
    }
  },
  20: {
    dayNumber: 20,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第20天：分时图解读',
      description: '深入学习分时图的构成要素和解读技巧',
      iconName: 'TrendingUp',
      estimatedTime: '90-120分钟'
    },
    tabs: [
      {
        value: 'timing-chart-simulator',
        title: '分时图模拟器',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '分时图模拟器',
        cardDescription: '模拟真实分时图走势，学习分时图基本构成和时间点分析'
      },
      {
        value: 'volume-analyzer',
        title: '量价关系分析',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '量价关系分析器',
        cardDescription: '深入分析成交量与价格的关系，掌握量价分析技巧和实战应用'
      }
    ]
  },
  21: {
    dayNumber: 21,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第21天：盘口信息解读',
      description: '深入学习盘口信息解读技巧，掌握主力资金动向分析和交易信号识别',
      iconName: 'Monitor',
      estimatedTime: '100-120分钟'
    },
    tabs: [
      {
        value: 'orderbook-simulator',
        title: '盘口模拟器',
        iconName: 'Monitor',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '盘口信息模拟器',
        cardDescription: '模拟真实盘口信息，学习买卖五档解读和盘口变化分析'
      },
      {
        value: 'inout-calculator',
        title: '内外盘计算',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '内外盘计算器',
        cardDescription: '计算内外盘比例和资金流向，分析市场买卖力量对比'
      },
      {
        value: 'orderbook-language',
        title: '盘口语言',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '盘口语言解读器',
        cardDescription: '学习盘口语言含义，理解主力操作手法和市场信号'
      }
    ]
  },
  22: {
    dayNumber: 22,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第22天：K线图入门',
      description: '学习K线图基础知识，掌握量价关系分析',
      iconName: 'BarChart3',
      estimatedTime: '90-120分钟'
    },
    tabs: [
      {
        value: 'volume-analyzer',
        title: '量价关系分析',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '量价关系分析器',
        cardDescription: '学习K线与成交量的配合关系，掌握量价分析的核心技巧'
      }
    ]
  },
  23: {
    dayNumber: 23,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第23天：基础技术指标',
      description: '学习技术指标的基本原理和应用，掌握MA、MACD、RSI等核心指标',
      iconName: 'TrendingUp',
      estimatedTime: '100-120分钟'
    }
  },
  24: {
    dayNumber: 24,
    hasSpecialComponents: false,
    metadataOverride: {
      title: '第24天：第一阶段总结',
      description: '回顾总结第一阶段学习内容和要点',
      iconName: 'CheckCircle',
      estimatedTime: '120分钟'
    }
  },
  25: {
    dayNumber: 25,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第25天：单根K线形态',
      description: '深入学习单根K线形态识别，掌握各种经典K线形态的含义和应用',
      iconName: 'BarChart3',
      estimatedTime: '90-120分钟'
    },
    tabs: [
      {
        value: 'pattern-recognizer',
        title: 'K线形态识别',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'K线形态识别器',
        cardDescription: '输入OHLC数据，智能识别K线形态，提供详细的市场分析和交易建议'
      },
      {
        value: 'practice-quiz',
        title: '形态练习',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'K线形态练习测验',
        cardDescription: '通过互动练习巩固K线形态知识，提高实战识别能力'
      },
      {
        value: 'volume-analyzer',
        title: '量价分析',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'K线量价分析器',
        cardDescription: '分析K线与成交量的配合关系，判断市场信号的可靠性'
      }
    ]
  },
  26: {
    dayNumber: 26,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第26天：两根K线组合',
      description: '深入学习两根K线组合形态，掌握经典反转和持续形态的识别与应用',
      iconName: 'BarChart3',
      estimatedTime: '100-130分钟'
    },
    tabs: [
      {
        value: 'pattern-recognizer',
        title: '形态识别器',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '两根K线形态识别器',
        cardDescription: '输入两根K线数据和前期趋势，智能识别组合形态，提供详细的技术分析和交易建议'
      },
      {
        value: 'practice-quiz',
        title: '练习测验',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '两根K线练习测验',
        cardDescription: '通过互动练习和测验巩固两根K线组合知识，提高实战识别和应用能力'
      },
      {
        value: 'case-study',
        title: '实战案例',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '实战案例分析器',
        cardDescription: '分析真实的两根K线组合案例，学习成功要素和失败教训，提升实战经验'
      }
    ]
  },
  27: {
    dayNumber: 27,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第27天：三根K线组合',
      description: '深入学习三根K线组合形态，掌握经典反转和持续形态的识别与应用',
      iconName: 'BarChart3',
      estimatedTime: '120-150分钟'
    },
    tabs: [
      {
        value: 'pattern-recognizer',
        title: '形态识别器',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '三根K线形态识别器',
        cardDescription: '智能识别启明星、黄昏星、三白兵等经典三根K线组合形态，提供详细的技术分析'
      },
      {
        value: 'practice-quiz',
        title: '练习测验',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '三根K线练习测验',
        cardDescription: '通过互动练习和测验巩固三根K线组合知识，提高实战识别和应用能力'
      }
    ]
  },
  28: {
    dayNumber: 28,
    hasSpecialComponents: false,
    metadataOverride: {
      title: '第28天：K线形态实战',
      description: '通过实际案例练习K线形态分析技能',
      iconName: 'Target',
      estimatedTime: '120分钟'
    }
  },
  29: {
    dayNumber: 29,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第29天：趋势线基础',
      description: '深入学习趋势线的绘制方法、有效性判断和突破分析，掌握趋势线实战应用技巧',
      iconName: 'TrendingUp',
      estimatedTime: '120-150分钟'
    },
  },
  30: {
    dayNumber: 30,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第30天：支撑位与阻力位',
      description: '深入学习支撑位与阻力位的识别、强度评估和转换分析，掌握关键价位的实战应用',
      iconName: 'TrendingUp',
      estimatedTime: '120-150分钟'
    }
  },
  31: {
    dayNumber: 31,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第31天：均线系统详解',
      description: '深入学习均线系统的计算原理、排列分析、交叉信号和支撑阻力作用',
      iconName: 'TrendingUp',
      estimatedTime: '120-150分钟'
    },
    tabs: [
      {
        value: 'ma-calculator',
        title: '均线计算器',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '移动平均线计算器',
        cardDescription: '计算不同周期的移动平均线，理解均线计算原理和数据含义'
      },
      {
        value: 'arrangement-analyzer',
        title: '排列分析',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '均线排列分析器',
        cardDescription: '分析均线的多头排列和空头排列，判断市场趋势强度和买卖信号'
      },
      {
        value: 'cross-signal',
        title: '交叉信号',
        iconName: 'Zap',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '均线交叉信号检测器',
        cardDescription: '检测均线金叉和死叉信号，分析交叉信号的强度和可靠性'
      },
      {
        value: 'support-resistance',
        title: '支撑阻力',
        iconName: 'Shield',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '均线支撑阻力分析器',
        cardDescription: '分析均线的支撑和阻力作用，判断关键位置的强度和操作建议'
      }
    ]
  },
  32: {
    dayNumber: 32,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第32天：MACD指标深入',
      description: '深入学习MACD指标的计算原理、信号识别、背离分析和实战应用',
      iconName: 'BarChart3',
      estimatedTime: '120-150分钟'
    },
    tabs: [
      {
        value: 'macd-calculator',
        title: 'MACD计算器',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'MACD指标计算器',
        cardDescription: '深入理解MACD指标的计算原理，实时计算DIF、DEA和MACD柱状图'
      },
      {
        value: 'signal-detector',
        title: '信号识别',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'MACD信号检测器',
        cardDescription: '识别和分析MACD的各种交易信号，提供专业的操作建议'
      },
      {
        value: 'divergence-analyzer',
        title: '背离分析',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'MACD背离分析器',
        cardDescription: '识别和分析MACD背离现象，预测潜在的趋势反转机会'
      },
      {
        value: 'practice-quiz',
        title: '实战练习',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'MACD实战练习',
        cardDescription: '通过实战练习巩固MACD指标的理解和应用'
      }
    ]
  },
  33: {
    dayNumber: 33,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第33天：RSI指标应用',
      description: '深入学习RSI指标的计算原理、信号识别、背离分析和实战应用技巧',
      iconName: 'Activity',
      estimatedTime: '120-150分钟'
    },
    tabs: [
      {
        value: 'rsi-calculator',
        title: 'RSI计算器',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'RSI指标计算器',
        cardDescription: '学习RSI指标的计算原理，理解相对强弱指标的含义'
      },
      {
        value: 'signal-detector',
        title: '信号检测',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'RSI信号检测器',
        cardDescription: '实时检测RSI超买超卖信号，提供买卖建议和风险评估'
      },
      {
        value: 'divergence-analyzer',
        title: '背离分析',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'RSI背离分析器',
        cardDescription: '识别和分析RSI背离现象，提供基于背离的交易信号'
      },
      {
        value: 'practice-quiz',
        title: '实战练习',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'RSI实战练习',
        cardDescription: '通过互动练习巩固RSI知识，提高实战应用能力'
      }
    ]
  },
  34: {
    dayNumber: 34,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第34天：KDJ指标详解',
      description: '深入学习KDJ指标的计算原理、信号识别、背离分析和实战应用技巧',
      iconName: 'Activity',
      estimatedTime: '120-150分钟'
    },
    tabs: [
      {
        value: 'kdj-calculator',
        title: 'KDJ计算器',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'KDJ指标计算器',
        cardDescription: '学习KDJ指标的计算原理，理解RSV、K、D、J值的含义和计算过程'
      },
      {
        value: 'signal-detector',
        title: '信号检测',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'KDJ信号检测器',
        cardDescription: '实时检测KDJ金叉死叉、超买超卖信号，提供买卖建议和风险评估'
      },
      {
        value: 'divergence-analyzer',
        title: '背离分析',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'KDJ背离分析器',
        cardDescription: '识别和分析KDJ背离现象，提供基于背离的交易信号和策略建议'
      },
      {
        value: 'practice-quiz',
        title: '实战练习',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'KDJ实战练习',
        cardDescription: '通过互动练习巩固KDJ知识，提高实战应用能力和分析技巧'
      }
    ]
  },
  35: {
    dayNumber: 35,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第35天：成交量分析技巧',
      description: '深入学习成交量分析技巧，掌握量价关系、形态识别和OBV指标应用',
      iconName: 'BarChart3',
      estimatedTime: '85分钟'
    },
    tabs: [
      {
        value: 'volume-price-analyzer',
        title: '量价关系',
        iconName: 'TrendingUp',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '量价关系分析器',
        cardDescription: '分析量价关系的六种经典模式，提供实时的量价关系判断和操作建议'
      },
      {
        value: 'obv-calculator',
        title: 'OBV计算器',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'OBV指标计算器',
        cardDescription: '计算OBV（能量潮）指标，分析成交量与价格的背离现象'
      },
      {
        value: 'pattern-recognizer',
        title: '形态识别',
        iconName: 'Search',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '成交量形态识别器',
        cardDescription: '识别各种成交量形态，分析放量、缩量等形态的市场意义'
      },
      {
        value: 'practice-quiz',
        title: '实战练习',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '成交量实战练习',
        cardDescription: '通过实战练习巩固成交量分析技巧，提高分析能力'
      }
    ]
  },
  36: {
    dayNumber: 36,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第36天：技术指标综合应用',
      description: '掌握多指标组合分析方法，构建个人技术分析体系，提升综合分析能力',
      iconName: 'BarChart3',
      estimatedTime: '95分钟'
    },
    tabs: [
      {
        value: 'MultiIndicatorAnalyzer',
        title: '多指标分析',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '多指标组合分析器',
        cardDescription: '选择和组合不同的技术指标进行综合分析，评估信号强度和可靠性'
      },
      {
        value: 'TechnicalSystemBuilder',
        title: '体系构建',
        iconName: 'Settings',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '技术分析体系构建器',
        cardDescription: '分步骤引导构建个人技术分析体系，包含指标选择、规则设定和风险管理'
      },
      {
        value: 'SignalStrengthEvaluator',
        title: '信号评估',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '指标信号强度评估器',
        cardDescription: '多维度评估技术指标信号的强度和可靠性，提供操作建议和风险提示'
      },
      {
        value: 'ComprehensivePracticeQuiz',
        title: '实战练习',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '综合分析实战练习',
        cardDescription: '通过案例分析、判断题和计算题巩固技术指标综合应用知识'
      }
    ]
  },
  37: {
    dayNumber: 37,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第37天：市盈率PE详解',
      description: '深入学习市盈率PE的计算方法、分类应用和实战技巧，掌握PE估值分析',
      iconName: 'Calculator',
      estimatedTime: '90-120分钟'
    },
    tabs: [
      {
        value: 'pe-calculator',
        title: 'PE计算器',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'PE计算器',
        cardDescription: '计算静态PE、动态PE、TTM PE，理解不同PE指标的含义和应用'
      },
      {
        value: 'industry-analyzer',
        title: '行业对比',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '行业PE对比分析器',
        cardDescription: '对比不同行业的PE水平，分析个股相对估值，提供投资建议'
      },
      {
        value: 'peg-analyzer',
        title: 'PEG分析',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'PEG分析器',
        cardDescription: '计算PEG指标，分析PE与成长性的匹配度，筛选优质成长股'
      },
      {
        value: 'practice-quiz',
        title: '实战练习',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'PE实战练习',
        cardDescription: '通过练习巩固PE理论知识，提高实际应用能力'
      }
    ]
  },
  38: {
    dayNumber: 38,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第38天：市净率PB应用',
      description: '深入学习市净率PB的计算方法、行业对比和实战应用，掌握PB估值分析',
      iconName: 'Calculator',
      estimatedTime: '90-120分钟'
    },
    tabs: [
      {
        value: 'pb-calculator',
        title: 'PB计算器',
        iconName: 'Calculator',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'PB计算器',
        cardDescription: '计算市净率，支持基础计算和市值计算两种方式，理解PB指标的含义和应用'
      },
      {
        value: 'industry-analyzer',
        title: '行业对比',
        iconName: 'BarChart3',
        component: null, // 将在DayDetail中动态加载
        cardTitle: '行业PB对比分析器',
        cardDescription: '对比不同行业的PB水平和特点，分析个股相对估值，提供投资建议'
      },
      {
        value: 'pb-roe-analyzer',
        title: 'PB-ROE分析',
        iconName: 'Target',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'PB-ROE关系分析器',
        cardDescription: '分析PB与ROE的匹配关系，识别戴维斯双击投资机会，掌握估值模型'
      },
      {
        value: 'practice-quiz',
        title: '实战练习',
        iconName: 'BookOpen',
        component: null, // 将在DayDetail中动态加载
        cardTitle: 'PB实战练习',
        cardDescription: '通过练习题巩固PB理论知识，提高实际分析能力和投资判断思维'
      }
    ]
  },
  39: {
    dayNumber: 39,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第39天：净资产收益率ROE专题',
      description: '系统学习ROE计算、杜邦分解与盈利质量评估，形成以现金流与可持续性为核心的分析框架',
      iconName: 'Calculator',
      estimatedTime: '90-120分钟'
    },
    tabs: [
      {
        value: 'roe-calculator',
        title: 'ROE计算器',
        iconName: 'Calculator',
        component: null,
        cardTitle: 'ROE计算器',
        cardDescription: '基于净利润与平均股东权益计算ROE，给出分档解读与投资建议'
      },
      {
        value: 'dupont-analyzer',
        title: '杜邦分析',
        iconName: 'Sitemap',
        component: null,
        cardTitle: '杜邦分析器',
        cardDescription: '将ROE分解为净利率、总资产周转率与权益乘数，进行敏感性与综合评估'
      },
      {
        value: 'roe-quality',
        title: 'ROE质量评估',
        iconName: 'ShieldCheck',
        component: null,
        cardTitle: 'ROE质量评估器',
        cardDescription: '从现金流匹配度、可持续性与一次性损益等维度评估盈利质量，输出风险提示'
      },
      {
        value: 'practice-quiz',
        title: '实战练习',
        iconName: 'BookOpen',
        component: null,
        cardTitle: 'ROE实战练习',
        cardDescription: '通过互动练习巩固ROE与杜邦分析知识，形成实战分析思维'
      }
    ]
  }
  ,
  40: {
    dayNumber: 40,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第40天：营收与利润指标专题',
      description: '系统学习营收与利润的核心指标，掌握同比/环比、毛利率与净利率及费用结构分析方法',
      iconName: 'Calculator',
      estimatedTime: '90-120分钟'
    },
    tabs: [
      {
        value: 'dashboard',
        title: '指标仪表盘',
        iconName: 'LayoutDashboard',
        component: null,
        cardTitle: '营收与利润结构仪表盘',
        cardDescription: '展示营收/毛利/营业利润/净利润的层级关系与同比/环比快照'
      },
      {
        value: 'comparison',
        title: '行业对标',
        iconName: 'BarChart3',
        component: null,
        cardTitle: '盈利能力横向对比',
        cardDescription: '同业公司在毛利率、净利率、费用率上的对比，参考行业中位与分位区间'
      },
      {
        value: 'checklist',
        title: '增长清单',
        iconName: 'ListChecks',
        component: null,
        cardTitle: '增长质量检查清单',
        cardDescription: '核查增长可持续性、驱动因素、费用率优化与利润真实度'
      }
    ]
  }
  ,
  41: {
    dayNumber: 41,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第41天：财务报表快速阅读',
      description: '构建三表速读框架，快速定位增长与风险点',
      iconName: 'FileText',
      estimatedTime: '70-90分钟'
    },
    tabs: [
      {
        value: 'quick-read',
        title: '三表速读',
        iconName: 'FileText',
        component: null,
        cardTitle: '财务三表速读',
        cardDescription: '资产负债表、利润表、现金流量表的结构与要点'
      },
      {
        value: 'ten-minute-scan',
        title: '10分钟清单',
        iconName: 'Timer',
        component: null,
        cardTitle: '10分钟扫读清单',
        cardDescription: '标准化扫读步骤，快速定位关键变化'
      },
      {
        value: 'indicator-warning',
        title: '指标预警',
        iconName: 'AlertTriangle',
        component: null,
        cardTitle: '指标速查与预警',
        cardDescription: '现金匹配、非经常占比、应收存货增速预警'
      },
      {
        value: 'yoy-comparison',
        title: '年度对比',
        iconName: 'BarChart3',
        component: null,
        cardTitle: '两年关键指标对比',
        cardDescription: '收入、利润、现金与杠杆的协同变化评估'
      }
    ]
  },
  42: {
    dayNumber: 42,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第42天：基本面选股初步',
      description: '从盈利能力、成长性、稳健与现金流四维度进行初步筛选与对标',
      iconName: 'ListChecks',
      estimatedTime: '75-100分钟'
    }
  },
  43: {
    dayNumber: 43,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第43天：价值投资选股法',
      description: '理解价值投资理念，构建定量+定性选股体系，并完成多方法估值与风险识别',
      iconName: 'Scale',
      estimatedTime: '60-90分钟'
    },
    tabs: [
      {
        value: 'criteria-comparison',
        title: '标准对比',
        iconName: 'ListChecks',
        component: null,
        cardTitle: '选股标准对比',
        cardDescription: '定量筛选阈值与定性评估框架的并列展示'
      },
      {
        value: 'ddm-calculator',
        title: 'DDM估值',
        iconName: 'Wallet',
        component: null,
        cardTitle: '股利贴现估值',
        cardDescription: '基于分红与增长率计算内在价值，适用于分红稳定企业'
      },
      {
        value: 'dcf-estimator',
        title: 'DCF估值',
        iconName: 'Calculator',
        component: null,
        cardTitle: '自由现金流估值',
        cardDescription: '折现未来自由现金流与终值，估算企业价值'
      },
      {
        value: 'relative-valuation',
        title: '相对估值',
        iconName: 'BarChart3',
        component: null,
        cardTitle: 'PE/PB/PEG工具',
        cardDescription: '通过PE、PB与PEG快速估算合理价值'
      }
    ]
  }
  ,
  44: {
    dayNumber: 44,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第44天：成长投资选股法',
      description: '围绕成长性、盈利能力与运营效率，构建成长因子矩阵并进行同业对比',
      iconName: 'TrendingUp',
      estimatedTime: '80-110分钟'
    },
    tabs: [
      {
        value: 'matrix',
        title: '成长因子矩阵',
        iconName: 'LayoutDashboard',
        component: null,
        cardTitle: '成长因子矩阵',
        cardDescription: '以成长性、盈利能力、运营效率三维度可视化评分，形成直观总结'
      },
      {
        value: 'comparison',
        title: '公司成长对比',
        iconName: 'BarChart3',
        component: null,
        cardTitle: '公司成长性对比',
        cardDescription: '对比两家公司关键成长指标，计算综合评分并突出更优者'
      }
    ]
  }
  ,
  45: {
    dayNumber: 45,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第45天：技术分析选股法',
      description: '以趋势、震荡与量能的多维度评分与对比，提升选股直觉',
      iconName: 'Activity',
      estimatedTime: '70-90分钟'
    }
  }
  ,
  46: {
    dayNumber: 46,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第46天：行业和主题选股',
      description: '结合行业轮动、政策确定性与题材生命周期，形成系统化选股框架',
      iconName: 'LayoutDashboard',
      estimatedTime: '60-90分钟'
    }
  },
  47: {
    dayNumber: 47,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第47天：选股实战练习',
      description: '强化选股思路，制定选股标准和流程',
      iconName: 'TrendingUp',
      estimatedTime: '60-90分钟'
    }
  }
  ,
  48: {
    dayNumber: 48,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第48天：第二阶段总结',
      description: '技术与基本面要点总览、候选对比、纪律清单与计划生成',
      iconName: 'ListChecks',
      estimatedTime: '60-90分钟'
    },
    tabs: [
      {
        value: 'phase-summary',
        title: '阶段总结',
        iconName: 'LayoutDashboard',
        component: null,
        cardTitle: '第二阶段总结仪表盘',
        cardDescription: '技术/基本面/复盘/实战清单的结构化概览'
      },
      {
        value: 'candidate-comparison',
        title: '候选对比',
        iconName: 'BarChart3',
        component: null,
        cardTitle: '候选股票对比',
        cardDescription: '双列对比关键指标并生成综合评分与结论'
      },
      {
        value: 'discipline-checklist',
        title: '纪律清单',
        iconName: 'ListChecks',
        component: null,
        cardTitle: '交易纪律检查清单',
        cardDescription: '勾选就绪项并评估纪律就绪度'
      },
      {
        value: 'plan-builder',
        title: '计划生成',
        iconName: 'FileText',
        component: null,
        cardTitle: '投资计划生成器',
        cardDescription: '按模板生成结构化执行计划，支持复制'
      }
    ]
  }
  ,
  49: {
    dayNumber: 49,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第49天：资金分配原则',
      description: '学习资金在大类资产/单票/行业/再平衡上的分配与纪律，提升组合稳定性',
      iconName: 'PieChart',
      estimatedTime: '60-90分钟'
    }
  }
  ,
  50: {
    dayNumber: 50,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第50天：分批建仓策略',
      description: '学习和选择适配策略',
      iconName: 'Layers',
      estimatedTime: '60-90分钟'
    },
    tabs: [
      {
        value: 'planner',
        title: '建仓规划',
        iconName: 'Layers',
        component: null,
        cardTitle: '分批建仓规划器',
        cardDescription: '输入总资金与价格，按策略生成批次分配与平均成本'
      },
      {
        value: 'comparison',
        title: '策略对比',
        iconName: 'GitCompare',
        component: null,
        cardTitle: '三种建仓方法对比',
        cardDescription: '在同一场景下计算平均成本与收益率，形成直观结论'
      },
      {
        value: 'environment',
        title: '环境匹配',
        iconName: 'BarChart3',
        component: null,
        cardTitle: '市场环境匹配建议',
        cardDescription: '牛初/熊末/震荡/加速等环境的策略选择与注意事项'
      },
      {
        value: 'summary',
        title: '风险清单',
        iconName: 'ListChecks',
        component: null,
        cardTitle: '风险与体验平衡清单',
        cardDescription: '以清单形式强化计划-执行-记录-评估的纪律化流程'
      }
    ]
  }
  ,
  51: {
    dayNumber: 51,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第51天：加仓与减仓技巧',
      description: '系统化练习加减仓规则的设计与执行',
      iconName: 'Layers',
      estimatedTime: '60-90分钟'
    },
    tabs: [
      {
        value: 'planner',
        title: '加减仓规划',
        iconName: 'Layers',
        component: null,
        cardTitle: '加减仓规则规划器',
        cardDescription: '按金字塔/DCA/强弱修剪等策略，生成分批与阈值计划'
      },
      {
        value: 'comparison',
        title: '策略对比',
        iconName: 'GitCompare',
        component: null,
        cardTitle: '加减仓策略对比看板',
        cardDescription: '在相同场景下比较不同策略的成本、风险与稳健度'
      },
      {
        value: 'risk-checklist',
        title: '风险清单',
        iconName: 'ListChecks',
        component: null,
        cardTitle: '风险控制与纪律清单',
        cardDescription: '阈值、资金上限、连亏保护与复盘要点的就绪度评估'
      },
      {
        value: 'simulation',
        title: '模拟演练',
        iconName: 'Play',
        component: null,
        cardTitle: '价格路径与加减仓模拟器',
        cardDescription: '基于示例价格路径应用规则，观察仓位与成本动态变化'
      }
    ]
  },
  52: {
    dayNumber: 52,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第52天：现金管理',
      description: '构建“区间+触发+再平衡”的现金管理框架，兼顾保护与效率',
      iconName: 'PieChart',
      estimatedTime: '60-90分钟'
    },
    tabs: [
      {
        value: 'cash-dashboard',
        title: '现金仪表盘',
        iconName: 'LayoutDashboard',
        component: null,
        cardTitle: '现金管理仪表盘',
        cardDescription: '设置基础区间与风险偏好，生成建议现金比例与提示'
      },
      {
        value: 'environment-strategy',
        title: '环境策略',
        iconName: 'BarChart3',
        component: null,
        cardTitle: '市场环境策略对比',
        cardDescription: '上行/震荡/下行/极端环境下的目标比例与操作建议'
      },
      {
        value: 'opportunity-cost',
        title: '机会成本',
        iconName: 'Calculator',
        component: null,
        cardTitle: '机会成本估算器',
        cardDescription: '按金额与收益率估算机会成本，理解权衡逻辑'
      },
      {
        value: 'execution-framework',
        title: '执行框架',
        iconName: 'ListChecks',
        component: null,
        cardTitle: '执行框架清单',
        cardDescription: '区间/触发/再平衡/记录的标准作业清单'
      },
      
    ]
  }
  ,
  53: {
    dayNumber: 53,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第53天：组合管理',
      description: '明确投资目标与持仓分层，评估组合表现并建立再平衡规则与记录模板',
      iconName: 'Layers',
      estimatedTime: '60-90分钟'
    }
  }
  ,
  54: {
    dayNumber: 54,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第54天：仓位管理实践',
      description: '书面化个人仓位规则，结合环境与阈值，形成纪律化的仓位管理框架',
      iconName: 'LayoutDashboard',
      estimatedTime: '60-90分钟'
    },
    tabs: [
      {
        value: 'allocation-dashboard',
        title: '仓位仪表盘',
        iconName: 'LayoutDashboard',
        component: null,
        cardTitle: '总体仓位仪表盘',
        cardDescription: '风险偏好×估值×情绪×宏观计算股票/现金推荐比例与提示标签'
      },
      {
        value: 'position-tier',
        title: '分层持仓',
        iconName: 'Layers',
        component: null,
        cardTitle: '风险分层持仓矩阵',
        cardDescription: '核心/增强/试探三级结构与单票上限、行业集中度提示'
      },
      {
        value: 'environment-advice',
        title: '环境建议',
        iconName: 'BarChart3',
        component: null,
        cardTitle: '市场环境仓位建议',
        cardDescription: '牛初/熊末/震荡/加速环境下的总体仓位范围与执行要点'
      },
      {
        value: 'adjustment-checklist',
        title: '调整清单',
        iconName: 'ListChecks',
        component: null,
        cardTitle: '仓位调整纪律清单',
        cardDescription: '目标仓位与阈值设定，触发条件勾选，生成是否调整的结论提示'
      }
    ]
  }
  ,
  55: {
    dayNumber: 55,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第55天：止损策略详解',
      description: '系统掌握止损的设计与落地要点',
      iconName: 'ShieldCheck',
      estimatedTime: '60-90分钟'
    }
  }
  ,
  56: {
    dayNumber: 56,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第56天：止盈策略应用',
      description: '目标价位、分批与移动止盈三法结合，并随市场环境灵活调整以提升长期复合收益',
      iconName: 'Target',
      estimatedTime: '60-90分钟'
    },
    tabs: [
      {
        value: 'principles-summary',
        title: '原则速览',
        iconName: 'ListChecks',
        component: null,
        cardTitle: '止盈核心原则总结',
        cardDescription: '结构化呈现止盈的作用、方法与环境适配要点'
      },
      {
        value: 'target-price-planner',
        title: '目标价规划',
        iconName: 'Calculator',
        component: null,
        cardTitle: '目标价位止盈规划器',
        cardDescription: '技术×基本面×情绪加权计算综合目标价，支持权重调节'
      },
      {
        value: 'batch-strategy-comparison',
        title: '分批对比',
        iconName: 'GitCompare',
        component: null,
        cardTitle: '分批止盈策略对比',
        cardDescription: '等比例/递减/递增三法的加权均价与执行体验对比'
      },
      {
        value: 'trailing-stop-advisor',
        title: '移动止盈',
        iconName: 'TrendingUp',
        component: null,
        cardTitle: '移动止盈顾问',
        cardDescription: '固定比例移动止盈位与状态判断演示，附确认建议'
      },
      
    ]
  }
  ,
  57: {
    dayNumber: 57,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第57天：心理建设',
      description: '强化交易心理与执行一致性',
      iconName: 'Smile',
      estimatedTime: '60-90分钟'
    }
  }
  ,
  58: {
    dayNumber: 58,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第58天：风险控制案例',
      description: '通过对比与总结巩固认知，并以分级提醒强化风险边界管理',
      iconName: 'GitCompare',
      estimatedTime: '60-90分钟'
    }
  },
  59: {
    dayNumber: 59,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第59天：建立交易系统',
      description: '策略×资金×执行×评估的闭环设计与实践',
      iconName: 'Layers',
      estimatedTime: '60-90分钟'
  },
    tabs: [
      {
        value: 'system-framework',
        title: '系统框架',
        iconName: 'LayoutDashboard',
        component: null,
        cardTitle: '交易系统四大组件总览',
        cardDescription: '策略/资金/执行/评估的结构化仪表盘视图'
      },
      {
        value: 'rule-designer',
        title: '规则设计',
        iconName: 'Settings',
        component: null,
        cardTitle: '交易规则设计器',
        cardDescription: '基础/信号/确认/否决四层结构与参数配置'
      },
      {
        value: 'record-template',
        title: '记录模板',
        iconName: 'ClipboardList',
        component: null,
        cardTitle: '交易记录模板构建器',
        cardDescription: '六大类别×核心字段，一键复制可落地模板'
      },
      {
        value: 'risk-checklist',
        title: '风险清单',
        iconName: 'ShieldCheck',
        component: null,
        cardTitle: '风险控制执行清单',
        cardDescription: '单票上限/环境匹配/止损明确/分层持仓/复盘例会'
      }
    ]
  },
  60: {
    dayNumber: 60,
    hasSpecialComponents: true,
    metadataOverride: {
      title: '第60天：开始实盘投资',
      description: '以总结仪表盘、策略对比与风险清单可视化开仓前后的关键事项，增强行动性与直观性',
      iconName: 'LayoutDashboard',
      estimatedTime: '45-75分钟'
    },
    tabs: [
      {
        value: 'go-live-dashboard',
        title: '就绪仪表盘',
        iconName: 'LayoutDashboard',
        component: null,
        cardTitle: '实盘就绪度仪表盘',
        cardDescription: '账户/资金/规则/日志的就绪快照与标签化提醒'
      },
      {
        value: 'strategy-comparison',
        title: '策略对比',
        iconName: 'ArrowLeftRight',
        component: null,
        cardTitle: '首日策略关键指标对比',
        cardDescription: '保守/渐进策略在胜率、盈亏比、回撤与频率上的权重评分'
      },
      {
        value: 'risk-checklist',
        title: '风险清单',
        iconName: 'ClipboardList',
        component: null,
        cardTitle: '实盘检查清单',
        cardDescription: '开盘前/盘中执行/收盘后的风险与纪律复核清单'
      }
    ]
  }
};
/**
 * 获取指定天数的配置
 * @param dayNumber 天数
 * @returns 配置对象，如果不存在则返回默认配置
 */
export function getDayConfig(dayNumber: number): DayConfig {
  return dayConfigs[dayNumber] || {
    dayNumber,
    hasSpecialComponents: false
  };
}

/**
 * 检查指定天数是否有特殊组件
 * @param dayNumber - 天数
 * @returns 是否有特殊组件
 */
export function hasSpecialComponents(dayNumber: number): boolean {
  return dayConfigs[dayNumber]?.hasSpecialComponents || false;
}

/**
 * 获取指定天数的标签页配置
 * @param dayNumber - 天数
 * @returns 标签页配置数组
 */
export function getTabConfigs(dayNumber: number): TabConfig[] {
  return dayConfigs[dayNumber]?.tabs || [];
}
