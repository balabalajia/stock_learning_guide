import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, AlertTriangle, Info } from 'lucide-react';

/**
 * 市场板块数据配置
 * 定义不同市场板块的涨跌停限制、交易所、股票代码等信息
 */
const boardsData = [
  {
    name: '主板',
    limit: '±10%',
    exchanges: ['上海证券交易所', '深圳证券交易所'],
    codes: ['600', '601', '603', '605', '000', '001', '002'],
    riskLevel: 'medium',
    description: '成熟稳定的主要交易板块',
    features: ['波动相对稳定', '适合稳健投资', '风险相对较低']
  },
  {
    name: '创业板',
    limit: '±20%',
    exchanges: ['深圳证券交易所'],
    codes: ['300', '301'],
    riskLevel: 'high',
    description: '创新型企业聚集地',
    features: ['波动剧烈', '成长性强', '风险收益并存'],
    since: '2020年8月24日起实施'
  },
  {
    name: '科创板',
    limit: '±20%',
    exchanges: ['上海证券交易所'],
    codes: ['688'],
    riskLevel: 'high',
    description: '科技创新企业专板',
    features: ['前5日无涨跌停', '波动较大', '准入门槛高'],
    since: '2019年7月22日起实施'
  },
  {
    name: 'ST股票',
    limit: '±5%',
    exchanges: ['沪深交易所'],
    codes: ['ST', '*ST'],
    riskLevel: 'extreme',
    description: '特别处理股票',
    features: ['退市风险', '业绩亏损', '投机性强'],
    warning: '连续亏损企业，存在退市风险'
  }
];

/**
 * 根据风险等级获取对应的颜色类名
 * 
 * @param {string} level - 风险等级
 * @returns {string} 对应的CSS颜色类名
 */
const getRiskColor = (level: string) => {
  switch (level) {
    case 'medium': return 'text-warning';
    case 'high': return 'text-danger';
    case 'extreme': return 'text-red-600';
    default: return 'text-success';
  }
};

/**
 * 根据风险等级获取对应的徽章样式
 * 
 * @param {string} level - 风险等级
 * @returns {object} 包含variant和text的徽章配置对象
 */
const getRiskBadge = (level: string) => {
  switch (level) {
    case 'medium': return { variant: 'secondary' as const, text: '中等风险' };
    case 'high': return { variant: 'destructive' as const, text: '高风险' };
    case 'extreme': return { variant: 'destructive' as const, text: '极高风险' };
    default: return { variant: 'secondary' as const, text: '低风险' };
  }
};

/**
 * 市场板块概览组件
 * 展示不同市场板块的涨跌停限制、风险等级、交易规则等信息
 * 
 * @returns {JSX.Element} 市场板块概览组件
 */
export const MarketBoardsOverview = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {boardsData.map((board, index) => {
        const riskBadge = getRiskBadge(board.riskLevel);
        
        return (
          <Card 
            key={index} 
            className="shadow-elegant hover:shadow-glow transition-all duration-500 group"
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-bold">{board.name}</CardTitle>
                <div className="flex items-center gap-2">
                  {/* 涨跌停限制徽章 */}
                  <Badge className="text-lg font-bold px-3 py-1 bg-gradient-primary">
                    {board.limit}
                  </Badge>
                  {/* 风险等级徽章 */}
                  <Badge variant={riskBadge.variant}>
                    {riskBadge.text}
                  </Badge>
                </div>
              </div>
              <p className="text-muted-foreground">{board.description}</p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* 交易所信息 */}
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-2">交易所</h4>
                <div className="flex flex-wrap gap-2">
                  {board.exchanges.map((exchange, idx) => (
                    <Badge key={idx} variant="outline">{exchange}</Badge>
                  ))}
                </div>
              </div>

              {/* 股票代码范围 */}
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-2">股票代码</h4>
                <div className="flex flex-wrap gap-2">
                  {board.codes.map((code, idx) => (
                    <Badge key={idx} variant="secondary" className="font-mono">
                      {code}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* 板块特点 */}
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-2">特点</h4>
                <ul className="space-y-1">
                  {board.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm">
                      <div className={`w-2 h-2 rounded-full ${getRiskColor(board.riskLevel)} bg-current`} />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              {/* 实施时间信息（如果有） */}
              {board.since && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-accent/50 p-3 rounded-md">
                  <Info className="w-4 h-4" />
                  <span>{board.since}</span>
                </div>
              )}

              {/* 风险警告（如果有） */}
              {board.warning && (
                <div className="flex items-center gap-2 text-sm text-danger bg-danger/10 p-3 rounded-md border border-danger/20">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{board.warning}</span>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};