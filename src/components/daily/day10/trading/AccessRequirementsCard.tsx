/**
 * 板块开通条件对比卡片组件
 * 展示不同股票板块的开通条件对比，包括资产要求、交易经验等
 * 
 * 
 * 
 */

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

/**
 * 开通条件接口定义
 */
interface Requirements {
  /** 资产要求 */
  asset: string;
  /** 交易经验要求 */
  experience: string;
  /** 风险承受能力等级 */
  riskLevel: string;
  /** 知识测试要求 */
  test: string;
  /** 风险揭示书要求 */
  disclosure: string;
}

/**
 * 板块要求配置接口
 */
interface BoardRequirement {
  /** 板块名称 */
  board: string;
  /** 颜色标识 */
  color: string;
  /** 具体要求 */
  requirements: Requirements;
  /** 难度描述 */
  difficulty: string;
  /** 图标组件 */
  icon: React.ReactNode;
}

/**
 * 板块开通条件对比卡片组件
 * 
 * 功能特点：
 * 1. 对比展示主板、创业板、科创板的开通条件
 * 2. 使用不同颜色和图标区分难度等级
 * 3. 响应式网格布局，适配不同屏幕尺寸
 * 4. 包含重要提示信息
 * 5. 统一的视觉设计和交互效果
 * 
 * @returns 板块开通条件对比卡片组件
 */
const AccessRequirementsCard: React.FC = () => {
  /**
   * 各板块开通条件配置数据
   */
  const requirements: BoardRequirement[] = [
    {
      board: "主板",
      color: "main-board",
      requirements: {
        asset: "无要求",
        experience: "无要求",
        riskLevel: "无要求",
        test: "无需测试",
        disclosure: "基本风险揭示"
      },
      difficulty: "无门槛",
      icon: <CheckCircle2 className="w-4 h-4" />
    },
    {
      board: "创业板",
      color: "chinext",
      requirements: {
        asset: "前20个交易日日均≥10万元",
        experience: "24个月以上交易经验",
        riskLevel: "C4级别以上",
        test: "适当性测试",
        disclosure: "创业板风险揭示书"
      },
      difficulty: "中等门槛",
      icon: <AlertTriangle className="w-4 h-4" />
    },
    {
      board: "科创板",
      color: "star-market",
      requirements: {
        asset: "前20个交易日日均≥50万元",
        experience: "24个月以上交易经验",
        riskLevel: "C4级别以上",
        test: "适当性测试（80分以上）",
        disclosure: "科创板风险揭示书"
      },
      difficulty: "高门槛",
      icon: <XCircle className="w-4 h-4" />
    }
  ];

  /**
   * 根据板块颜色标识获取对应的样式类名
   * 
   * @param color - 颜色标识
   * @returns 样式对象，包含徽章、边框、背景等样式
   */
  const getColorClasses = (color: string) => {
    switch (color) {
      case "main-board":
        return {
          badge: "bg-blue-500 text-white",
          border: "border-blue-200",
          bg: "bg-blue-50"
        };
      case "chinext":
        return {
          badge: "bg-purple-500 text-white",
          border: "border-purple-200",
          bg: "bg-purple-50"
        };
      case "star-market":
        return {
          badge: "bg-orange-500 text-white",
          border: "border-orange-200",
          bg: "bg-orange-50"
        };
      default:
        return {
          badge: "bg-gray-500 text-white",
          border: "border-gray-200",
          bg: "bg-gray-50"
        };
    }
  };

  /**
   * 根据难度等级获取对应的文字颜色
   * 
   * @param difficulty - 难度描述
   * @returns 文字颜色类名
   */
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "无门槛":
        return "text-green-600";
      case "中等门槛":
        return "text-yellow-600";
      case "高门槛":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <Card className="shadow-lg border-0">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-foreground">
          板块开通条件对比
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-2">
          了解不同股票板块的开通门槛和具体要求
        </p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {requirements.map((req, index) => {
          const colors = getColorClasses(req.color);
          return (
            <div 
              key={index} 
              className={`p-5 rounded-lg border transition-all hover:shadow-md ${colors.border} ${colors.bg}`}
            >
              {/* 板块标题和难度 */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <Badge className={`${colors.badge} font-semibold px-3 py-1`}>
                    {req.board}
                  </Badge>
                  <div className="flex items-center space-x-2">
                    <span className={getDifficultyColor(req.difficulty)}>
                      {req.icon}
                    </span>
                    <span className={`text-sm font-medium ${getDifficultyColor(req.difficulty)}`}>
                      {req.difficulty}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* 具体要求网格 */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    资产要求
                  </div>
                  <div className="text-sm font-semibold text-foreground">
                    {req.requirements.asset}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    交易经验
                  </div>
                  <div className="text-sm font-semibold text-foreground">
                    {req.requirements.experience}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    风险承受能力
                  </div>
                  <div className="text-sm font-semibold text-foreground">
                    {req.requirements.riskLevel}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    知识测试
                  </div>
                  <div className="text-sm font-semibold text-foreground">
                    {req.requirements.test}
                  </div>
                </div>
                
                <div className="space-y-1 md:col-span-2 lg:col-span-2">
                  <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                    风险揭示
                  </div>
                  <div className="text-sm font-semibold text-foreground">
                    {req.requirements.disclosure}
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* 重要提示 */}
        <Alert className="border-amber-200 bg-amber-50">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-sm text-amber-800">
            <span className="font-semibold">重要提示：</span>
            2020年4月28日前已开通创业板的投资者无需满足新的开通条件，但建议重新评估风险承受能力。
            科创板和创业板投资风险较高，请根据自身情况谨慎选择。
          </AlertDescription>
        </Alert>

        {/* 开通流程提示 */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h5 className="font-semibold text-blue-800 mb-2 flex items-center">
            <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
            开通流程
          </h5>
          <div className="text-sm text-blue-700 space-y-1">
            <p>1. 满足资产和经验要求</p>
            <p>2. 完成风险承受能力评估</p>
            <p>3. 通过适当性知识测试</p>
            <p>4. 签署风险揭示书</p>
            <p>5. 等待审核通过（通常1-3个工作日）</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AccessRequirementsCard;