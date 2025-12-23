/**
 * 行业PE对比分析器组件
 * 
 * 功能说明：
 * - 对比不同行业的PE水平和合理范围
 * - 分析个股相对于行业的估值水平
 * - 提供行业轮动和投资建议
 * 
 * 教学目标：
 * - 理解不同行业PE的差异原因
 * - 掌握相对估值分析方法
 * - 学会行业对比选股技巧
 */

import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { BarChart3, TrendingUp, Building2, AlertTriangle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * 行业PE数据接口
 */
interface IndustryPEData {
  name: string;
  code: string;
  averagePE: number;
  reasonableRange: [number, number];
  characteristics: string[];
  riskLevel: 'low' | 'medium' | 'high';
  examples: string[];
}

/**
 * 个股分析结果接口
 */
interface StockAnalysisResult {
  stockName: string;
  industry: string;
  currentPE: number;
  industryAveragePE: number;
  relativePE: number;
  positionInRange: 'low' | 'medium' | 'high' | 'extreme';
  recommendation: string;
  riskWarning: string;
}

/**
 * 行业PE数据
 */
const industryPEData: IndustryPEData[] = [
  {
    name: '银行业',
    code: 'banking',
    averagePE: 7,
    reasonableRange: [5, 15],
    characteristics: ['强监管', '稳定分红', '资本密集', '利率敏感'],
    riskLevel: 'low',
    examples: ['工商银行', '建设银行', '招商银行', '平安银行']
  },
  {
    name: '保险业',
    code: 'insurance',
    averagePE: 12,
    reasonableRange: [8, 20],
    characteristics: ['长期负债', '投资收益', '监管严格', '周期性'],
    riskLevel: 'medium',
    examples: ['中国平安', '中国人寿', '新华保险', '中国太保']
  },
  {
    name: '证券业',
    code: 'securities',
    averagePE: 18,
    reasonableRange: [10, 35],
    characteristics: ['强周期性', '市场敏感', '高弹性', '政策影响'],
    riskLevel: 'high',
    examples: ['中信证券', '华泰证券', '国泰君安', '海通证券']
  },
  {
    name: '房地产',
    code: 'realestate',
    averagePE: 8,
    reasonableRange: [5, 15],
    characteristics: ['政策敏感', '资金密集', '周期性强', '地域性'],
    riskLevel: 'high',
    examples: ['万科A', '保利发展', '招商蛇口', '华夏幸福']
  },
  {
    name: '钢铁行业',
    code: 'steel',
    averagePE: 12,
    reasonableRange: [5, 25],
    characteristics: ['强周期性', '产能过剩', '环保压力', '原料敏感'],
    riskLevel: 'high',
    examples: ['宝钢股份', '河钢股份', '沙钢股份', '华菱钢铁']
  },
  {
    name: '煤炭行业',
    code: 'coal',
    averagePE: 10,
    reasonableRange: [5, 20],
    characteristics: ['资源型', '强周期', '环保约束', '价格波动'],
    riskLevel: 'high',
    examples: ['中国神华', '陕西煤业', '兖州煤业', '潞安环能']
  },
  {
    name: '有色金属',
    code: 'metals',
    averagePE: 15,
    reasonableRange: [8, 30],
    characteristics: ['商品属性', '全球定价', '周期性强', '通胀对冲'],
    riskLevel: 'high',
    examples: ['紫金矿业', '江西铜业', '中国铝业', '云南铜业']
  },
  {
    name: '化工行业',
    code: 'chemical',
    averagePE: 20,
    reasonableRange: [12, 35],
    characteristics: ['细分众多', '技术密集', '环保要求', '原料敏感'],
    riskLevel: 'medium',
    examples: ['万华化学', '恒力石化', '荣盛石化', '桐昆股份']
  },
  {
    name: '机械设备',
    code: 'machinery',
    averagePE: 25,
    reasonableRange: [15, 40],
    characteristics: ['制造业基础', '技术升级', '出口导向', '投资驱动'],
    riskLevel: 'medium',
    examples: ['三一重工', '中联重科', '徐工机械', '柳工']
  },
  {
    name: '汽车行业',
    code: 'automotive',
    averagePE: 18,
    reasonableRange: [10, 30],
    characteristics: ['消费升级', '新能源转型', '技术变革', '全球竞争'],
    riskLevel: 'medium',
    examples: ['比亚迪', '长城汽车', '上汽集团', '广汽集团']
  },
  {
    name: '家电行业',
    code: 'appliances',
    averagePE: 15,
    reasonableRange: [10, 25],
    characteristics: ['消费属性', '品牌集中', '出口导向', '智能化'],
    riskLevel: 'low',
    examples: ['美的集团', '格力电器', '海尔智家', '小天鹅A']
  },
  {
    name: '食品饮料',
    code: 'food',
    averagePE: 30,
    reasonableRange: [20, 50],
    characteristics: ['消费刚需', '品牌溢价', '稳定增长', '防御性强'],
    riskLevel: 'low',
    examples: ['贵州茅台', '五粮液', '伊利股份', '海天味业']
  },
  {
    name: '医药生物',
    code: 'pharma',
    averagePE: 35,
    reasonableRange: [20, 60],
    characteristics: ['研发密集', '专利保护', '监管严格', '刚性需求'],
    riskLevel: 'medium',
    examples: ['恒瑞医药', '药明康德', '迈瑞医疗', '爱尔眼科']
  },
  {
    name: '电子行业',
    code: 'electronics',
    averagePE: 40,
    reasonableRange: [25, 70],
    characteristics: ['技术迭代快', '全球分工', '周期性强', '创新驱动'],
    riskLevel: 'high',
    examples: ['立讯精密', '歌尔股份', '韦尔股份', '闻泰科技']
  },
  {
    name: '计算机',
    code: 'computer',
    averagePE: 45,
    reasonableRange: [25, 80],
    characteristics: ['软件服务', '云计算', '人工智能', '高成长性'],
    riskLevel: 'high',
    examples: ['用友网络', '恒生电子', '金山办公', '广联达']
  },
  {
    name: '通信行业',
    code: 'telecom',
    averagePE: 25,
    reasonableRange: [15, 40],
    characteristics: ['基础设施', '5G建设', '技术升级', '政策支持'],
    riskLevel: 'medium',
    examples: ['中兴通讯', '烽火通信', '亨通光电', '中际旭创']
  },
  {
    name: '传媒行业',
    code: 'media',
    averagePE: 35,
    reasonableRange: [20, 60],
    characteristics: ['内容为王', '平台效应', '政策敏感', '变现模式'],
    riskLevel: 'high',
    examples: ['分众传媒', '芒果超媒', '完美世界', '三七互娱']
  },
  {
    name: '新能源',
    code: 'newenergy',
    averagePE: 50,
    reasonableRange: [25, 100],
    characteristics: ['政策驱动', '技术突破', '高成长性', '估值波动大'],
    riskLevel: 'high',
    examples: ['宁德时代', '比亚迪', '隆基绿能', '阳光电源']
  }
];

/**
 * 行业PE对比分析器主组件
 */
export const IndustryPEAnalyzer: React.FC = () => {
  const [selectedIndustry, setSelectedIndustry] = useState<string>('');
  const [stockName, setStockName] = useState<string>('');
  const [stockPE, setStockPE] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<StockAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<string>('overview');

  /**
   * 分析个股PE相对于行业的位置
   */
  const analyzeStock = useCallback(() => {
    if (!selectedIndustry || !stockName || !stockPE) {
      alert('请填写完整的股票信息');
      return;
    }

    const industry = industryPEData.find(ind => ind.code === selectedIndustry);
    if (!industry) {
      alert('未找到对应行业数据');
      return;
    }

    const currentPE = parseFloat(stockPE);
    if (isNaN(currentPE) || currentPE <= 0) {
      alert('请输入有效的PE值');
      return;
    }

    const relativePE = currentPE / industry.averagePE;
    const [minPE, maxPE] = industry.reasonableRange;
    
    let positionInRange: 'low' | 'medium' | 'high' | 'extreme';
    if (currentPE < minPE) {
      positionInRange = 'extreme';
    } else if (currentPE <= minPE + (maxPE - minPE) * 0.3) {
      positionInRange = 'low';
    } else if (currentPE <= minPE + (maxPE - minPE) * 0.7) {
      positionInRange = 'medium';
    } else if (currentPE <= maxPE) {
      positionInRange = 'high';
    } else {
      positionInRange = 'extreme';
    }

    const recommendation = generateRecommendation(relativePE, positionInRange, industry.riskLevel);
    const riskWarning = generateRiskWarning(positionInRange, industry.riskLevel, industry.characteristics);

    setAnalysisResult({
      stockName,
      industry: industry.name,
      currentPE,
      industryAveragePE: industry.averagePE,
      relativePE,
      positionInRange,
      recommendation,
      riskWarning
    });

    setActiveTab('analysis');
  }, [selectedIndustry, stockName, stockPE]);

  /**
   * 生成投资建议
   */
  const generateRecommendation = (
    relativePE: number,
    position: 'low' | 'medium' | 'high' | 'extreme',
    riskLevel: 'low' | 'medium' | 'high'
  ): string => {
    if (position === 'extreme' && relativePE < 1) {
      return '估值极低，可能存在较好的投资机会，但需关注基本面是否有问题';
    } else if (position === 'low') {
      return '估值相对较低，具有一定的投资价值，建议深入研究基本面';
    } else if (position === 'medium') {
      return '估值处于合理区间，可根据基本面和成长性综合判断';
    } else if (position === 'high') {
      return '估值相对较高，需要优秀的基本面和成长性支撑，建议谨慎';
    } else {
      return '估值极高，存在较大风险，建议回避或等待更好的买入时机';
    }
  };

  /**
   * 生成风险提示
   */
  const generateRiskWarning = (
    position: 'low' | 'medium' | 'high' | 'extreme',
    riskLevel: 'low' | 'medium' | 'high',
    characteristics: string[]
  ): string => {
    let warning = '';
    
    if (riskLevel === 'high') {
      warning += '⚠️ 高风险行业，注意周期性和政策风险；';
    } else if (riskLevel === 'medium') {
      warning += '⚠️ 中等风险行业，关注行业趋势变化；';
    }

    if (position === 'extreme') {
      warning += '⚠️ 估值处于极端位置，需特别谨慎；';
    }

    if (characteristics.includes('强周期性')) {
      warning += '⚠️ 强周期性行业，注意周期位置；';
    }

    if (characteristics.includes('政策敏感')) {
      warning += '⚠️ 政策敏感行业，关注政策变化；';
    }

    return warning || '✅ 相对稳定的行业，风险相对可控';
  };

  /**
   * 获取位置颜色
   */
  const getPositionColor = (position: string) => {
    switch (position) {
      case 'low': return 'text-green-600';
      case 'medium': return 'text-blue-600';
      case 'high': return 'text-orange-600';
      case 'extreme': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  /**
   * 获取风险等级颜色
   */
  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="w-full max-w-6xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          行业PE对比分析器
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          对比不同行业的PE水平，分析个股相对估值，提供投资建议
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">行业概览</TabsTrigger>
            <TabsTrigger value="analyzer">个股分析</TabsTrigger>
            <TabsTrigger value="analysis" disabled={!analysisResult}>分析结果</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {industryPEData.map((industry) => (
                <Card key={industry.code} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">{industry.name}</h3>
                        <Badge className={getRiskLevelColor(industry.riskLevel)}>
                          {industry.riskLevel === 'low' ? '低风险' : 
                           industry.riskLevel === 'medium' ? '中风险' : '高风险'}
                        </Badge>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {industry.averagePE}倍
                        </div>
                        <div className="text-sm text-muted-foreground">
                          平均PE
                        </div>
                        <div className="text-xs text-muted-foreground">
                          合理范围：{industry.reasonableRange[0]}-{industry.reasonableRange[1]}倍
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-sm font-medium">行业特点：</div>
                        <div className="flex flex-wrap gap-1">
                          {industry.characteristics.map((char, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {char}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="text-sm font-medium">代表公司：</div>
                        <div className="text-xs text-muted-foreground">
                          {industry.examples.slice(0, 2).join('、')}等
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="analyzer" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  股票信息
                </h3>
                
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label htmlFor="stockName">股票名称</Label>
                    <Input
                      id="stockName"
                      placeholder="请输入股票名称"
                      value={stockName}
                      onChange={(e) => setStockName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="industry">所属行业</Label>
                    <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                      <SelectTrigger>
                        <SelectValue placeholder="请选择行业" />
                      </SelectTrigger>
                      <SelectContent>
                        {industryPEData.map((industry) => (
                          <SelectItem key={industry.code} value={industry.code}>
                            {industry.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stockPE">当前PE（倍）</Label>
                    <Input
                      id="stockPE"
                      type="number"
                      step="0.1"
                      placeholder="请输入当前PE"
                      value={stockPE}
                      onChange={(e) => setStockPE(e.target.value)}
                    />
                  </div>
                </div>

                <Button onClick={analyzeStock} className="w-full">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  开始分析
                </Button>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  行业信息
                </h3>
                
                {selectedIndustry && (
                  <Card>
                    <CardContent className="pt-4">
                      {(() => {
                        const industry = industryPEData.find(ind => ind.code === selectedIndustry);
                        if (!industry) return null;
                        
                        return (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <h4 className="font-semibold">{industry.name}</h4>
                              <Badge className={getRiskLevelColor(industry.riskLevel)}>
                                {industry.riskLevel === 'low' ? '低风险' : 
                                 industry.riskLevel === 'medium' ? '中风险' : '高风险'}
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 text-center">
                              <div>
                                <div className="text-lg font-bold text-blue-600">
                                  {industry.averagePE}倍
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  行业平均PE
                                </div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-green-600">
                                  {industry.reasonableRange[0]}-{industry.reasonableRange[1]}倍
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  合理范围
                                </div>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="text-sm font-medium">行业特点：</div>
                              <div className="flex flex-wrap gap-1">
                                {industry.characteristics.map((char, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {char}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-6">
            {analysisResult && (
              <div className="space-y-6">
                {/* 分析结果概览 */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {analysisResult.currentPE.toFixed(1)}倍
                        </div>
                        <div className="text-sm text-muted-foreground">当前PE</div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {analysisResult.industryAveragePE.toFixed(1)}倍
                        </div>
                        <div className="text-sm text-muted-foreground">行业平均</div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className={cn("text-2xl font-bold", getPositionColor(analysisResult.positionInRange))}>
                          {analysisResult.relativePE.toFixed(2)}
                        </div>
                        <div className="text-sm text-muted-foreground">相对PE</div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className={cn("text-lg font-bold", getPositionColor(analysisResult.positionInRange))}>
                          {analysisResult.positionInRange === 'low' ? '偏低' :
                           analysisResult.positionInRange === 'medium' ? '适中' :
                           analysisResult.positionInRange === 'high' ? '偏高' : '极端'}
                        </div>
                        <div className="text-sm text-muted-foreground">估值水平</div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* 详细分析 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                        投资建议
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed">
                        {analysisResult.recommendation}
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-orange-600" />
                        风险提示
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed">
                        {analysisResult.riskWarning}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* 分析详情 */}
                <Card>
                  <CardHeader>
                    <CardTitle>分析详情</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-semibold mb-2">估值对比</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>股票名称：</span>
                              <span className="font-medium">{analysisResult.stockName}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>所属行业：</span>
                              <span className="font-medium">{analysisResult.industry}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>当前PE：</span>
                              <span className="font-medium">{analysisResult.currentPE.toFixed(1)}倍</span>
                            </div>
                            <div className="flex justify-between">
                              <span>行业平均PE：</span>
                              <span className="font-medium">{analysisResult.industryAveragePE.toFixed(1)}倍</span>
                            </div>
                            <div className="flex justify-between">
                              <span>相对PE：</span>
                              <span className={cn("font-medium", getPositionColor(analysisResult.positionInRange))}>
                                {analysisResult.relativePE.toFixed(2)}
                                ({analysisResult.relativePE > 1 ? '高估' : '低估'}
                                {Math.abs((analysisResult.relativePE - 1) * 100).toFixed(0)}%)
                              </span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-2">估值判断</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span>估值水平：</span>
                              <span className={cn("font-medium", getPositionColor(analysisResult.positionInRange))}>
                                {analysisResult.positionInRange === 'low' ? '相对低估' :
                                 analysisResult.positionInRange === 'medium' ? '估值适中' :
                                 analysisResult.positionInRange === 'high' ? '相对高估' : '估值极端'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span>投资价值：</span>
                              <span className={cn("font-medium", 
                                analysisResult.positionInRange === 'low' ? 'text-green-600' :
                                analysisResult.positionInRange === 'medium' ? 'text-blue-600' :
                                'text-red-600')}>
                                {analysisResult.positionInRange === 'low' ? '较高' :
                                 analysisResult.positionInRange === 'medium' ? '一般' : '较低'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};