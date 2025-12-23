import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart3, TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';

/**
 * 量价关系分析结果接口
 */
interface VolumePriceResult {
  relationship: string;
  healthiness: 'healthy' | 'warning' | 'unhealthy';
  signal: 'bullish' | 'bearish' | 'neutral';
  strength: number;
  analysis: string;
  suggestion: string;
}

/**
 * 价格变化类型
 */
type PriceChange = 'up' | 'down' | 'flat';

/**
 * 成交量变化类型
 */
type VolumeChange = 'increase' | 'decrease' | 'flat';

/**
 * 量价关系分析器组件
 * 提供量价配合情况的综合分析功能
 * 帮助用户理解量价关系的市场含义和投资信号
 * 
 * @returns {JSX.Element} 量价关系分析器组件
 */
export const VolumePriceAnalyzer: React.FC = () => {
  // 输入数据状态
  const [inputData, setInputData] = useState({
    currentPrice: '',      // 当前价格
    previousPrice: '',     // 前期价格
    currentVolume: '',     // 当前成交量
    previousVolume: '',    // 前期成交量
    priceChange: '' as PriceChange | '',
    volumeChange: '' as VolumeChange | ''
  });

  // 分析结果状态
  const [result, setResult] = useState<VolumePriceResult | null>(null);
  
  // 错误信息状态
  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * 验证输入数据的有效性
   * @param data - 输入数据对象
   * @returns 验证错误信息对象
   */
  const validateInput = useCallback((data: typeof inputData): Record<string, string> => {
    const newErrors: Record<string, string> = {};

    // 验证价格数据
    if (!data.currentPrice || isNaN(Number(data.currentPrice)) || Number(data.currentPrice) <= 0) {
      newErrors.currentPrice = '请输入有效的当前价格';
    }

    if (!data.previousPrice || isNaN(Number(data.previousPrice)) || Number(data.previousPrice) <= 0) {
      newErrors.previousPrice = '请输入有效的前期价格';
    }

    // 验证成交量数据
    if (!data.currentVolume || isNaN(Number(data.currentVolume)) || Number(data.currentVolume) <= 0) {
      newErrors.currentVolume = '请输入有效的当前成交量';
    }

    if (!data.previousVolume || isNaN(Number(data.previousVolume)) || Number(data.previousVolume) <= 0) {
      newErrors.previousVolume = '请输入有效的前期成交量';
    }

    return newErrors;
  }, []);

  /**
   * 计算价格变化类型
   * @param current - 当前价格
   * @param previous - 前期价格
   * @returns 价格变化类型
   */
  const calculatePriceChange = useCallback((current: number, previous: number): PriceChange => {
    const changePercent = ((current - previous) / previous) * 100;
    if (changePercent > 0.5) return 'up';
    if (changePercent < -0.5) return 'down';
    return 'flat';
  }, []);

  /**
   * 计算成交量变化类型
   * @param current - 当前成交量
   * @param previous - 前期成交量
   * @returns 成交量变化类型
   */
  const calculateVolumeChange = useCallback((current: number, previous: number): VolumeChange => {
    const changePercent = ((current - previous) / previous) * 100;
    if (changePercent > 20) return 'increase';
    if (changePercent < -20) return 'decrease';
    return 'flat';
  }, []);

  /**
   * 分析量价关系
   * @param priceChange - 价格变化类型
   * @param volumeChange - 成交量变化类型
   * @returns 量价关系分析结果
   */
  const analyzeVolumePrice = useCallback((
    priceChange: PriceChange, 
    volumeChange: VolumeChange
  ): Omit<VolumePriceResult, 'analysis' | 'suggestion'> => {
    let relationship = '';
    let healthiness: 'healthy' | 'warning' | 'unhealthy' = 'healthy';
    let signal: 'bullish' | 'bearish' | 'neutral' = 'neutral';
    let strength = 50;

    // 分析不同的量价组合
    if (priceChange === 'up' && volumeChange === 'increase') {
      relationship = '放量上涨';
      healthiness = 'healthy';
      signal = 'bullish';
      strength = 85;
    } else if (priceChange === 'up' && volumeChange === 'decrease') {
      relationship = '缩量上涨';
      healthiness = 'warning';
      signal = 'neutral';
      strength = 40;
    } else if (priceChange === 'up' && volumeChange === 'flat') {
      relationship = '平量上涨';
      healthiness = 'warning';
      signal = 'neutral';
      strength = 60;
    } else if (priceChange === 'down' && volumeChange === 'increase') {
      relationship = '放量下跌';
      healthiness = 'unhealthy';
      signal = 'bearish';
      strength = 15;
    } else if (priceChange === 'down' && volumeChange === 'decrease') {
      relationship = '缩量下跌';
      healthiness = 'warning';
      signal = 'neutral';
      strength = 45;
    } else if (priceChange === 'down' && volumeChange === 'flat') {
      relationship = '平量下跌';
      healthiness = 'warning';
      signal = 'bearish';
      strength = 35;
    } else if (priceChange === 'flat' && volumeChange === 'increase') {
      relationship = '放量横盘';
      healthiness = 'warning';
      signal = 'neutral';
      strength = 55;
    } else if (priceChange === 'flat' && volumeChange === 'decrease') {
      relationship = '缩量横盘';
      healthiness = 'warning';
      signal = 'neutral';
      strength = 50;
    } else {
      relationship = '平量横盘';
      healthiness = 'warning';
      signal = 'neutral';
      strength = 50;
    }

    return { relationship, healthiness, signal, strength };
  }, []);

  /**
   * 生成分析文本
   * @param relationship - 量价关系类型
   * @param signal - 信号类型
   * @param healthiness - 健康程度
   * @returns 分析文本
   */
  const generateAnalysis = useCallback((
    relationship: string, 
    signal: 'bullish' | 'bearish' | 'neutral',
    healthiness: 'healthy' | 'warning' | 'unhealthy'
  ): string => {
    let analysis = `当前呈现${relationship}的量价关系。`;

    switch (relationship) {
      case '放量上涨':
        analysis += '这是最健康的上涨形态，表示上涨得到成交量的有力支撑，买盘积极，上涨动能充足。';
        break;
      case '缩量上涨':
        analysis += '上涨缺乏成交量支撑，可能是惯性上涨或虚假突破，需要警惕后续回调风险。';
        break;
      case '平量上涨':
        analysis += '上涨得到一定的成交量支撑，但力度不够强劲，需要观察后续量能是否跟上。';
        break;
      case '放量下跌':
        analysis += '这是较强的下跌信号，表示卖盘积极，下跌得到成交量确认，可能还有进一步下跌空间。';
        break;
      case '缩量下跌':
        analysis += '下跌动能不足，可能接近底部区域，但也可能是无量下跌，需要等待放量确认底部。';
        break;
      case '平量下跌':
        analysis += '下跌有一定的成交量支撑，表示仍有卖压，但力度不是很强。';
        break;
      case '放量横盘':
        analysis += '在横盘整理中出现放量，可能是主力在建仓或出货，需要结合价格位置判断。';
        break;
      case '缩量横盘':
        analysis += '市场观望情绪浓厚，多空力量暂时平衡，等待方向选择。';
        break;
      default:
        analysis += '量价关系相对平稳，市场处于平衡状态。';
    }

    return analysis;
  }, []);

  /**
   * 生成投资建议
   * @param signal - 信号类型
   * @param healthiness - 健康程度
   * @param relationship - 量价关系类型
   * @returns 投资建议文本
   */
  const generateSuggestion = useCallback((
    signal: 'bullish' | 'bearish' | 'neutral',
    healthiness: 'healthy' | 'warning' | 'unhealthy',
    relationship: string
  ): string => {
    if (signal === 'bullish' && healthiness === 'healthy') {
      return '建议：可以考虑适量买入或持有，但要设置止损位，控制风险。';
    } else if (signal === 'bearish' && healthiness === 'unhealthy') {
      return '建议：建议减仓或观望，等待更好的买入时机。';
    } else if (relationship.includes('缩量')) {
      return '建议：缩量形态需要等待放量确认方向，暂时观望为宜。';
    } else {
      return '建议：当前信号不够明确，建议结合其他技术指标综合判断，谨慎操作。';
    }
  }, []);

  /**
   * 执行量价关系分析
   */
  const handleAnalyze = useCallback(() => {
    // 验证输入数据
    const validationErrors = validateInput(inputData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // 转换输入数据为数值
    const currentPrice = Number(inputData.currentPrice);
    const previousPrice = Number(inputData.previousPrice);
    const currentVolume = Number(inputData.currentVolume);
    const previousVolume = Number(inputData.previousVolume);

    // 计算价格和成交量变化
    const priceChange = inputData.priceChange || calculatePriceChange(currentPrice, previousPrice);
    const volumeChange = inputData.volumeChange || calculateVolumeChange(currentVolume, previousVolume);

    // 分析量价关系
    const analysisResult = analyzeVolumePrice(priceChange, volumeChange);

    // 生成分析文本和建议
    const analysis = generateAnalysis(analysisResult.relationship, analysisResult.signal, analysisResult.healthiness);
    const suggestion = generateSuggestion(analysisResult.signal, analysisResult.healthiness, analysisResult.relationship);

    // 设置完整的分析结果
    setResult({
      ...analysisResult,
      analysis,
      suggestion
    });
  }, [inputData, validateInput, calculatePriceChange, calculateVolumeChange, analyzeVolumePrice, generateAnalysis, generateSuggestion]);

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
      currentPrice: '',
      previousPrice: '',
      currentVolume: '',
      previousVolume: '',
      priceChange: '',
      volumeChange: ''
    });
    setResult(null);
    setErrors({});
  }, []);

  /**
   * 加载示例数据
   */
  const handleLoadExample = useCallback(() => {
    setInputData({
      currentPrice: '20.50',
      previousPrice: '19.80',
      currentVolume: '8000',
      previousVolume: '3000',
      priceChange: '',
      volumeChange: ''
    });
    setErrors({});
  }, []);

  /**
   * 获取健康程度图标
   * @param healthiness - 健康程度
   * @returns 图标组件
   */
  const getHealthinessIcon = (healthiness: 'healthy' | 'warning' | 'unhealthy') => {
    switch (healthiness) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'unhealthy':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
    }
  };

  /**
   * 获取信号图标
   * @param signal - 信号类型
   * @returns 图标组件
   */
  const getSignalIcon = (signal: 'bullish' | 'bearish' | 'neutral') => {
    switch (signal) {
      case 'bullish':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'bearish':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <BarChart3 className="h-4 w-4 text-gray-600" />;
    }
  };

  /**
   * 获取健康程度颜色
   * @param healthiness - 健康程度
   * @returns 颜色类名
   */
  const getHealthinessColor = (healthiness: 'healthy' | 'warning' | 'unhealthy') => {
    switch (healthiness) {
      case 'healthy':
        return 'text-green-600';
      case 'warning':
        return 'text-yellow-600';
      case 'unhealthy':
        return 'text-red-600';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          量价关系分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          分析量价配合情况，判断市场趋势的健康程度和投资信号
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 输入区域 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="currentPrice">当前价格（元）</Label>
            <Input
              id="currentPrice"
              type="number"
              step="0.01"
              placeholder="例如：20.50"
              value={inputData.currentPrice}
              onChange={(e) => handleInputChange('currentPrice', e.target.value)}
              className={errors.currentPrice ? 'border-red-500' : ''}
            />
            {errors.currentPrice && (
              <p className="text-sm text-red-500">{errors.currentPrice}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="previousPrice">前期价格（元）</Label>
            <Input
              id="previousPrice"
              type="number"
              step="0.01"
              placeholder="例如：19.80"
              value={inputData.previousPrice}
              onChange={(e) => handleInputChange('previousPrice', e.target.value)}
              className={errors.previousPrice ? 'border-red-500' : ''}
            />
            {errors.previousPrice && (
              <p className="text-sm text-red-500">{errors.previousPrice}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="currentVolume">当前成交量（万股）</Label>
            <Input
              id="currentVolume"
              type="number"
              placeholder="例如：8000"
              value={inputData.currentVolume}
              onChange={(e) => handleInputChange('currentVolume', e.target.value)}
              className={errors.currentVolume ? 'border-red-500' : ''}
            />
            {errors.currentVolume && (
              <p className="text-sm text-red-500">{errors.currentVolume}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="previousVolume">前期成交量（万股）</Label>
            <Input
              id="previousVolume"
              type="number"
              placeholder="例如：3000"
              value={inputData.previousVolume}
              onChange={(e) => handleInputChange('previousVolume', e.target.value)}
              className={errors.previousVolume ? 'border-red-500' : ''}
            />
            {errors.previousVolume && (
              <p className="text-sm text-red-500">{errors.previousVolume}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>价格变化（可选）</Label>
            <Select value={inputData.priceChange} onValueChange={(value) => handleInputChange('priceChange', value)}>
              <SelectTrigger>
                <SelectValue placeholder="自动计算或手动选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="up">上涨</SelectItem>
                <SelectItem value="down">下跌</SelectItem>
                <SelectItem value="flat">横盘</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>成交量变化（可选）</Label>
            <Select value={inputData.volumeChange} onValueChange={(value) => handleInputChange('volumeChange', value)}>
              <SelectTrigger>
                <SelectValue placeholder="自动计算或手动选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="increase">放量</SelectItem>
                <SelectItem value="decrease">缩量</SelectItem>
                <SelectItem value="flat">平量</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleAnalyze} className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            分析量价关系
          </Button>
          <Button variant="outline" onClick={handleLoadExample}>
            加载示例
          </Button>
          <Button variant="outline" onClick={handleReset}>
            重置
          </Button>
        </div>

        {/* 分析结果 */}
        {result && (
          <div className="space-y-4 p-4 bg-muted rounded-lg">
            <h4 className="font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              分析结果
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>量价关系</Label>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-blue-600">
                    {result.relationship}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>健康程度</Label>
                <div className="flex items-center gap-2">
                  <span className={`text-lg font-bold ${getHealthinessColor(result.healthiness)}`}>
                    {result.healthiness === 'healthy' ? '健康' : 
                     result.healthiness === 'warning' ? '警告' : '不健康'}
                  </span>
                  {getHealthinessIcon(result.healthiness)}
                </div>
              </div>

              <div className="space-y-2">
                <Label>市场信号</Label>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold">
                    {result.signal === 'bullish' ? '看涨' : 
                     result.signal === 'bearish' ? '看跌' : '中性'}
                  </span>
                  {getSignalIcon(result.signal)}
                </div>
              </div>

              <div className="space-y-2">
                <Label>强度评分</Label>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold text-purple-600">
                    {result.strength}/100
                  </span>
                  <Badge variant={result.strength > 70 ? 'default' : result.strength > 40 ? 'secondary' : 'destructive'}>
                    {result.strength > 70 ? '强' : result.strength > 40 ? '中' : '弱'}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>技术分析</Label>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {result.analysis}
              </p>
            </div>

            <div className="space-y-2">
              <Label>投资建议</Label>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                {result.suggestion}
              </p>
            </div>

            {/* 量价关系说明 */}
            <div className="space-y-2 text-xs text-muted-foreground">
              <Label>量价关系要点</Label>
              <div className="space-y-1">
                <p>• 放量上涨：最健康的上涨形态，上涨得到成交量确认</p>
                <p>• 缩量上涨：上涨缺乏成交量支撑，可能是虚假突破</p>
                <p>• 放量下跌：较强的下跌信号，下跌得到成交量确认</p>
                <p>• 缩量下跌：下跌动能不足，可能接近底部区域</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};