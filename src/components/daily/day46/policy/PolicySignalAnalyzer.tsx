import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { FileText, ScrollText, CheckCircle, AlertTriangle } from 'lucide-react';

/**
 * 政策信号分析器（第46天）
 * 
 * 创建日期：2025-11-13
 * 组件目标：
 * - 将“文件频次、权威程度、预算安排、订单落地”量化为确定性/持续性评分
 * - 输出参与建议，强化“以确定性与持续性为主线”的主题投资方法
 * 
 * 交互与算法说明：
 * - 四项输入均为0-100分
 * - 确定性 = 权威0.4 + 预算0.3 + 订单0.3
 * - 持续性 = 频次0.35 + 权威0.3 + 预算0.2 + 订单0.15
 * - 推荐级别基于两者加权：推荐度 = 确定性0.6 + 持续性0.4
 * 
 * 返回值：
 * - JSX.Element 政策信号分析卡片
 */
export const PolicySignalAnalyzer: React.FC = () => {
  const [inputs, setInputs] = useState({
    frequency: 60, // 文件发布频次
    authority: 70, // 权威程度（部委/国常会/权威媒体）
    budget: 55, // 预算安排或资金支持的明确度
    orders: 50 // 订单落地或业绩指引的明确度
  });

  /**
   * 更新输入值
   * @param key 键
   * @param v 数值数组
   * @returns void
   */
  const update = (key: keyof typeof inputs, v: number[]) => setInputs(prev => ({ ...prev, [key]: v[0] }));

  /**
   * 计算确定性/持续性与推荐度
   * @returns 评分对象
   */
  const scores = useMemo(() => {
    const { frequency, authority, budget, orders } = inputs;
    const certainty = Math.round(authority * 0.4 + budget * 0.3 + orders * 0.3);
    const sustainability = Math.round(frequency * 0.35 + authority * 0.3 + budget * 0.2 + orders * 0.15);
    const recommendation = Math.round(certainty * 0.6 + sustainability * 0.4);
    return { certainty, sustainability, recommendation };
  }, [inputs]);

  /**
   * 推荐文案
   * @returns 文案与图标
   */
  const suggestion = useMemo(() => {
    const r = scores.recommendation;
    if (r >= 75) return { text: '建议：主线参与（分批、纪律化）', icon: <CheckCircle className="w-4 h-4 text-emerald-600" /> };
    if (r >= 55) return { text: '建议：观察为主，轻仓试错', icon: <CheckCircle className="w-4 h-4 text-cyan-600" /> };
    return { text: '建议：保守观望，等待更多落地', icon: <AlertTriangle className="w-4 h-4 text-orange-600" /> };
  }, [scores]);

  /**
   * 渲染条目
   * @param label 标签
   * @param key 键
   * @returns JSX.Element
   */
  const renderRow = (label: string, key: keyof typeof inputs) => {
    const value = inputs[key];
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{label}</span>
          <Badge variant="outline" className="text-xs">{value}</Badge>
        </div>
        <Slider value={[value]} onValueChange={(v) => update(key, v)} min={0} max={100} step={1} />
      </div>
    );
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            <CardTitle>政策信号分析器</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">推荐度：{scores.recommendation}</Badge>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">以确定性与持续性为主线，避免无依据的主题参与。</div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="text-sm font-semibold flex items-center gap-2"><ScrollText className="w-4 h-4" />信号输入</div>
            {renderRow('文件发布频次', 'frequency')}
            {renderRow('权威程度', 'authority')}
            {renderRow('预算安排明确度', 'budget')}
            {renderRow('订单/指引落地度', 'orders')}
          </div>

          <div className="space-y-4">
            <div className="text-sm font-semibold">评分与建议</div>
            <div className="flex items-center justify-between">
              <span className="text-sm">确定性</span>
              <Badge variant="outline" className="text-xs">{scores.certainty}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">持续性</span>
              <Badge variant="outline" className="text-xs">{scores.sustainability}</Badge>
            </div>
            <Separator />
            <div className="flex items-center gap-2 text-sm">
              {suggestion.icon}
              <span>{suggestion.text}</span>
            </div>
            <div className="text-xs text-muted-foreground">建议仅作学习参考，请结合产业链调研与业绩兑现。</div>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="font-medium mb-1">总结</div>
            <p className="text-muted-foreground">将政策信号结构化量化，提升参与判断的可解释性。</p>
          </div>
          <div>
            <div className="font-medium mb-1">对比</div>
            <p className="text-muted-foreground">对比确定性与持续性，避免短刺激当长主线。</p>
          </div>
          <div>
            <div className="font-medium mb-1">提示</div>
            <p className="text-muted-foreground">严守仓位与止损纪律，关注生命周期及量能变化。</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

