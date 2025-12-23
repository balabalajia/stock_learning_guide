import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Activity, Zap, AlertTriangle, CheckCircle, Timer } from 'lucide-react';

/**
 * 主题生命周期看板（第46天）
 * 
 * 创建日期：2025-11-13
 * 组件目标：
 * - 可视化题材生命周期：酝酿期 → 爆发期 → 分化期 → 退潮期
 * - 为每个阶段提供参与提示与风险规则，帮助形成纪律化操作
 * 
 * 交互说明：
 * - 通过Tabs切换阶段视图；根据阶段自动给出风险提示与参与建议
 * 
 * 返回值：
 * - JSX.Element 生命周期看板
 */
export const ThemeLifecycleBoard: React.FC = () => {
  const [stage, setStage] = useState<'brewing' | 'boom' | 'split' | 'fade'>('brewing');

  /**
   * 针对阶段生成建议与风险文案
   * @returns 提示文案对象
   */
  const info = useMemo(() => {
    switch (stage) {
      case 'brewing':
        return {
          title: '酝酿期',
          tips: [
            '关注政策与基本面线索的累积度',
            '跟踪龙头订单与指引是否出现',
            '准备观察清单与仓位计划'
          ],
          risk: ['信号未形成趋势，不宜重仓']
        };
      case 'boom':
        return {
          title: '爆发期',
          tips: [
            '量能放大、龙头走趋势；分批建仓',
            '设定止盈止损与时间止损',
            '避免情绪化追高'
          ],
          risk: ['高波动，注意仓位控制']
        };
      case 'split':
        return {
          title: '分化期',
          tips: [
            '强者恒强，弱者补跌；优选龙头',
            '减仓低质量标的，保留趋势核心',
            '密切跟踪量能与趋势破坏信号'
          ],
          risk: ['个股分化加剧，择优为先']
        };
      case 'fade':
        return {
          title: '退潮期',
          tips: [
            '量能衰减、开板增多；及时止盈',
            '不在退潮期追题材',
            '保守仓位，等待新主线'
          ],
          risk: ['趋势破坏与资金撤离风险高']
        };
    }
  }, [stage]);

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            <CardTitle>主题生命周期看板</CardTitle>
          </div>
          <Badge variant="secondary" className="text-xs">当前阶段：{info.title}</Badge>
        </div>
        <div className="mt-2 text-sm text-muted-foreground">酝酿 → 爆发 → 分化 → 退潮，纪律化参与与退出。</div>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs value={stage} onValueChange={(v) => setStage(v as typeof stage)}>
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="brewing">酝酿期</TabsTrigger>
            <TabsTrigger value="boom">爆发期</TabsTrigger>
            <TabsTrigger value="split">分化期</TabsTrigger>
            <TabsTrigger value="fade">退潮期</TabsTrigger>
          </TabsList>

          <TabsContent value="brewing" className="space-y-4">
            <div className="text-sm font-semibold flex items-center gap-2"><Timer className="w-4 h-4" />酝酿期建议</div>
            <ul className="list-disc pl-5 text-sm space-y-1">
              {info.tips.map((t, i) => (<li key={i}>{t}</li>))}
            </ul>
            <Separator />
            <div className="flex items-center gap-2 text-sm text-orange-700"><AlertTriangle className="w-4 h-4" />风险提示</div>
            <ul className="list-disc pl-5 text-xs text-muted-foreground">
              {info.risk.map((r, i) => (<li key={i}>{r}</li>))}
            </ul>
          </TabsContent>

          <TabsContent value="boom" className="space-y-4">
            <div className="text-sm font-semibold flex items-center gap-2"><Zap className="w-4 h-4" />爆发期建议</div>
            <ul className="list-disc pl-5 text-sm space-y-1">
              {info.tips.map((t, i) => (<li key={i}>{t}</li>))}
            </ul>
            <Separator />
            <div className="flex items-center gap-2 text-sm text-orange-700"><AlertTriangle className="w-4 h-4" />风险提示</div>
            <ul className="list-disc pl-5 text-xs text-muted-foreground">
              {info.risk.map((r, i) => (<li key={i}>{r}</li>))}
            </ul>
          </TabsContent>

          <TabsContent value="split" className="space-y-4">
            <div className="text-sm font-semibold flex items-center gap-2"><CheckCircle className="w-4 h-4" />分化期建议</div>
            <ul className="list-disc pl-5 text-sm space-y-1">
              {info.tips.map((t, i) => (<li key={i}>{t}</li>))}
            </ul>
            <Separator />
            <div className="flex items-center gap-2 text-sm text-orange-700"><AlertTriangle className="w-4 h-4" />风险提示</div>
            <ul className="list-disc pl-5 text-xs text-muted-foreground">
              {info.risk.map((r, i) => (<li key={i}>{r}</li>))}
            </ul>
          </TabsContent>

          <TabsContent value="fade" className="space-y-4">
            <div className="text-sm font-semibold flex items-center gap-2"><AlertTriangle className="w-4 h-4" />退潮期建议</div>
            <ul className="list-disc pl-5 text-sm space-y-1">
              {info.tips.map((t, i) => (<li key={i}>{t}</li>))}
            </ul>
            <Separator />
            <div className="flex items-center gap-2 text-sm text-orange-700"><AlertTriangle className="w-4 h-4" />风险提示</div>
            <ul className="list-disc pl-5 text-xs text-muted-foreground">
              {info.risk.map((r, i) => (<li key={i}>{r}</li>))}
            </ul>
          </TabsContent>
        </Tabs>

        <Separator />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <div className="font-medium mb-1">总结</div>
            <p className="text-muted-foreground">以阶段框架理解题材生命周期，提升参与与退出的纪律性。</p>
          </div>
          <div>
            <div className="font-medium mb-1">对比</div>
            <p className="text-muted-foreground">不同阶段策略差异明显，避免将短题材当长逻辑。</p>
          </div>
          <div>
            <div className="font-medium mb-1">提示</div>
            <p className="text-muted-foreground">结合量能与龙头趋势进行判断，严控仓位与风险。</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

