/**
 * 板块详情卡片组件
 * 展示不同股票板块的详细信息，包括市场特点、代表性公司和交易规则
 * 
 * 
 * 
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

/**
 * 交易规则接口定义
 */
interface TradingRules {
  /** 涨跌幅限制 */
  priceLimit: string;
  /** 最小变动单位 */
  minUnit: string;
  /** 交易单位 */
  tradingUnit: string;
  /** 开通要求 */
  requirement: string;
}

/**
 * 板块卡片组件属性接口
 */
interface BoardCardProps {
  /** 板块标题 */
  title: string;
  /** 板块代码 */
  code: string;
  /** 交易所 */
  exchange: string;
  /** 市场定位 */
  positioning: string;
  /** 上市门槛 */
  threshold: string;
  /** 市场特点列表 */
  features: string[];
  /** 代表性公司列表 */
  companies: string[];
  /** 交易规则 */
  tradingRules: TradingRules;
  /** 板块变体，用于区分不同的视觉样式 */
  variant: "main" | "sme" | "chinext" | "star";
}

/**
 * 板块详情卡片组件
 * 
 * 功能特点：
 * 1. 支持四种板块类型的视觉区分（主板、中小板、创业板、科创板）
 * 2. 展示板块基本信息、市场特点、代表性公司和交易规则
 * 3. 响应式设计，适配不同屏幕尺寸
 * 4. 统一的卡片样式和交互效果
 * 
 * @param props - 板块卡片属性
 * @returns 板块详情卡片组件
 */
const BoardCard: React.FC<BoardCardProps> = ({ 
  title, 
  code, 
  exchange, 
  positioning, 
  threshold, 
  features, 
  companies, 
  tradingRules,
  variant 
}) => {
  /**
   * 根据板块变体获取对应的样式类名
   * 
   * @returns 样式对象，包含背景、文字颜色等
   */
  const getVariantStyles = () => {
    switch (variant) {
      case "main":
        return "bg-gradient-to-br from-blue-500 to-blue-600 text-white";
      case "sme":
        return "bg-gradient-to-br from-green-500 to-green-600 text-white";
      case "chinext":
        return "bg-gradient-to-br from-purple-500 to-purple-600 text-white";
      case "star":
        return "bg-gradient-to-br from-orange-500 to-orange-600 text-white";
      default:
        return "bg-gradient-to-br from-blue-500 to-blue-600 text-white";
    }
  };

  return (
    <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border-0">
      {/* 卡片头部 - 板块基本信息 */}
      <div className={`p-6 ${getVariantStyles()}`}>
        <div className="flex items-center justify-between mb-3">
          <CardTitle className="text-xl font-bold">{title}</CardTitle>
          <Badge variant="secondary" className="bg-white/20 text-white border-white/30 font-medium">
            {code}
          </Badge>
        </div>
        <div className="text-sm opacity-90 space-y-1">
          <p className="font-medium">{exchange} · {positioning}</p>
          <p>上市门槛：{threshold}</p>
        </div>
      </div>
      
      {/* 卡片内容 - 详细信息 */}
      <CardContent className="p-6 space-y-6">
        {/* 市场特点部分 */}
        <div>
          <h4 className="font-semibold text-sm text-muted-foreground mb-3 uppercase tracking-wide">
            市场特点
          </h4>
          <ul className="text-sm space-y-2">
            {features.map((feature, index) => (
              <li key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                <span className="leading-relaxed">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 代表性公司部分 */}
        <div>
          <h4 className="font-semibold text-sm text-muted-foreground mb-3 uppercase tracking-wide">
            代表性公司
          </h4>
          <div className="flex flex-wrap gap-2">
            {companies.map((company, index) => (
              <Badge 
                key={index} 
                variant="outline" 
                className="text-xs px-2 py-1 hover:bg-muted/50 transition-colors"
              >
                {company}
              </Badge>
            ))}
          </div>
        </div>

        {/* 交易规则部分 */}
        <div>
          <h4 className="font-semibold text-sm text-muted-foreground mb-3 uppercase tracking-wide">
            交易规则
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">涨跌幅限制</span>
                <span className="font-semibold text-sm">{tradingRules.priceLimit}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">最小变动单位</span>
                <span className="font-semibold text-sm">{tradingRules.minUnit}</span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">交易单位</span>
                <span className="font-semibold text-sm">{tradingRules.tradingUnit}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                <span className="text-sm text-muted-foreground">开通要求</span>
                <span className="font-semibold text-sm">{tradingRules.requirement}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BoardCard;