import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { PieChart, Gauge, Calculator, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * CashManagementDashboard
 * 
 * 功能：
 * - 以“现金区间 + 风险偏好 + 动态建议”的方式，直观呈现第52天文档的核心要点
 * - 用户通过选择风险偏好与设置基础区间上下限，获取建议现金比例与提示标签
 * 
 * 输入参数：无（内部维护状态）
 * 返回值：JSX.Element（用于在详情页 Tab 中展示的仪表盘卡片）
 * 
 * 设计思路：
 * - 采用两段滑杆设定基础区间（下限/上限），用单选风险偏好影响建议比例
 * - 以徽章显示建议现金比例与提示标签，卡片内提供简要总结与解释
 */
export const CashManagementDashboard: React.FC = () => {
  const [risk, setRisk] = useState<'conservative' | 'balanced' | 'aggressive'>('balanced');
  const [lower, setLower] = useState<number>(10); // 基础下限（%）
  const [upper, setUpper] = useState<number>(20); // 基础上限（%）

  /**
   * 更新基础区间下限
   * @param v - 滑杆值数组（取第一个）
   * @returns void
   */
  const updateLower = (v: number[]): void => {
    const val = Math.max(0, Math.min(100, v[0] ?? 0));
    setLower(val > upper ? upper : val);
  };

  /**
   * 更新基础区间上限
   * @param v - 滑杆值数组（取第一个）
   * @returns void
   */
  const updateUpper = (v: number[]): void => {
    const val = Math.max(lower, Math.min(100, v[0] ?? lower));
    setUpper(val);
  };

  /**
   * 根据风险偏好生成建议现金比例（落在基础区间内的代表值）
   * @returns 建议现金比例（整数百分比）
   */
  const suggested = useMemo(() => {
    const range = upper - lower || 1;
    const weight = risk === 'conservative' ? 0.8 : risk === 'balanced' ? 0.5 : 0.2;
    return Math.round(lower + range * weight);
  }, [risk, lower, upper]);

  /**
   * 根据建议比例返回提示徽章样式与文案
   * @returns 提示对象（text/className）
   */
  const tipBadge = useMemo(() => {
    if (suggested >= (upper - (upper - lower) * 0.2)) {
      return { text: '偏保护', className: 'bg-cyan-600/15 text-cyan-700 border-cyan-500/30' };
    }
    if (suggested <= (lower + (upper - lower) * 0.2)) {
      return { text: '偏效率', className: 'bg-emerald-600/15 text-emerald-700 border-emerald-500/30' };
    }
    return { text: '平衡', className: 'bg-yellow-600/15 text-yellow-700 border-yellow-500/30' };
  }, [suggested, lower, upper]);

  /**
   * 渲染风险偏好选择按钮组
   * @returns JSX.Element
   */
  const renderRiskPicker = (): JSX.Element => {
    const items: { key: typeof risk; label: string }[] = [
      { key: 'conservative', label: '保守型' },
      { key: 'balanced', label: '稳健型' },
      { key: 'aggressive', label: '积极型' }
    ];
    return (
      <div className="flex items-center gap-2">
        {items.map((it) => (
          <button
            key={it.key}
            onClick={() => setRisk(it.key)}
            className={cn(
              'px-3 py-1.5 rounded-md border text-sm transition-colors',
              risk === it.key ? 'bg-primary/10 border-primary text-primary' : 'bg-transparent hover:bg-muted border-border text-foreground'
            )}
          >
            {it.label}
          </button>
        ))}
      </div>
    );
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PieChart className="w-5 h-5 text-primary" />
            <CardTitle>现金管理仪表盘</CardTitle>
          </div>
          <Badge variant="outline" className={cn('text-xs border', tipBadge.className)}>
            建议现金比例：{suggested}% · {tipBadge.text}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 基础区间设置 */}
          <div className="space-y-4">
            <div className="text-sm font-semibold flex items-center gap-2"><Gauge className="w-4 h-4 text-emerald-600" />基础现金区间</div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">下限</span>
                <Badge variant="outline" className="text-xs">{lower}%</Badge>
              </div>
              <Slider value={[lower]} onValueChange={updateLower} min={0} max={50} step={1} />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">上限</span>
                <Badge variant="outline" className="text-xs">{upper}%</Badge>
              </div>
              <Slider value={[upper]} onValueChange={updateUpper} min={lower} max={50} step={1} />
            </div>
            <div className={cn('rounded-md border p-2 text-xs bg-accent-light/10')}>
              建议在个人偏好的合理区间内动态调整，并配合月度/季度再平衡。
            </div>
          </div>

          {/* 风险偏好选择与总结 */}
          <div className="space-y-4">
            <div className="text-sm font-semibold flex items-center gap-2"><Target className="w-4 h-4 text-cyan-600" />风险偏好</div>
            {renderRiskPicker()}
            <Separator />
            <div className="space-y-2 text-sm">
              <div className="font-medium">总结</div>
              <p className="text-muted-foreground">保守型倾向区间上沿、积极型倾向区间下沿，稳健型取中位。通过“区间 + 风险偏好”动态生成建议比例。</p>
              <div className="font-medium mt-2">提示</div>
              <p className="text-muted-foreground">保持最低比例现金应对突发波动，避免满仓；在高风险阶段提高现金比例，形成保护。</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* 机会成本快速估算（迷你版） */}
        <MiniOpportunityCost suggested={suggested} />
      </CardContent>
    </Card>
  );
};

/**
 * MiniOpportunityCost
 * 
 * 功能：
 * - 在仪表盘底部提供一个简化的机会成本估算区域，帮助用户建立量化直觉
 * 
 * 输入参数：
 * - suggested: number 建议现金比例（用于示例提示，不参与计算）
 * 返回值：JSX.Element
 */
function MiniOpportunityCost({ suggested }: { suggested: number }): JSX.Element {
  const [cash, setCash] = useState<number>(100000);
  const [marketReturn, setMarketReturn] = useState<number>(10);

  /**
   * 计算机会成本：金额 × 收益率
   * @returns 机会成本金额（元）
   */
  const cost = useMemo(() => Math.round(cash * (marketReturn / 100)), [cash, marketReturn]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
      <div className="space-y-2">
        <div className="flex items-center justify-between"><span>现金金额（元）</span><Badge variant="outline">{cash.toLocaleString()}</Badge></div>
        <Slider value={[cash]} onValueChange={(v) => setCash(Math.max(0, v[0] ?? 0))} min={0} max={1000000} step={10000} />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between"><span>市场涨幅（%）</span><Badge variant="outline">{marketReturn}%</Badge></div>
        <Slider value={[marketReturn]} onValueChange={(v) => setMarketReturn(Math.max(0, Math.min(100, v[0] ?? 0)))} min={0} max={100} step={1} />
      </div>
      <div className="space-y-2">
        <div className="flex items-center gap-2 font-medium"><Calculator className="w-4 h-4 text-primary" />机会成本估算</div>
        <div className="rounded-md border p-2">
          <div>≈ <span className="font-semibold">{cost.toLocaleString()}</span> 元</div>
          <div className="text-muted-foreground text-xs">建议现金比例参考：{suggested}%</div>
        </div>
      </div>
    </div>
  );
}

export default CashManagementDashboard;
