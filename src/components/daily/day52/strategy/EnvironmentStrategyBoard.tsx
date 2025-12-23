import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { BarChart3, TrendingUp, Shuffle, TrendingDown, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * EnvironmentStrategyBoard
 * 
 * 功能：
 * - 对比不同市场环境（上行/震荡/下行/极端）下的现金目标比例，支持按风险类型切换
 * - 强化“总结/对比”的视觉效果，帮助用户直观掌握环境与策略的对应关系
 * 
 * 输入参数：无（内部维护状态）
 * 返回值：JSX.Element（环境策略对比看板卡片）
 */
export const EnvironmentStrategyBoard: React.FC = () => {
  const [profile, setProfile] = useState<'conservative' | 'balanced' | 'aggressive'>('balanced');

  /**
   * 各风险类型的环境目标比例（参考文档中的建议区间）
   */
  const targets = useMemo(() => {
    const map = {
      conservative: { up: [15, 20], range: [20, 25], down: [25, 35], extreme: [40, 50] },
      balanced: { up: [5, 10], range: [10, 15], down: [15, 25], extreme: [35, 45] },
      aggressive: { up: [3, 5], range: [5, 8], down: [8, 15], extreme: [30, 40] }
    } as const;
    return map[profile];
  }, [profile]);

  /**
   * 渲染环境模块
   * @param key - 环境键
   * @param title - 标题
   * @param icon - 图标
   */
  const renderEnv = (
    key: keyof typeof targets,
    title: string,
    icon: React.ReactNode,
    hint: string
  ): JSX.Element => {
    const [min, max] = targets[key];
    const strength = max >= 30 ? 'bg-orange-500/10 border-orange-400/30' : min <= 5 ? 'bg-emerald-500/10 border-emerald-400/30' : 'bg-yellow-500/10 border-yellow-400/30';
    return (
      <div className={cn('rounded-lg border p-3 space-y-2', strength)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon}
            <span className="text-sm font-medium">{title}</span>
          </div>
          <Badge variant="outline" className="text-xs">{min}% - {max}%</Badge>
        </div>
        <div className="text-xs text-muted-foreground">{hint}</div>
      </div>
    );
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            <CardTitle>市场环境现金策略对比</CardTitle>
          </div>
          <Badge variant="outline" className="text-xs">{profile === 'conservative' ? '保守型' : profile === 'balanced' ? '稳健型' : '积极型'}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 风险类型切换 */}
        <div className="flex items-center gap-2">
          {(['conservative', 'balanced', 'aggressive'] as const).map((p) => (
            <button
              key={p}
              onClick={() => setProfile(p)}
              className={cn(
                'px-3 py-1.5 rounded-md border text-sm transition-colors',
                profile === p ? 'bg-primary/10 border-primary text-primary' : 'bg-transparent hover:bg-muted border-border text-foreground'
              )}
            >
              {p === 'conservative' ? '保守型' : p === 'balanced' ? '稳健型' : '积极型'}
            </button>
          ))}
        </div>

        <Separator />

        {/* 环境模块网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderEnv('up', '强势上行', <TrendingUp className="w-4 h-4 text-emerald-600" />, '降低至区间下沿，保持最小安全垫')}
          {renderEnv('range', '震荡整理', <Shuffle className="w-4 h-4 text-yellow-600" />, '维持在区间中位，灵活分批与试错')}
          {renderEnv('down', '明显下行', <TrendingDown className="w-4 h-4 text-orange-600" />, '提升至区间上沿，分批减仓形成保护')}
          {renderEnv('extreme', '极端环境', <AlertTriangle className="w-4 h-4 text-red-600" />, '可临时突破上限，快速提升现金比例')}
        </div>

        <Separator />
        <div className="text-sm space-y-1">
          <div className="font-medium">总结</div>
          <p className="text-muted-foreground">“环境→目标比例”的结构化映射，帮助在不同阶段保持纪律化现金管理；必要时设置恢复机制。</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default EnvironmentStrategyBoard;
