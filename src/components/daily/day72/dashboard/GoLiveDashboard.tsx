/**
 * 实盘就绪度仪表盘组件
 *
 * 目的：
 * - 将“账户/资金/风险/规则/日志”等就绪项以可视化快照呈现，形成总结效果
 * - 支持用户填写关键参数，自动计算就绪度与提醒标签
 * - 符合项目的卡片与栅格设计规范，增强文档的直观性
 *
 * Props：无（组件内部管理表单状态）
 * 返回值：JSX.Element
 */
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, ShieldCheck, ClipboardList, LineChart, Wallet } from 'lucide-react';

/**
 * 将字符串安全转换为数字
 * @param v 输入值
 * @returns 有效数字或0
 */
function toNum(v: string): number {
  const n = parseFloat(v);
  return isNaN(n) ? 0 : n;
}

/**
 * 百分比格式化（0-100）
 * @param ratio 0-1 比例
 * @returns 百分比数值
 */
function pct(ratio: number): number {
  if (!isFinite(ratio)) return 0;
  return Math.max(0, Math.min(100, ratio * 100));
}

/**
 * GoLiveDashboard 主组件
 * 展示实盘就绪快照与输入面板
 */
export const GoLiveDashboard: React.FC = () => {
  // 账户与资金
  const [identityVerified, setIdentityVerified] = useState<string>('1'); // 1=已验证
  const [riskTestPassed, setRiskTestPassed] = useState<string>('1'); // 1=已通过
  const [availableCash, setAvailableCash] = useState<string>('50'); // 可用资金（万）
  const [maxSingleLoss, setMaxSingleLoss] = useState<string>('2'); // 单笔亏损上限（%）

  // 规则与记录
  const [entryRuleReady, setEntryRuleReady] = useState<string>('1');
  const [exitRuleReady, setExitRuleReady] = useState<string>('1');
  const [journalTemplateReady, setJournalTemplateReady] = useState<string>('1');

  /**
   * 计算就绪度与提示
   */
  const snapshot = useMemo(() => {
    const flags = [identityVerified, riskTestPassed, entryRuleReady, exitRuleReady, journalTemplateReady]
      .map((v) => Math.max(0, Math.min(1, toNum(v))));
    const readiness = flags.reduce((a, b) => a + b, 0) / flags.length; // 0-1
    const cash = Math.max(0, toNum(availableCash));
    const lossCap = Math.max(0.5, Math.min(10, toNum(maxSingleLoss))); // 0.5%-10%

    const label = readiness >= 0.85 ? '就绪度高' : readiness >= 0.65 ? '基本就绪' : '需完善';
    const advice = lossCap <= 3 ? '风险控制较严谨' : lossCap <= 5 ? '注意控制亏损阈值' : '建议下调单笔亏损上限';

    return { readiness, cash, lossCap, label, advice };
  }, [identityVerified, riskTestPassed, entryRuleReady, exitRuleReady, journalTemplateReady, availableCash, maxSingleLoss]);

  return (
    <Card className="w-full shadow-elegant">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LayoutDashboard className="h-5 w-5" />
          实盘就绪度仪表盘
          <Badge variant="outline" className="ml-2 text-xs">标签化快照</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 输入区 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>身份与风险测评</Label>
            <Tabs defaultValue="identity" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="identity">身份已验证</TabsTrigger>
                <TabsTrigger value="risk">风险测评通过</TabsTrigger>
              </TabsList>
              <TabsContent value="identity" className="space-y-2">
                <Label>身份验证状态（1/0）</Label>
                <Input value={identityVerified} onChange={(e) => setIdentityVerified(e.target.value)} />
              </TabsContent>
              <TabsContent value="risk" className="space-y-2">
                <Label>风险测评状态（1/0）</Label>
                <Input value={riskTestPassed} onChange={(e) => setRiskTestPassed(e.target.value)} />
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-2">
            <Label>资金与风控</Label>
            <div className="space-y-2">
              <div>
                <Label>可用资金（万）</Label>
                <Input value={availableCash} onChange={(e) => setAvailableCash(e.target.value)} />
              </div>
              <div>
                <Label>单笔亏损上限（%）</Label>
                <Input value={maxSingleLoss} onChange={(e) => setMaxSingleLoss(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>规则与记录</Label>
            <Tabs defaultValue="entry" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="entry">入场</TabsTrigger>
                <TabsTrigger value="exit">出场</TabsTrigger>
                <TabsTrigger value="journal">日志</TabsTrigger>
              </TabsList>
              <TabsContent value="entry" className="space-y-2">
                <Label>入场规则是否书面化（1/0）</Label>
                <Input value={entryRuleReady} onChange={(e) => setEntryRuleReady(e.target.value)} />
              </TabsContent>
              <TabsContent value="exit" className="space-y-2">
                <Label>出场规则是否书面化（1/0）</Label>
                <Input value={exitRuleReady} onChange={(e) => setExitRuleReady(e.target.value)} />
              </TabsContent>
              <TabsContent value="journal" className="space-y-2">
                <Label>日志模板是否准备好（1/0）</Label>
                <Input value={journalTemplateReady} onChange={(e) => setJournalTemplateReady(e.target.value)} />
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* 快照与标签 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-md border bg-muted/30 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="w-4 h-4 text-primary" />就绪度
            </div>
            <Progress value={pct(snapshot.readiness)} className="h-2" />
            <div className="text-xs text-muted-foreground">整体就绪：{Math.round(snapshot.readiness * 100)}%</div>
            <Badge variant="secondary" className="text-xs">{snapshot.label}</Badge>
          </div>

          <div className="p-4 rounded-md border bg-muted/30 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Wallet className="w-4 h-4 text-primary" />资金与阈值
            </div>
            <div className="text-sm">可用资金：<span className="font-semibold">{snapshot.cash.toFixed(1)}万</span></div>
            <div className="text-sm">单笔亏损上限：<span className="font-semibold">{snapshot.lossCap.toFixed(1)}%</span></div>
            <div className="text-xs text-muted-foreground">建议：{snapshot.advice}</div>
          </div>

          <div className="p-4 rounded-md border bg-muted/30 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <LineChart className="w-4 h-4 text-primary" />执行提示
            </div>
            <div className="text-sm">首日建议：<span className="font-semibold">小仓试探 + 严控回撤</span></div>
            <div className="text-xs text-muted-foreground">依据：就绪度与亏损阈值标签</div>
          </div>
        </div>

        {/* 行动清单提示 */}
        <div className="p-3 rounded-md border bg-muted/30">
          <div className="flex items-center gap-2 text-sm font-medium">
            <ClipboardList className="w-4 h-4 text-primary" />今日行动要点
          </div>
          <div className="text-xs text-muted-foreground mt-1">开盘前复核风险阈值；盘中遵守止损；收盘记录与复盘。</div>
        </div>
      </CardContent>
    </Card>
  );
};

