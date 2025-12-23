/**
 * Day32 MACD指标相关类型定义
 * 
 * 包含MACD计算、信号识别、背离分析等相关的数据结构
 */

/**
 * 股价数据接口
 */
export interface PriceData {
  date: string;
  price: number;
  volume?: number;
}

/**
 * EMA计算结果接口
 */
export interface EMAData {
  ema12: number;
  ema26: number;
}

/**
 * MACD指标数据接口
 */
export interface MACDData {
  date: string;
  price: number;
  ema12: number;
  ema26: number;
  dif: number;
  dea: number;
  macd: number; // MACD柱状图值 = (DIF - DEA) * 2
}

/**
 * MACD信号类型枚举
 */
export enum MACDSignalType {
  GOLDEN_CROSS = 'golden_cross',      // 金叉
  DEATH_CROSS = 'death_cross',        // 死叉
  ZERO_AXIS_CROSS = 'zero_axis_cross', // 零轴穿越
  HISTOGRAM_CHANGE = 'histogram_change' // 柱状图变化
}

/**
 * MACD信号强度枚举
 */
export enum SignalStrength {
  STRONG = 'strong',     // 强信号
  MEDIUM = 'medium',     // 中等信号
  WEAK = 'weak'          // 弱信号
}

/**
 * MACD信号接口
 */
export interface MACDSignal {
  date: string;
  type: MACDSignalType;
  strength: SignalStrength;
  position: 'above_zero' | 'below_zero' | 'near_zero'; // 相对零轴位置
  description: string;
  actionSuggestion: string;
}

/**
 * 背离类型枚举
 */
export enum DivergenceType {
  BULLISH = 'bullish',   // 底背离（看涨）
  BEARISH = 'bearish'    // 顶背离（看跌）
}

/**
 * 背离模式接口
 */
export interface DivergencePattern {
  type: DivergenceType;
  startDate: string;
  endDate: string;
  pricePoints: { date: string; price: number }[];
  macdPoints: { date: string; value: number }[];
  strength: SignalStrength;
  description: string;
  tradingSuggestion: string;
}

/**
 * MACD参数配置接口
 */
export interface MACDParams {
  fastPeriod: number;    // 快线周期，默认12
  slowPeriod: number;    // 慢线周期，默认26
  signalPeriod: number;  // 信号线周期，默认9
}

/**
 * 练习题接口
 */
export interface PracticeQuestion {
  id: string;
  type: 'calculation' | 'signal_identification' | 'divergence_analysis' | 'comprehensive';
  title: string;
  description: string;
  data?: PriceData[];
  macdData?: MACDData[];
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

/**
 * 练习结果接口
 */
export interface PracticeResult {
  questionId: string;
  userAnswer: string | number;
  isCorrect: boolean;
  timeSpent: number; // 秒
  attempts: number;
}