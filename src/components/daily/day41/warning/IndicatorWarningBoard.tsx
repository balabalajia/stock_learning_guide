import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, CheckCircle2, Circle } from 'lucide-react';

type MetricKey = 'ocfToNet' | 'nonRecurringRatio' | 'arGrowth' | 'inventoryGrowth';

type MetricConfig = {
  key: MetricKey;
  label: string;
  suffix: string;
  threshold: { green: number; yellow: number };
};

const metrics: MetricConfig[] = [
  { key: 'ocfToNet', label: '经营现金流/净利润', suffix: '%', threshold: { green: 90, yellow: 70 } },
  { key: 'nonRecurringRatio', label: '非经常性损益占比', suffix: '%', threshold: { green: 10, yellow: 20 } },
  { key: 'arGrowth', label: '应收账款增速', suffix: '%', threshold: { green: 20, yellow: 30 } },
  { key: 'inventoryGrowth', label: '存货增速', suffix: '%', threshold: { green: 20, yellow: 30 } }
];

/**
 * 指标速查与预警组件
 * 输入关键指标数值，基于阈值判定状态（良好/关注/预警）
 * 支持经营现金匹配、非经常性占比、应收与存货增速等指标
 *
 * @returns JSX.Element 预警面板卡片
 */
export const IndicatorWarningBoard: React.FC = () => {
  const [values, setValues] = useState<Record<MetricKey, number>>({
    ocfToNet: 85,
    nonRecurringRatio: 8,
    arGrowth: 12,
    inventoryGrowth: 15
  });

  const status = useMemo(() => {
    return metrics.reduce<Record<MetricKey, 'green' | 'yellow' | 'red'>>((acc, m) => {
      const v = values[m.key] ?? 0;
      if (m.key === 'ocfToNet') {
        acc[m.key] = v >= m.threshold.green ? 'green' : v >= m.threshold.yellow ? 'yellow' : 'red';
      } else if (m.key === 'nonRecurringRatio') {
        acc[m.key] = v <= m.threshold.green ? 'green' : v <= m.threshold.yellow ? 'yellow' : 'red';
      } else {
        acc[m.key] = v <= m.threshold.green ? 'green' : v <= m.threshold.yellow ? 'yellow' : 'red';
      }
      return acc;
    }, {} as any);
  }, [values]);

  /**
   * 状态图标组件
   * 根据状态渲染对应颜色与图标
   *
   * @param s 状态值（green/yellow/red）
   * @returns JSX.Element 图标
   */
  const StatusIcon: React.FC<{ s: 'green' | 'yellow' | 'red' }> = ({ s }) => {
    if (s === 'green') return <CheckCircle2 className="h-4 w-4 text-green-600" />;
    if (s === 'yellow') return <Circle className="h-4 w-4 text-yellow-500" />;
    return <AlertTriangle className="h-4 w-4 text-red-600" />;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>指标速查与预警</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {metrics.map((m) => (
            <div key={m.key} className="p-4 rounded-lg border space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor={`metric-${m.key}`} className="font-medium">{m.label}</Label>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <StatusIcon s={status[m.key]} />
                  {status[m.key] === 'green' ? '良好' : status[m.key] === 'yellow' ? '关注' : '预警'}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  id={`metric-${m.key}`}
                  type="number"
                  value={values[m.key]}
                  onChange={(e) => setValues((prev) => ({ ...prev, [m.key]: Number(e.target.value) }))}
                />
                <span className="text-sm text-muted-foreground">{m.suffix}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
