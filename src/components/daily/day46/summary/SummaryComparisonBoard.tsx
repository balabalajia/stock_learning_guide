import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { LayoutDashboard, GitCompare, FileText, Activity, CheckCircle, AlertTriangle } from 'lucide-react';

/**
 * 综合对比总结板（第46天）
 * 
 * 功能概述：
 * - 将行业轮动、政策信号、题材生命周期三维度的信息进行汇总与对比
 * - 支持用户对三维度权重进行调整，生成更直观的综合建议
 * - 以更丰富的样式呈现总结/对比，让文字内容更生动形象
 * 
 * 交互说明：
 * - 三个滑杆用于调整行业、政策、题材三个维度的权重（0-100）
 * - 组件内部有示例分值，综合评分会随权重变化动态更新
 * 
 * 返回值：
 * - JSX.Element 综合总结卡片
 */
export const SummaryComparisonBoard: React.FC = () => {
  const [weights, setWeights] = useState({
    industry: 40,
    policy: 35,
    theme: 25
  });

  /**
   * 更新权重值
   * @param key 权重键
   * @param value 新值数组（0-100）
   * @returns void
   */
  const updateWeight = (key: keyof typeof weights, value: number[]) => {
    setWeights(prev => ({ ...prev, [key]: value[0] }));
  };

  /**
   * 示例分值来源说明：
   * - 行业轮动：来自盈利周期/估值分位/资金面的加权示例（约 68）
   * - 政策信号：基于确定性/持续性加权后的推荐度示例（约 72）
   * - 题材生命周期：当前阶段为爆发期时的参与适配度示例（约 64）
   */
  const sampleScores = {
    industryRotation: 68,
    policyRecommendation: 72,
    themeParticipation: 64
  };

  /**
   * 计算综合评分
   * @returns 综合评分（0-100）
   */
  const combinedScore = useMemo(() => {
    const wSum = weights.industry + weights.policy + weights.theme || 1;
    const wi = weights.industry / wSum;
    const wp = weights.policy / wSum;
    const wt = weights.theme / wSum;
    const score = sampleScores.industryRotation * wi + sampleScores.policyRecommendation * wp + sampleScores.themeParticipation * wt;
    return Math.round(score);
  }, [weights]);

  /**
   * 综合建议文案
   * @returns 文案与图标
   */
  const suggestion = useMemo(() => {
    const s = combinedScore;
    if (s >= 75) return { text: '综合建议：主线参与（分批、纪律化）', icon: <CheckCircle className="w-4 h-4 text-emerald-600" /> };
    if (s >= 55) return { text: '综合建议：观察为主，轻仓试错', icon: <CheckCircle className="w-4 h-4 text-cyan-600" /> };
    return { text: '综合建议：保守观望，等待更多落地', icon: <AlertTriangle className="w-4 h-4 text-orange-600" /> };
  }, [combinedScore]);

  /**
   * 渲染权重调整项
   * @param label 标签名
   * @param key 权重键
   * @param icon 图标
   * @returns JSX.Element
   */
  const renderWeight = (label: string, key: keyof typeof weights, icon: React.ReactNode) => {
    const value = weights[key];
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon}
            <span className="text-sm font-medium">{label}</span>
          </div>
          <Badge variant="outline" className="text-xs">{value}</Badge>
        </div>
        <Slider value={[value]} onValueChange={(v) => updateWeight(key, v)} min={0} max={100} step={1} />
      </div>
    );
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-primary" />
            <CardTitle>综合对比总结板</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">综合评分：{combinedScore}</Badge>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">行业 × 政策 × 题材三维度加权对比，生成直观结论。</div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 权重调整区 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {renderWeight('行业维度权重', 'industry', <LayoutDashboard className="w-4 h-4 text-primary" />)}
          {renderWeight('政策维度权重', 'policy', <FileText className="w-4 h-4 text-primary" />)}
          {renderWeight('题材维度权重', 'theme', <Activity className="w-4 h-4 text-primary" />)}
        </div>

        {/* 三维快照区 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-semibold">行业轮动强度</span>
              </div>
              <Badge variant="outline" className="text-xs">{sampleScores.industryRotation}</Badge>
            </div>
            <Progress value={sampleScores.industryRotation} className="h-2" />
            <div className="text-xs text-muted-foreground">盈利周期×估值分位×资金面形成的综合示例分。</div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span className="text-sm font-semibold">政策推荐度</span>
              </div>
              <Badge variant="outline" className="text-xs">{sampleScores.policyRecommendation}</Badge>
            </div>
            <Progress value={sampleScores.policyRecommendation} className="h-2" />
            <div className="text-xs text-muted-foreground">确定性与持续性加权后的参与建议示例分。</div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-semibold">题材参与适配度</span>
              </div>
              <Badge variant="outline" className="text-xs">{sampleScores.themeParticipation}</Badge>
            </div>
            <Progress value={sampleScores.themeParticipation} className="h-2" />
            <div className="text-xs text-muted-foreground">基于阶段（如爆发期）的参与与风险适配示例分。</div>
          </div>
        </div>

        <Separator />

        {/* 综合建议与对比结论 */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm">
            {suggestion.icon}
            <span>{suggestion.text}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="font-medium mb-1">总结</div>
              <p className="text-muted-foreground">三维线索综合，避免单指标判断；权重可调以匹配实际语境。</p>
            </div>
            <div>
              <div className="font-medium mb-1">对比</div>
              <p className="text-muted-foreground">横向比较强弱，突出当前主导因素与次要辅助线索。</p>
            </div>
            <div>
              <div className="font-medium mb-1">提示</div>
              <p className="text-muted-foreground">为学习示例分，不构成投资建议；需结合真实数据与调研。</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SummaryComparisonBoard;
