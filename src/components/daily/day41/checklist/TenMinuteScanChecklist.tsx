import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Timer } from 'lucide-react';

type Step = {
  key: string;
  title: string;
  description: string;
};

const steps: Step[] = [
  { key: 'structure', title: '结构速览', description: '资产=负债+权益；流动性与杠杆水平' },
  { key: 'profit', title: '盈利匹配', description: '收入/毛利/费用/净利是否一致增长' },
  { key: 'cash', title: '现金质量', description: '经营现金流与净利润匹配度' },
  { key: 'nonrecurring', title: '剔除非经常', description: '扣除非经常性损益影响' },
  { key: 'risk', title: '风险雷达', description: '应收/存货异常增长、资金链压力' }
];

/**
 * 10分钟扫读清单组件
 * 以标准步骤引导快速核查财务报表关键点
 * 展示完成进度，帮助形成固定的阅读流程
 *
 * @returns JSX.Element 清单式交互卡片
 */
export const TenMinuteScanChecklist: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const progress = useMemo(() => {
    const total = steps.length;
    const done = steps.reduce((acc, s) => acc + (checked[s.key] ? 1 : 0), 0);
    return Math.round((done / total) * 100);
  }, [checked]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Timer className="h-5 w-5" /> 10分钟扫读清单
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">完成度</div>
          <Badge variant={progress === 100 ? 'default' : 'secondary'}>{progress}%</Badge>
        </div>
        <Separator />
        <div className="space-y-4">
          {steps.map((s) => (
            <div key={s.key} className="flex items-start justify-between gap-4 p-3 rounded-lg border">
              <div>
                <div className="font-medium">{s.title}</div>
                <div className="text-sm text-muted-foreground">{s.description}</div>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor={`switch-${s.key}`} className="text-sm">完成</Label>
                <Switch
                  id={`switch-${s.key}`}
                  checked={!!checked[s.key]}
                  onCheckedChange={(v) => setChecked((prev) => ({ ...prev, [s.key]: v }))}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
