/**
 * 第13天学习内容Handler处理器
 * 股票基本属性相关的业务逻辑处理
 * 
 * 功能说明：
 * - 处理股票基本属性数据的计算和分析
 * - 管理股本结构、股息、限售股等相关业务逻辑
 * - 提供数据验证和格式化功能
 * 
 *
 * 
 */

/**
 * 股票基本属性数据接口
 */
export interface StockBasicInfo {
  stockCode: string;
  stockName: string;
  parValue: number;
  issuePrice: number;
  currentPrice: number;
  totalShares: number;
  circulatingShares: number;
  restrictedShares: number;
  dividendPerShare: number;
  marketCap: number;
  circulatingMarketCap: number;
}

/**
 * 股本结构分析结果接口
 */
export interface EquityStructureAnalysis {
  circulatingRatio: number;
  restrictedRatio: number;
  stockCategory: 'small' | 'medium' | 'large';
  liquidityLevel: 'low' | 'medium' | 'high';
  analysis: string;
  risks: string[];
  advantages: string[];
}

/**
 * 股息分析结果接口
 */
export interface DividendAnalysis {
  dividendYield: number;
  netYield: number;
  paybackPeriod: number;
  riskLevel: 'low' | 'medium' | 'high';
  recommendation: string;
}

/**
 * 限售股解禁分析结果接口
 */
export interface UnlockImpactAnalysis {
  unlockRatio: number;
  pressureLevel: 'low' | 'medium' | 'high' | 'extreme';
  potentialImpact: number;
  riskAssessment: string;
  tradingStrategy: string;
}

/**
 * 第13天Handler类
 * 处理股票基本属性相关的所有业务逻辑
 */
export class Day13Handler {
  /**
   * 验证股票基本信息数据
   * 
   * @param data - 股票基本信息
   * @returns 验证结果和错误信息
   */
  static validateStockBasicInfo(data: Partial<StockBasicInfo>): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // 验证必填字段
    if (!data.stockCode || data.stockCode.trim() === '') {
      errors.push('股票代码不能为空');
    }

    if (!data.stockName || data.stockName.trim() === '') {
      errors.push('股票名称不能为空');
    }

    // 验证数值字段
    if (data.parValue !== undefined && data.parValue <= 0) {
      errors.push('面值必须大于0');
    }

    if (data.issuePrice !== undefined && data.issuePrice <= 0) {
      errors.push('发行价必须大于0');
    }

    if (data.currentPrice !== undefined && data.currentPrice <= 0) {
      errors.push('当前价格必须大于0');
    }

    if (data.totalShares !== undefined && data.totalShares <= 0) {
      errors.push('总股本必须大于0');
    }

    if (data.circulatingShares !== undefined && data.circulatingShares < 0) {
      errors.push('流通股本不能为负数');
    }

    // 验证逻辑关系
    if (data.totalShares && data.circulatingShares && 
        data.circulatingShares > data.totalShares) {
      errors.push('流通股本不能大于总股本');
    }

    if (data.dividendPerShare !== undefined && data.dividendPerShare < 0) {
      errors.push('每股股息不能为负数');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * 计算股票基本属性指标
   * 
   * @param data - 股票基本信息
   * @returns 计算后的完整股票信息
   */
  static calculateStockMetrics(data: Partial<StockBasicInfo>): StockBasicInfo {
    const validation = this.validateStockBasicInfo(data);
    if (!validation.isValid) {
      throw new Error(`数据验证失败: ${validation.errors.join(', ')}`);
    }

    const totalShares = data.totalShares || 0;
    const circulatingShares = data.circulatingShares || 0;
    const currentPrice = data.currentPrice || 0;

    // 计算限售股本
    const restrictedShares = totalShares - circulatingShares;

    // 计算市值
    const marketCap = totalShares * currentPrice;
    const circulatingMarketCap = circulatingShares * currentPrice;

    return {
      stockCode: data.stockCode || '',
      stockName: data.stockName || '',
      parValue: data.parValue || 1,
      issuePrice: data.issuePrice || 0,
      currentPrice,
      totalShares,
      circulatingShares,
      restrictedShares,
      dividendPerShare: data.dividendPerShare || 0,
      marketCap,
      circulatingMarketCap
    };
  }

  /**
   * 分析股本结构
   * 
   * @param stockInfo - 股票基本信息
   * @returns 股本结构分析结果
   */
  static analyzeEquityStructure(stockInfo: StockBasicInfo): EquityStructureAnalysis {
    const circulatingRatio = (stockInfo.circulatingShares / stockInfo.totalShares) * 100;
    const restrictedRatio = (stockInfo.restrictedShares / stockInfo.totalShares) * 100;

    // 判断股票类别（以亿股为单位）
    let stockCategory: 'small' | 'medium' | 'large';
    const totalInYi = stockInfo.totalShares / 100000000;
    
    if (totalInYi < 3) {
      stockCategory = 'small';
    } else if (totalInYi < 10) {
      stockCategory = 'medium';
    } else {
      stockCategory = 'large';
    }

    // 判断流动性水平
    let liquidityLevel: 'low' | 'medium' | 'high';
    if (circulatingRatio < 30) {
      liquidityLevel = 'low';
    } else if (circulatingRatio < 70) {
      liquidityLevel = 'medium';
    } else {
      liquidityLevel = 'high';
    }

    // 生成分析结果
    let analysis: string;
    let risks: string[] = [];
    let advantages: string[] = [];

    if (liquidityLevel === 'low') {
      analysis = '流通股比例较低，股票流动性有限，适合长期投资者，但可能面临较大的价格波动。';
      risks = [
        '流动性不足，买卖可能存在困难',
        '价格波动可能较大',
        '机构投资者参与度可能较低',
        '未来解禁压力需要关注'
      ];
      advantages = [
        '股权结构相对稳定',
        '控制权集中，决策效率高',
        '适合长期价值投资',
        '抗恶意收购能力强'
      ];
    } else if (liquidityLevel === 'medium') {
      analysis = '流通股比例适中，股票具有一定的流动性，股权结构相对平衡，适合多种投资策略。';
      risks = [
        '需要关注限售股解禁时间',
        '股权结构可能发生变化',
        '市场波动影响相对明显'
      ];
      advantages = [
        '流动性较好，便于买卖',
        '股权结构相对平衡',
        '机构投资者参与度适中',
        '价格发现机制较为有效'
      ];
    } else {
      analysis = '流通股比例较高，股票流动性良好，市场化程度高，价格发现机制有效。';
      risks = [
        '股价波动可能受市场情绪影响较大',
        '控制权相对分散',
        '可能面临恶意收购风险'
      ];
      advantages = [
        '流动性充足，交易便利',
        '价格发现机制有效',
        '机构投资者参与度高',
        '市场化程度高'
      ];
    }

    return {
      circulatingRatio,
      restrictedRatio,
      stockCategory,
      liquidityLevel,
      analysis,
      risks,
      advantages
    };
  }

  /**
   * 分析股息收益
   * 
   * @param stockInfo - 股票基本信息
   * @param taxRate - 税率（默认20%）
   * @returns 股息分析结果
   */
  static analyzeDividend(stockInfo: StockBasicInfo, taxRate: number = 0.2): DividendAnalysis {
    const dividendYield = (stockInfo.dividendPerShare / stockInfo.currentPrice) * 100;
    const afterTaxDividend = stockInfo.dividendPerShare * (1 - taxRate);
    const netYield = (afterTaxDividend / stockInfo.currentPrice) * 100;
    const paybackPeriod = stockInfo.currentPrice / afterTaxDividend;

    // 风险等级评估
    let riskLevel: 'low' | 'medium' | 'high';
    let recommendation: string;

    if (dividendYield >= 6) {
      riskLevel = 'high';
      recommendation = '股息收益率较高，需要谨慎评估公司的可持续性，建议深入研究公司财务状况。';
    } else if (dividendYield >= 3) {
      riskLevel = 'medium';
      recommendation = '股息收益率适中，适合稳健型投资者，建议关注公司股息政策的连续性。';
    } else {
      riskLevel = 'low';
      recommendation = '股息收益率较低，如果主要目标是获得股息收入，建议寻找收益率更高的替代选择。';
    }

    return {
      dividendYield,
      netYield,
      paybackPeriod,
      riskLevel,
      recommendation
    };
  }

  /**
   * 分析限售股解禁影响
   * 
   * @param unlockShares - 解禁股数
   * @param circulatingShares - 流通股数
   * @returns 解禁影响分析结果
   */
  static analyzeUnlockImpact(
    unlockShares: number, 
    circulatingShares: number
  ): UnlockImpactAnalysis {
    const unlockRatio = (unlockShares / circulatingShares) * 100;

    // 评估压力等级
    let pressureLevel: 'low' | 'medium' | 'high' | 'extreme';
    let potentialImpact: number;
    let riskAssessment: string;
    let tradingStrategy: string;

    if (unlockRatio < 5) {
      pressureLevel = 'low';
      potentialImpact = 2;
      riskAssessment = '解禁压力较小，对股价影响有限，市场消化能力较强。';
      tradingStrategy = '可以正常持有，关注解禁日前后的交易量变化。';
    } else if (unlockRatio < 15) {
      pressureLevel = 'medium';
      potentialImpact = 8;
      riskAssessment = '解禁压力适中，可能对股价造成一定冲击，需要关注市场情绪。';
      tradingStrategy = '建议在解禁前适当减仓，解禁后寻找低位买入机会。';
    } else if (unlockRatio < 30) {
      pressureLevel = 'high';
      potentialImpact = 15;
      riskAssessment = '解禁压力较大，可能对股价造成显著冲击，投资者需要谨慎应对。';
      tradingStrategy = '建议提前减仓避险，等待解禁压力释放后再考虑买入。';
    } else {
      pressureLevel = 'extreme';
      potentialImpact = 25;
      riskAssessment = '解禁压力极大，可能对股价造成严重冲击，存在较大投资风险。';
      tradingStrategy = '强烈建议提前清仓避险，短期内避免参与该股票交易。';
    }

    return {
      unlockRatio,
      pressureLevel,
      potentialImpact,
      riskAssessment,
      tradingStrategy
    };
  }

  /**
   * 格式化数字显示
   * 
   * @param num - 数字
   * @param unit - 单位
   * @returns 格式化后的字符串
   */
  static formatNumber(num: number, unit: string = ''): string {
    if (num >= 100000000) {
      return `${(num / 100000000).toFixed(2)}亿${unit}`;
    } else if (num >= 10000) {
      return `${(num / 10000).toFixed(2)}万${unit}`;
    } else {
      return `${num.toFixed(2)}${unit}`;
    }
  }

  /**
   * 格式化货币显示
   * 
   * @param amount - 金额
   * @returns 格式化后的货币字符串
   */
  static formatCurrency(amount: number): string {
    return new Intl.NumberFormat('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      minimumFractionDigits: 2
    }).format(amount);
  }

  /**
   * 格式化百分比显示
   * 
   * @param value - 数值
   * @returns 格式化后的百分比字符串
   */
  static formatPercentage(value: number): string {
    return `${value.toFixed(2)}%`;
  }

  /**
   * 获取股票投资建议
   * 
   * @param stockInfo - 股票基本信息
   * @returns 投资建议数组
   */
  static getInvestmentAdvice(stockInfo: StockBasicInfo): string[] {
    const advice: string[] = [];
    const equityAnalysis = this.analyzeEquityStructure(stockInfo);
    const dividendAnalysis = this.analyzeDividend(stockInfo);

    // 基于股本结构的建议
    if (equityAnalysis.liquidityLevel === 'low') {
      advice.push('该股流动性较低，适合长期持有，不建议频繁交易');
    } else if (equityAnalysis.liquidityLevel === 'high') {
      advice.push('该股流动性良好，可以灵活进行买卖操作');
    }

    // 基于股息的建议
    if (dividendAnalysis.dividendYield > 4) {
      advice.push('股息收益率较高，适合追求稳定收益的投资者');
    } else if (dividendAnalysis.dividendYield < 2) {
      advice.push('股息收益率较低，更适合追求资本增值的投资者');
    }

    // 基于市值的建议
    if (equityAnalysis.stockCategory === 'small') {
      advice.push('小盘股，成长性较好但风险相对较高');
    } else if (equityAnalysis.stockCategory === 'large') {
      advice.push('大盘股，相对稳定但成长性有限');
    }

    // 基于价格的建议
    const priceToIssue = stockInfo.currentPrice / stockInfo.issuePrice;
    if (priceToIssue > 3) {
      advice.push('当前价格相对发行价涨幅较大，注意估值风险');
    } else if (priceToIssue < 1.5) {
      advice.push('当前价格相对发行价涨幅有限，可能存在投资机会');
    }

    return advice;
  }

  /**
   * 生成股票基本属性报告
   * 
   * @param stockInfo - 股票基本信息
   * @returns 完整的分析报告
   */
  static generateStockReport(stockInfo: StockBasicInfo): {
    basicInfo: StockBasicInfo;
    equityAnalysis: EquityStructureAnalysis;
    dividendAnalysis: DividendAnalysis;
    investmentAdvice: string[];
    summary: string;
  } {
    const equityAnalysis = this.analyzeEquityStructure(stockInfo);
    const dividendAnalysis = this.analyzeDividend(stockInfo);
    const investmentAdvice = this.getInvestmentAdvice(stockInfo);

    // 生成总结
    const summary = `${stockInfo.stockName}（${stockInfo.stockCode}）是一只${
      equityAnalysis.stockCategory === 'small' ? '小盘' : 
      equityAnalysis.stockCategory === 'medium' ? '中盘' : '大盘'
    }股票，流通股比例为${equityAnalysis.circulatingRatio.toFixed(1)}%，
    股息收益率为${dividendAnalysis.dividendYield.toFixed(2)}%。
    该股${equityAnalysis.analysis}`;

    return {
      basicInfo: stockInfo,
      equityAnalysis,
      dividendAnalysis,
      investmentAdvice,
      summary
    };
  }
}