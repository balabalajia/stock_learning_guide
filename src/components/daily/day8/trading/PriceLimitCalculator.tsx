import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

/**
 * 计算结果接口
 * 定义涨跌停价格计算的结果数据结构
 */
interface CalculationResult {
  upLimit: number;      // 涨停价
  downLimit: number;    // 跌停价
  percentage: number;   // 涨跌停比例
  marketType: string;   // 市场板块类型
}

/**
 * 涨跌停价格计算器组件
 * 根据前收盘价和市场板块类型计算涨跌停价格
 * 
 * @returns {JSX.Element} 价格计算器组件
 */
export const PriceLimitCalculator = () => {
  // 前收盘价输入状态
  const [prevPrice, setPrevPrice] = useState<string>('');
  // 市场板块类型选择状态
  const [marketType, setMarketType] = useState<'main' | 'growth' | 'star' | 'st'>('main');
  // 计算结果状态
  const [result, setResult] = useState<CalculationResult | null>(null);

  /**
   * 市场板块类型配置
   * 定义不同板块的涨跌停比例和股票代码范围
   */
  const marketTypes = {
    main: { name: '主板', percentage: 10, codes: '600/601/603/605/000/001/002' },
    growth: { name: '创业板', percentage: 20, codes: '300/301' },
    star: { name: '科创板', percentage: 20, codes: '688' },
    st: { name: 'ST股票', percentage: 5, codes: 'ST/*ST' }
  };

  /**
   * 计算涨跌停价格
   * 根据前收盘价和选择的市场板块计算涨跌停价格
   */
  const calculate = () => {
    const price = parseFloat(prevPrice);
    if (!price || price <= 0) return;

    const percentage = marketTypes[marketType].percentage;
    // 使用四舍五入规则计算涨跌停价格
    const upLimit = Math.round(price * (1 + percentage / 100) * 100) / 100;
    const downLimit = Math.round(price * (1 - percentage / 100) * 100) / 100;

    setResult({
      upLimit,
      downLimit,
      percentage,
      marketType: marketTypes[marketType].name
    });
  };

  return (
    <Card className="shadow-elegant hover:shadow-glow transition-all duration-500">
      <CardHeader>
        <CardTitle className="text-primary">涨跌停价格计算器</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {/* 前收盘价输入 */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              前收盘价（元）
            </label>
            <Input
              type="number"
              placeholder="输入前收盘价"
              value={prevPrice}
              onChange={(e) => setPrevPrice(e.target.value)}
              className="text-lg"
            />
          </div>

          {/* 市场板块选择 */}
          <div>
            <label className="text-sm font-medium text-foreground mb-3 block">
              选择市场板块
            </label>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(marketTypes).map(([key, value]) => (
                <Button
                  key={key}
                  variant={marketType === key ? "default" : "outline"}
                  onClick={() => setMarketType(key as any)}
                  className="h-auto p-4 flex flex-col items-start"
                >
                  <div className="font-medium">{value.name}</div>
                  <div className="text-xs text-foreground/70 mt-1">
                    ±{value.percentage}%
                  </div>
                  <div className="text-xs text-foreground/70">
                    {value.codes}
                  </div>
                </Button>
              ))}
            </div>
          </div>

          {/* 计算按钮 */}
          <Button 
            onClick={calculate} 
            className="w-full bg-gradient-primary hover:opacity-90 transition-opacity text-white font-medium"
            disabled={!prevPrice}
          >
            计算涨跌停价格
          </Button>
        </div>

        {/* 计算结果显示 */}
        {result && (
          <div className="bg-gradient-subtle rounded-lg p-6 space-y-4">
            <div className="text-center">
              <Badge variant="secondary" className="mb-4">
                {result.marketType} ±{result.percentage}%
              </Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* 涨停价显示 */}
              <div className="text-center p-4 bg-success/10 rounded-lg border border-success/20">
                <div className="text-sm text-foreground/80 mb-1">涨停价</div>
                <div className="text-2xl font-bold text-success">
                  ¥{result.upLimit.toFixed(2)}
                </div>
              </div>
              
              {/* 跌停价显示 */}
              <div className="text-center p-4 bg-danger/10 rounded-lg border border-danger/20">
                <div className="text-sm text-foreground/80 mb-1">跌停价</div>
                <div className="text-2xl font-bold text-danger">
                  ¥{result.downLimit.toFixed(2)}
                </div>
              </div>
            </div>

            {/* 计算公式说明 */}
            <div className="text-center text-sm text-foreground/70 mt-4">
              计算公式：涨停价 = 前收盘价 × (1 ± {result.percentage}%)，结果四舍五入到分
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};