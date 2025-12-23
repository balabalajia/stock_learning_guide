import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Layers, Wallet, CheckCircle2, LineChart } from 'lucide-react';

/**
 * 系统框架仪表盘（SystemFrameworkDashboard）
 *
 * 功能说明：
 * - 将交易系统的四大核心组件（策略、资金管理、执行、评估优化）以卡片+徽章的形式可视化展示
 * - 采用总结/对比的表达方式，使文字内容更生动直观
 * - 作为 Day60 的总览式特殊卡片，帮助用户快速理解系统化交易的构建要点
 *
 * 组件特性：
 * - 完全无外部依赖，使用现有 UI 组件与图标体系
 * - 响应式网格布局，符合设计规范中的栅格与间距要求
 *
 * @returns JSX.Element 系统框架总览卡片
 */
export const SystemFrameworkDashboard: React.FC = () => {
  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary" />
          交易系统四大组件总览
          <Badge variant="outline" className="ml-2">结构化框架</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">策略 × 资金管理 × 执行 × 评估优化 — 构建完整的系统化交易闭环</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* 策略组件 */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <LineChart className="w-4 h-4 text-primary" />
              <span className="font-medium">策略组件</span>
              <Badge variant="outline" className="ml-auto">入/出场规则</Badge>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>入场信号：均线金叉、放量突破、形态确认</li>
              <li>出场信号：目标止盈、移动止盈、条件止盈</li>
              <li>过滤条件：行业评分、估值分位、风险事件</li>
              <li>优先级机制：冲突时的决策权重</li>
            </ul>
          </div>

          {/* 资金管理组件 */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Wallet className="w-4 h-4 text-accent" />
              <span className="font-medium">资金管理组件</span>
              <Badge variant="outline" className="ml-auto">仓位与分配</Badge>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>总体仓位：依据环境与风格动态调整</li>
              <li>单票上限：核心/一般/试探分层控制</li>
              <li>分批建仓：时间/条件/三段式策略</li>
              <li>加减仓：阈值与触发规则明确</li>
            </ul>
          </div>

          {/* 执行组件 */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="font-medium">执行组件</span>
              <Badge variant="outline" className="ml-auto">纪律与记录</Badge>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>下单规则：价格/时机/数量标准化</li>
              <li>执行纪律：避免情绪化与随意修改</li>
              <li>异常预案：突发事件的应对流程</li>
              <li>交易记录：完整字段与复盘支持</li>
            </ul>
          </div>

          {/* 评估与优化组件 */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Layers className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">评估与优化组件</span>
              <Badge variant="outline" className="ml-auto">指标与版本</Badge>
            </div>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>绩效指标：胜率、盈亏比、回撤、夏普</li>
              <li>定期复盘：周/月/季/年节奏</li>
              <li>迭代优化：参数/规则/框架三级</li>
              <li>版本管理：v主.次.修订与变更记录</li>
            </ul>
          </div>
        </div>

        <Separator />

        {/* 总结提示 */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border">
            <span className="font-medium">闭环原则</span>
            <p className="text-sm text-muted-foreground mt-1">信号→执行→记录→复盘→优化，形成可迭代的交易系统。</p>
          </div>
          <div className="p-4 rounded-lg border">
            <span className="font-medium">量化与明确</span>
            <p className="text-sm text-muted-foreground mt-1">用清晰数字与条件定义规则，避免模糊与随意。</p>
          </div>
          <div className="p-4 rounded-lg border">
            <span className="font-medium">一致与稳定</span>
            <p className="text-sm text-muted-foreground mt-1">相同条件下保持相同决策，减少频繁大幅调整。</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

