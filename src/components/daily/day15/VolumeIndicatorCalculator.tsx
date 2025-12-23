import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Calculator, TrendingUp, BarChart3 } from 'lucide-react';

/**
 * 成交量指标计算结果接口
 */
interface VolumeIndicatorResult {
  turnoverRate: number;
  volumeRatio: number;
  averagePrice: number;
  turnoverLevel: string;
  volumeRatioLevel: string;
  analysis: string;
}

/**
 * 成交量指标计算器组件
 * 提供换手率、量比等核心指标的交互式计算功能
 * 帮助用户理解成交量相关指标的计算方法和分析意义
 * 
 * @returns {JSX.Element} 成交量指标计算器组件
 */
export const VolumeIndicatorCalculator: React.FC = () => {
  // 输入数据状态
  const [inputData, setInputData] = useState({
    volume: '',           // 当日成交量（万股）
    circulatingShares: '', // 流通股本（万股）
    turnover: '',         // 当日成交额（万元）
    avgVolume: ''         // 前期平均成交量（万股）
  });

  // 计算结果状态
  const [result, setResult] = useState<VolumeIndicatorResult | null>(null);
  
  // 错误信息状态
  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * 验证输入数据的有效性
   * @param data - 输入数据对象
   * @returns 验证错误信息对象
   */
  const validateInput = useCallback((data: typeof inputData): Record<string, string> => {
    const newErrors: Record<string, string> = {};

    // 验证成交量
    if (!data.volume || isNaN(Number(data.volume)) || Number(data.volume) <= 0) {
      newErrors.volume = '请输入有效的成交量（大于0）';
    }

    // 验证流通股本
    if (!data.circulatingShares || isNaN(Number(data.circulatingShares)) || Number(data.circulatingShares) <= 0) {
      newErrors.circulatingShares = '请输入有效的流通股本（大于0）';
    }

    // 验证成交额
    if (!data.turnover || isNaN(Number(data.turnover)) || Number(data.turnover) <= 0) {
      newErrors.turnover = '请输入有效的成交额（大于0）';
    }

    // 验证前期平均成交量
    if (!data.avgVolume || isNaN(Number(data.avgVolume)) || Number(data.avgVolume) <= 0) {
      newErrors.avgVolume = '请输入有效的前期平均成交量（大于0）';
    }

    return newErrors;
  }, []);

  /**
   * 根据换手率判断活跃程度等级
   * @param turnoverRate - 换手率百分比
   * @returns 活跃程度等级描述
   */
  const getTurnoverLevel = useCallback((turnoverRate: number): string => {
    if (turnoverRate < 1) return '极低换手率';
    if (turnoverRate < 3) return '低换手率';
    if (turnoverRate < 7) return '正常换手率';
    if (turnoverRate < 15) return '高换手率';
    return '极高换手率';
  }, []);

  /**
   * 根据量比判断成交量水平
   * @param volumeRatio - 量比数值
   * @returns 成交量水平描述
   */
  const getVolumeRatioLevel = useCallback((volumeRatio: number): string => {
    if (volumeRatio < 0.5) return '成交量极度萎缩';
    if (volumeRatio < 1.0) return '成交量低于平均';
    if (volumeRatio < 2.0) return '成交量正常';
    if (volumeRatio < 5.0) return '成交量明显放大';
    return '成交量异常放大';
  }, []);

  /**
   * 生成综合分析结果
   * @param turnoverRate - 换手率
   * @param volumeRatio - 量比
   * @returns 综合分析文本
   */
  const generateAnalysis = useCallback((turnoverRate: number, volumeRatio: number): string => {
    let analysis = '';

    // 换手率分析
    if (turnoverRate < 1) {
      analysis += '市场关注度很低，交易不活跃。';
    } else if (turnoverRate < 3) {
      analysis += '交易相对清淡，适合长期投资者持有。';
    } else if (turnoverRate < 7) {
      analysis += '交易活跃度适中，股票流动性较好。';
    } else if (turnoverRate < 15) {
      analysis += '交易非常活跃，市场关注度很高。';
    } else {
      analysis += '交易极度活跃，可能存在炒作行为，需要警惕风险。';
    }

    analysis += ' ';

    // 量比分析
    if (volumeRatio < 0.5) {
      analysis += '成交量极度萎缩，可能是变盘前的宁静。';
    } else if (volumeRatio < 1.0) {
      analysis += '成交量低于平均水平，延续原有趋势概率大。';
    } else if (volumeRatio < 2.0) {
      analysis += '成交量正常，是比较健康的量能水平。';
    } else if (volumeRatio < 5.0) {
      analysis += '成交量明显放大，可能有重要消息刺激。';
    } else {
      analysis += '成交量异常放大，可能存在突发事件，需要高度关注。';
    }

    return analysis;
  }, []);

  /**
   * 执行成交量指标计算
   * 计算换手率、量比、平均价格等指标
   */
  const handleCalculate = useCallback(() => {
    // 验证输入数据
    const validationErrors = validateInput(inputData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // 转换输入数据为数值
    const volume = Number(inputData.volume);
    const circulatingShares = Number(inputData.circulatingShares);
    const turnover = Number(inputData.turnover);
    const avgVolume = Number(inputData.avgVolume);

    // 计算各项指标
    const turnoverRate = (volume / circulatingShares) * 100;
    const volumeRatio = volume / avgVolume;
    const averagePrice = turnover / volume;

    // 获取等级评价
    const turnoverLevel = getTurnoverLevel(turnoverRate);
    const volumeRatioLevel = getVolumeRatioLevel(volumeRatio);

    // 生成分析结果
    const analysis = generateAnalysis(turnoverRate, volumeRatio);

    // 设置计算结果
    setResult({
      turnoverRate,
      volumeRatio,
      averagePrice,
      turnoverLevel,
      volumeRatioLevel,
      analysis
    });
  }, [inputData, validateInput, getTurnoverLevel, getVolumeRatioLevel, generateAnalysis]);

  /**
   * 处理输入框数值变化
   * @param field - 字段名
   * @param value - 输入值
   */
  const handleInputChange = useCallback((field: keyof typeof inputData, value: string) => {
    setInputData(prev => ({
      ...prev,
      [field]: value
    }));

    // 清除对应字段的错误信息
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  }, [errors]);

  /**
   * 重置所有输入和结果
   */
  const handleReset = useCallback(() => {
    setInputData({
      volume: '',
      circulatingShares: '',
      turnover: '',
      avgVolume: ''
    });
    setResult(null);
    setErrors({});
  }, []);

  /**
   * 加载示例数据
   */
  const handleLoadExample = useCallback(() => {
    setInputData({
      volume: '8000',      // 8000万股
      circulatingShares: '100000', // 10亿股
      turnover: '160000',  // 16亿元
      avgVolume: '2000'    // 2000万股
    });
    setErrors({});
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          成交量指标计算器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          计算换手率、量比等核心指标，分析股票交易活跃程度
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 输入区域 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="volume">当日成交量（万股）</Label>
            <Input
              id="volume"
              type="number"
              placeholder="例如：8000"
              value={inputData.volume}
              onChange={(e) => handleInputChange('volume', e.target.value)}
              className={errors.volume ? 'border-red-500' : ''}
            />
            {errors.volume && (
              <p className="text-sm text-red-500">{errors.volume}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="circulatingShares">流通股本（万股）</Label>
            <Input
              id="circulatingShares"
              type="number"
              placeholder="例如：100000"
              value={inputData.circulatingShares}
              onChange={(e) => handleInputChange('circulatingShares', e.target.value)}
              className={errors.circulatingShares ? 'border-red-500' : ''}
            />
            {errors.circulatingShares && (
              <p className="text-sm text-red-500">{errors.circulatingShares}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="turnover">当日成交额（万元）</Label>
            <Input
              id="turnover"
              type="number"
              placeholder="例如：160000"
              value={inputData.turnover}
              onChange={(e) => handleInputChange('turnover', e.target.value)}
              className={errors.turnover ? 'border-red-500' : ''}
            />
            {errors.turnover && (
              <p className="text-sm text-red-500">{errors.turnover}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="avgVolume">前期平均成交量（万股）</Label>
            <Input
              id="avgVolume"
              type="number"
              placeholder="例如：2000"
              value={inputData.avgVolume}
              onChange={(e) => handleInputChange('avgVolume', e.target.value)}
              className={errors.avgVolume ? 'border-red-500' : ''}
            />
            {errors.avgVolume && (
              <p className="text-sm text-red-500">{errors.avgVolume}</p>
            )}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleCalculate} className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            计算指标
          </Button>
          <Button variant="outline" onClick={handleLoadExample}>
            加载示例
          </Button>
          <Button variant="outline" onClick={handleReset}>
            重置
          </Button>
        </div>

        {/* 计算结果 */}
        {result && (
          <div className="space-y-4 p-4 bg-muted rounded-lg">
            <h4 className="font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              计算结果
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>换手率</Label>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-blue-600">
                    {result.turnoverRate.toFixed(2)}%
                  </span>
                  <Badge variant="secondary">{result.turnoverLevel}</Badge>
                </div>
              </div>

              <div className="space-y-2">
                <Label>量比</Label>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-green-600">
                    {result.volumeRatio.toFixed(2)}
                  </span>
                  <Badge variant="secondary">{result.volumeRatioLevel}</Badge>
                </div>
              </div>

              <div className="space-y-2">
                <Label>平均成交价格</Label>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-bold text-purple-600">
                    {result.averagePrice.toFixed(2)}元
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>综合分析</Label>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {result.analysis}
              </p>
            </div>

            {/* 计算公式说明 */}
            <div className="space-y-2 text-xs text-muted-foreground">
              <Label>计算公式</Label>
              <div className="space-y-1">
                <p>• 换手率 = 成交量 ÷ 流通股本 × 100%</p>
                <p>• 量比 = 当日成交量 ÷ 前期平均成交量</p>
                <p>• 平均成交价格 = 成交额 ÷ 成交量</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};