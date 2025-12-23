/**
 * 分时图模拟器组件
 * 
 * 功能说明：
 * - 模拟真实的分时图显示
 * - 展示分时线（白线）和均价线（黄线）
 * - 显示成交量柱状图
 * - 提供交互式的时间点分析
 * - 支持不同股票的分时图切换
 * 
 * 设计理念：
 * - 基于真实分时图的视觉设计
 * - 提供教学性的交互功能
 * - 帮助用户理解分时图的各个要素
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, ReferenceLine } from 'recharts';

/**
 * 分时图数据点接口
 */
interface TimingDataPoint {
  time: string;           // 时间点 (HH:MM)
  price: number;          // 当前价格
  avgPrice: number;       // 均价
  volume: number;         // 成交量
  amount: number;         // 成交额
  change: number;         // 涨跌幅
}

/**
 * 股票基础信息接口
 */
interface StockInfo {
  code: string;           // 股票代码
  name: string;           // 股票名称
  prevClose: number;      // 昨收价
  currentPrice: number;   // 当前价
  change: number;         // 涨跌额
  changePercent: number;  // 涨跌幅
}

/**
 * 模拟分时图数据生成器
 * 
 * @param stockCode - 股票代码
 * @param prevClose - 昨收价
 * @returns 分时图数据数组
 */
const generateTimingData = (stockCode: string, prevClose: number): TimingDataPoint[] => {
  const data: TimingDataPoint[] = [];
  const timePoints = [
    '09:30', '09:45', '10:00', '10:15', '10:30', '10:45', '11:00', '11:15', '11:30',
    '13:00', '13:15', '13:30', '13:45', '14:00', '14:15', '14:30', '14:45', '15:00'
  ];
  
  let currentPrice = prevClose;
  let totalVolume = 0;
  let totalAmount = 0;
  
  timePoints.forEach((time, index) => {
    // 模拟价格波动
    const volatility = 0.02; // 2%的波动率
    const randomChange = (Math.random() - 0.5) * volatility;
    currentPrice = Math.max(prevClose * 0.9, Math.min(prevClose * 1.1, currentPrice * (1 + randomChange)));
    
    // 模拟成交量
    const baseVolume = 1000 + Math.random() * 2000;
    const volume = Math.floor(baseVolume * (1 + Math.sin(index * 0.5)));
    totalVolume += volume;
    
    // 计算成交额
    const amount = volume * currentPrice;
    totalAmount += amount;
    
    // 计算均价
    const avgPrice = totalAmount / totalVolume;
    
    // 计算涨跌幅
    const change = ((currentPrice - prevClose) / prevClose) * 100;
    
    data.push({
      time,
      price: Number(currentPrice.toFixed(2)),
      avgPrice: Number(avgPrice.toFixed(2)),
      volume,
      amount: Math.floor(amount),
      change: Number(change.toFixed(2))
    });
  });
  
  return data;
};

/**
 * 预设股票数据
 */
const stockList: StockInfo[] = [
  {
    code: '000001',
    name: '平安银行',
    prevClose: 12.50,
    currentPrice: 12.85,
    change: 0.35,
    changePercent: 2.80
  },
  {
    code: '000002',
    name: '万科A',
    prevClose: 18.20,
    currentPrice: 17.95,
    change: -0.25,
    changePercent: -1.37
  },
  {
    code: '600036',
    name: '招商银行',
    prevClose: 35.60,
    currentPrice: 36.20,
    change: 0.60,
    changePercent: 1.69
  },
  {
    code: '600519',
    name: '贵州茅台',
    prevClose: 1680.00,
    currentPrice: 1695.50,
    change: 15.50,
    changePercent: 0.92
  }
];

/**
 * 分时图模拟器主组件
 */
export const TimingChartSimulator: React.FC = () => {
  const [selectedStock, setSelectedStock] = useState<StockInfo>(stockList[0]);
  const [timingData, setTimingData] = useState<TimingDataPoint[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<TimingDataPoint | null>(null);
  const [showAnalysis, setShowAnalysis] = useState(false);

  /**
   * 初始化和更新分时图数据
   */
  useEffect(() => {
    const data = generateTimingData(selectedStock.code, selectedStock.prevClose);
    setTimingData(data);
    setSelectedPoint(null);
  }, [selectedStock]);

  /**
   * 处理股票切换
   * 
   * @param stockCode - 选择的股票代码
   */
  const handleStockChange = (stockCode: string) => {
    const stock = stockList.find(s => s.code === stockCode);
    if (stock) {
      setSelectedStock(stock);
    }
  };

  /**
   * 处理数据点点击事件
   * 
   * @param data - 点击的数据点
   */
  const handlePointClick = (data: any) => {
    if (data && data.activePayload && data.activePayload[0]) {
      setSelectedPoint(data.activePayload[0].payload);
      setShowAnalysis(true);
    }
  };

  /**
   * 自定义Tooltip组件
   */
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="font-semibold">{`时间: ${label}`}</p>
          <p className="text-blue-600">{`分时价: ¥${data.price}`}</p>
          <p className="text-orange-600">{`均价: ¥${data.avgPrice}`}</p>
          <p className="text-gray-600">{`成交量: ${data.volume}`}</p>
          <p className={`${data.change >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {`涨跌幅: ${data.change >= 0 ? '+' : ''}${data.change}%`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full space-y-6">
      {/* 股票选择和基本信息 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>分时图模拟器</CardTitle>
            <Select value={selectedStock.code} onValueChange={handleStockChange}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="选择股票" />
              </SelectTrigger>
              <SelectContent>
                {stockList.map((stock) => (
                  <SelectItem key={stock.code} value={stock.code}>
                    {stock.code} {stock.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">股票代码</p>
              <p className="text-lg font-semibold">{selectedStock.code}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">股票名称</p>
              <p className="text-lg font-semibold">{selectedStock.name}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">当前价</p>
              <p className={`text-lg font-semibold ${selectedStock.change >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                ¥{selectedStock.currentPrice}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">涨跌幅</p>
              <div className="flex items-center justify-center gap-2">
                <Badge variant={selectedStock.change >= 0 ? "destructive" : "secondary"}>
                  {selectedStock.change >= 0 ? '+' : ''}{selectedStock.changePercent}%
                </Badge>
              </div>
            </div>
          </div>

          {/* 分时图表 */}
          <div className="h-80 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={timingData}
                onClick={handlePointClick}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="time" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  domain={['dataMin - 0.5', 'dataMax + 0.5']}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine 
                  y={selectedStock.prevClose} 
                  stroke="#888" 
                  strokeDasharray="2 2"
                  label="昨收价"
                />
                <Line 
                  type="monotone" 
                  dataKey="price" 
                  stroke="#2563eb" 
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  name="分时线"
                />
                <Line 
                  type="monotone" 
                  dataKey="avgPrice" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  name="均价线"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* 成交量图表 */}
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timingData}>
                <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip 
                  formatter={(value: any) => [`${value}`, '成交量']}
                  labelFormatter={(label) => `时间: ${label}`}
                />
                <Bar 
                  dataKey="volume" 
                  fill="#8884d8"
                  name="成交量"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-2 mt-4">
            <Button 
              onClick={() => setShowAnalysis(!showAnalysis)}
              variant="outline"
            >
              {showAnalysis ? '隐藏分析' : '显示分析'}
            </Button>
            <Button 
              onClick={() => {
                const data = generateTimingData(selectedStock.code, selectedStock.prevClose);
                setTimingData(data);
              }}
              variant="outline"
            >
              刷新数据
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 分析面板 */}
      {showAnalysis && (
        <Card>
          <CardHeader>
            <CardTitle>分时图分析</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 技术分析 */}
              <div>
                <h4 className="font-semibold mb-3">技术分析要点</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-blue-500 rounded"></div>
                    <span>蓝线为分时线，反映实时股价走势</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                    <span>黄线为均价线，反映当日平均成交价</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-gray-400 rounded"></div>
                    <span>虚线为昨收价，作为涨跌基准线</span>
                  </div>
                </div>
              </div>

              {/* 当前状态分析 */}
              <div>
                <h4 className="font-semibold mb-3">当前状态</h4>
                <div className="space-y-2 text-sm">
                  <p>
                    <span className="font-medium">趋势方向：</span>
                    <Badge variant={selectedStock.change >= 0 ? "destructive" : "secondary"}>
                      {selectedStock.change >= 0 ? '上涨' : '下跌'}
                    </Badge>
                  </p>
                  <p>
                    <span className="font-medium">价格位置：</span>
                    {timingData.length > 0 && (
                      <span className={
                        timingData[timingData.length - 1].price > timingData[timingData.length - 1].avgPrice 
                          ? 'text-red-600' : 'text-green-600'
                      }>
                        {timingData[timingData.length - 1].price > timingData[timingData.length - 1].avgPrice 
                          ? '高于均价线' : '低于均价线'}
                      </span>
                    )}
                  </p>
                  <p>
                    <span className="font-medium">成交活跃度：</span>
                    <Badge variant="outline">
                      {timingData.reduce((sum, item) => sum + item.volume, 0) > 20000 ? '活跃' : '一般'}
                    </Badge>
                  </p>
                </div>
              </div>
            </div>

            {/* 选中点详情 */}
            {selectedPoint && (
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">选中时点详情</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">时间：</span>
                    <span className="font-medium">{selectedPoint.time}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">分时价：</span>
                    <span className="font-medium">¥{selectedPoint.price}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">均价：</span>
                    <span className="font-medium">¥{selectedPoint.avgPrice}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">成交量：</span>
                    <span className="font-medium">{selectedPoint.volume}</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};