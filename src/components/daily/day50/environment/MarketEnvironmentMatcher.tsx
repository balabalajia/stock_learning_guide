import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { BarChart3 } from 'lucide-react';

/**
 * 市场环境-策略匹配组件
 * 
 * 将典型市场环境（牛初、熊末、震荡、快速上涨/下跌）映射至推荐的分批建仓策略与注意事项，
 * 以看板形式呈现，帮助用户快速选择适配策略。
 */
export const MarketEnvironmentMatcher: React.FC = () => {
  const rows = [
    { env: '牛市初期', feature: '趋势向上、波动较大', strategy: '金字塔', note: '小仓位起步，确认后递减加仓' },
    { env: '熊市末期', feature: '估值低位、情绪悲观', strategy: '倒金字塔', note: '严格控制初始仓位，设置止损' },
    { env: '震荡市', feature: '方向不明、区间波动', strategy: '等额 + 网格', note: '设定价格区间、固定时间或跌幅执行' },
    { env: '快速上涨', feature: '趋势明确、加速上行', strategy: '金字塔 + 适度加速', note: '避免追高、分批执行' },
    { env: '快速下跌', feature: '恐慌抛售、非理性', strategy: '暂停建仓', note: '保留现金、等待企稳信号' }
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" /> 市场环境匹配建议
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>环境</TableHead>
              <TableHead>特征</TableHead>
              <TableHead>推荐策略</TableHead>
              <TableHead>注意事项</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.env}>
                <TableCell>{r.env}</TableCell>
                <TableCell>{r.feature}</TableCell>
                <TableCell><Badge>{r.strategy}</Badge></TableCell>
                <TableCell>{r.note}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};

export default MarketEnvironmentMatcher;

