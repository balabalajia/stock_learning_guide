import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TrendingUp, TrendingDown, Shield, AlertCircle, Target, Clock } from 'lucide-react';

/**
 * 涨跌停策略数据配置
 * 定义涨停板和跌停板的交易策略和风险控制方法
 */
const strategiesData = {
  upLimit: {
    title: '涨停板策略',
    icon: TrendingUp,
    color: 'success',
    strategies: [
      {
        title: '追涨停技巧',
        points: [
          '关注集合竞价异动股票',
          '选择放量涨停的股票',
          '在涨停前1-2分钟委托',
          '以涨停价委托确保成交'
        ],
        tips: '越早涨停越好，成交量放大更可靠'
      },
      {
        title: '风险控制',
        points: [
          '设定止损位（5-8%）',
          '不追高位涨停',
          '控制单只股票仓位',
          '及时获利了结'
        ],
        tips: '风险控制是投资成功的关键'
      }
    ]
  },
  downLimit: {
    title: '跌停板策略',
    icon: TrendingDown,
    color: 'danger',
    strategies: [
      {
        title: '跌停避险',
        points: [
          '识别重大利空消息',
          '技术面破位信号',
          '坚决止损不犹豫',
          '以跌停价委托卖出'
        ],
        tips: '保护剩余资金比抄底更重要'
      },
      {
        title: '抄底时机',
        points: [
          '基本面无根本恶化',
          '估值明显偏低',
          '跌停板有打开迹象',
          '成交量开始放大'
        ],
        tips: '分批建仓，等待完全打开'
      }
    ]
  }
};

/**
 * 不同板块的交易策略配置
 * 定义各市场板块的特点、投资建议和风险等级
 */
const boardStrategies = [
  {
    name: '主板策略',
    features: ['波动稳定 (±10%)', '适合稳健投资', '中长期持有'],
    advice: '重点关注基本面，适合价值投资',
    riskLevel: '中等'
  },
  {
    name: '创业板/科创板策略',
    features: ['波动剧烈 (±20%)', '高风险高收益', '快进快出'],
    advice: '严格控制仓位，适合经验丰富投资者',
    riskLevel: '较高'
  },
  {
    name: 'ST股票策略',
    features: ['波动较小 (±5%)', '退市风险高', '投机性强'],
    advice: '新手避免参与，仓位控制在5%以内',
    riskLevel: '极高'
  }
];

/**
 * 交易策略组件
 * 展示涨跌停板的交易策略和不同板块的投资建议
 * 
 * @returns {JSX.Element} 交易策略展示组件
 */
export const TradingStrategies = () => {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="limit-strategies" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="limit-strategies">涨跌停策略</TabsTrigger>
          <TabsTrigger value="board-strategies">板块策略</TabsTrigger>
        </TabsList>
        
        {/* 涨跌停策略标签页 */}
        <TabsContent value="limit-strategies" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(strategiesData).map(([key, data]) => {
              const IconComponent = data.icon;
              return (
                <Card key={key} className="shadow-elegant hover:shadow-glow transition-all duration-500">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg bg-${data.color}/10`}>
                        <IconComponent className={`w-5 h-5 text-${data.color}`} />
                      </div>
                      {data.title}
                    </CardTitle>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    {data.strategies.map((strategy, idx) => (
                      <div key={idx} className="space-y-3">
                        {/* 策略标题 */}
                        <h4 className="font-medium flex items-center gap-2">
                          <Target className="w-4 h-4 text-primary" />
                          {strategy.title}
                        </h4>
                        
                        {/* 策略要点列表 */}
                        <ul className="space-y-2 ml-6">
                          {strategy.points.map((point, pointIdx) => (
                            <li key={pointIdx} className="flex items-start gap-2 text-sm">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                              {point}
                            </li>
                          ))}
                        </ul>
                        
                        {/* 策略提示 */}
                        <div className="bg-accent/30 p-3 rounded-md border-l-4 border-accent">
                          <div className="flex items-center gap-2 text-sm text-accent-foreground">
                            <AlertCircle className="w-4 h-4" />
                            <span className="font-medium">提示：</span>
                            {strategy.tips}
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
        
        {/* 板块策略标签页 */}
        <TabsContent value="board-strategies" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {boardStrategies.map((board, idx) => (
              <Card key={idx} className="shadow-elegant hover:shadow-glow transition-all duration-500">
                <CardHeader>
                  <CardTitle className="text-lg">{board.name}</CardTitle>
                  {/* 风险等级徽章 */}
                  <Badge 
                    variant={
                      board.riskLevel === '中等' ? 'secondary' : 
                      board.riskLevel === '较高' ? 'destructive' : 'destructive'
                    }
                    className="w-fit"
                  >
                    {board.riskLevel}风险
                  </Badge>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  {/* 板块特点 */}
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-2">特点</h4>
                    <ul className="space-y-1">
                      {board.features.map((feature, featureIdx) => (
                        <li key={featureIdx} className="flex items-center gap-2 text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {/* 投资建议 */}
                  <div className="bg-gradient-subtle p-3 rounded-md">
                    <div className="flex items-start gap-2 text-sm">
                      <Shield className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{board.advice}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};