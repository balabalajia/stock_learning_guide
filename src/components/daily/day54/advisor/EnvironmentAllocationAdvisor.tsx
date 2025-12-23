import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { BarChart3, TrendingUp, TrendingDown, Activity } from 'lucide-react';

/**
 * 市场环境匹配的仓位建议（EnvironmentAllocationAdvisor）
 * 
 * 功能：
 * - 选择当前市场环境（牛初/熊末/震荡/加速），给出推荐的整体仓位范围与要点提示
 * - 以卡片分区与徽章标签呈现，总结/对比不同环境下的注意事项
 * 
 * 参数：无
 * 返回：JSX.Element 市场环境仓位建议视图
 */
export const EnvironmentAllocationAdvisor: React.FC = () => {
  type EnvKey = 'bull-early' | 'bear-late' | 'range-bound' | 'momentum-accel';
  const [env, setEnv] = useState<EnvKey>('range-bound');

  const envData = useMemo(() => {
    const map: Record<EnvKey, {
      title: string;
      icon: React.ReactNode;
      allocation: string;
      tags: string[];
      notes: string[];
    }> = {
      'bull-early': {
        title: '牛市初期',
        icon: <TrendingUp className="w-4 h-4 text-green-600" />,
        allocation: '股票 60%-75% / 现金 25%-40%',
        tags: ['趋势形成', '基本面改善', '估值修复'],
        notes: ['关注龙头与高确定性成长', '分批加仓，避免追涨', '回撤控制在计划范围']
      },
      'bear-late': {
        title: '熊市末期',
        icon: <TrendingDown className="w-4 h-4 text-red-600" />,
        allocation: '股票 40%-55% / 现金 45%-60%',
        tags: ['估值低位', '情绪极冷', '流动性边际改善'],
        notes: ['从试探仓位开始', '优先核心标的', '严格止损']
      },
      'range-bound': {
        title: '震荡区间',
        icon: <Activity className="w-4 h-4 text-amber-600" />,
        allocation: '股票 45%-60% / 现金 40%-55%',
        tags: ['区间套利', '板块轮动', '节奏为王'],
        notes: ['多用分批与分散', '快进快出，守纪律', '避免满仓与过度集中']
      },
      'momentum-accel': {
        title: '动量加速',
        icon: <TrendingUp className="w-4 h-4 text-primary" />,
        allocation: '股票 65%-85% / 现金 15%-35%',
        tags: ['强势延续', '成交放量', '预期上修'],
        notes: ['跟随强趋势', '逢回调加仓', '及时锁定收益']
      }
    };
    return map[env];
  }, [env]);

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          市场环境仓位建议
          <Badge variant="outline" className="ml-2">环境匹配</Badge>
        </CardTitle>
        <p className="text-sm text-muted-foreground">根据市场环境选择合适的总体仓位范围与执行要点</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 环境选择 */}
        <div className="grid md:grid-cols-4 gap-3">
          {(['bull-early', 'bear-late', 'range-bound', 'momentum-accel'] as EnvKey[]).map((key) => (
            <button
              key={key}
              className={`p-3 border rounded-lg text-left transition-colors ${env === key ? 'bg-primary/10 border-primary/30' : ''}`}
              onClick={() => setEnv(key)}
            >
              <div className="flex items-center gap-2">
                {key === 'bull-early' && <TrendingUp className="w-4 h-4 text-green-600" />}
                {key === 'bear-late' && <TrendingDown className="w-4 h-4 text-red-600" />}
                {key === 'range-bound' && <Activity className="w-4 h-4 text-amber-600" />}
                {key === 'momentum-accel' && <TrendingUp className="w-4 h-4 text-primary" />}
                <span className="text-sm font-medium">
                  {key === 'bull-early' ? '牛市初期' : key === 'bear-late' ? '熊市末期' : key === 'range-bound' ? '震荡区间' : '动量加速'}
                </span>
              </div>
            </button>
          ))}
        </div>

        <Separator />

        {/* 建议卡片 */}
        <div className="p-4 border rounded-lg space-y-3">
          <div className="flex items-center gap-2">
            {envData.icon}
            <span className="font-medium">{envData.title}</span>
            <Badge variant="outline" className="ml-auto">推荐：{envData.allocation}</Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            {envData.tags.map((t, i) => (
              <Badge key={i} variant="outline">{t}</Badge>
            ))}
          </div>
          <ul className="text-sm text-muted-foreground grid md:grid-cols-3 gap-2">
            {envData.notes.map((n, i) => (
              <li key={i} className="p-2 rounded border bg-muted/30">• {n}</li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

