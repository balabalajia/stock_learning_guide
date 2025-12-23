/**
 * Markdown学习内容解析工具
 * 用于解析每日学习文档，提取学习目标和核心知识点
 */

import { DayLearningData, LearningObjective, KeyTopic, ImportantTips, CaseStudy, Exercise, ExerciseAnswer } from '../types/learning';

/**
 * 页面元数据接口
 * 用于定义每天学习页面的基本信息
 */
export interface PageMetadata {
  /** 页面标题 */
  title: string;
  /** 页面描述 */
  description: string;
  /** 图标名称（Lucide图标） */
  iconName: string;
  /** 预计学习时间 */
  estimatedTime: string;
  /** 当前天数 */
  dayNumber: number;
  /** 完成提示文本 */
  completionText: string;
}

/**
 * 从文本内容中提取加粗文本（被**包围的内容）
 * @param content - 包含markdown格式的文本内容数组
 * @returns 提取出的加粗文本数组，如果没有加粗内容则返回空数组
 */
export function extractBoldContent(content: string[]): string[] {
  const boldTexts: string[] = [];
  
  for (const line of content) {
    // 使用正则表达式匹配 **text** 格式的加粗内容
    const boldMatches = line.match(/\*\*([^*]+)\*\*/g);
    if (boldMatches) {
      boldMatches.forEach(match => {
        // 移除 ** 标记，只保留文本内容
        const boldText = match.replace(/\*\*/g, '').trim();
        if (boldText && !boldTexts.includes(boldText)) {
          boldTexts.push(boldText);
        }
      });
    }
  }
  
  return boldTexts;
}

/**
 * 解析页面元数据
 * 从markdown内容中提取页面的基本信息
 * @param markdownContent - markdown文档的完整内容
 * @param dayNumber - 学习天数
 * @returns 页面元数据对象
 */
export function parsePageMetadata(markdownContent: string, dayNumber: number): PageMetadata {
  const lines = markdownContent.split('\n');
  
  // 提取标题
  const title = extractTitle(lines) || `第${dayNumber}天学习内容`;
  
  // 提取描述（通常在标题后的第一段文字）
  const description = extractDescription(lines) || `第${dayNumber}天的学习内容和实践练习`;
  
  // 提取预计时间
  const estimatedTime = extractEstimatedTime(lines) || '45分钟';
  
  // 根据天数确定图标（可以根据内容主题智能选择）
  const iconName = determineIconByDay(dayNumber, markdownContent);
  
  // 生成完成提示文本
  const completionText = `完成第${dayNumber}天学习后，可以继续学习第${dayNumber + 1}天内容`;
  
  return {
    title,
    description,
    iconName,
    estimatedTime,
    dayNumber,
    completionText
  };
}

/**
 * 解析markdown文档内容，提取学习数据
 * @param markdownContent - markdown文档的完整内容
 * @param dayNumber - 学习天数
 * @returns 解析后的学习数据对象
 */
export function parseMarkdownContent(markdownContent: string, dayNumber: number): DayLearningData {
  const lines = markdownContent.split('\n');
  
  // 提取标题和预计时间
  const title = extractTitle(lines);
  const estimatedTime = extractEstimatedTime(lines);
  
  // 提取学习目标
  const objectives = extractObjectives(lines);
  
  // 提取核心知识点
  const keyTopics = extractKeyTopics(lines);
  
  // 提取新增内容部分
  const importantTips = extractImportantTips(lines);
  const caseStudies = extractCaseStudies(lines);
  const exercises = extractExercises(lines);
  const exerciseAnswers = extractExerciseAnswers(lines);
  
  // 匹配练习题与答案
  const exercisesWithAnswers = matchExercisesWithAnswers(exercises, exerciseAnswers);
  
  return {
    title,
    estimatedTime,
    objectives,
    keyTopics,
    importantTips,
    caseStudies,
    exercises: exercisesWithAnswers,
    exerciseAnswers,
  };
}

/**
 * 从markdown内容中提取标题
 * @param lines - markdown文档的行数组
 * @returns 提取的标题
 */
function extractTitle(lines: string[]): string {
  for (const line of lines) {
    if (line.startsWith('# 第') && line.includes('天学习内容：')) {
      // 提取冒号后的内容作为标题
      const match = line.match(/：(.+)$/);
      return match ? match[1] : '';
    }
  }
  return '';
}

/**
 * 从markdown内容中提取预计学习时间
 * @param lines - markdown文档的行数组
 * @returns 提取的预计时间
 */
function extractEstimatedTime(lines: string[]): string {
  for (const line of lines) {
    if (line.includes('**预计学习时间**：')) {
      const match = line.match(/：(.+)$/);
      return match ? match[1] : '60-90分钟';
    }
  }
  return '60-90分钟';
}

/**
 * 从markdown内容中提取学习目标
 * @param lines - markdown文档的行数组
 * @returns 学习目标数组
 */
function extractObjectives(lines: string[]): LearningObjective[] {
  const objectives: LearningObjective[] = [];
  let inObjectivesSection = false;
  
  for (const line of lines) {
    // 检测是否进入学习目标部分
    if (line.includes('## 今日学习目标')) {
      inObjectivesSection = true;
      continue;
    }
    
    // 检测是否离开学习目标部分
    if (inObjectivesSection && line.startsWith('##') && !line.includes('今日学习目标')) {
      break;
    }
    
    // 提取以 "- " 开头的目标项
    if (inObjectivesSection && line.trim().startsWith('- ')) {
      const text = line.trim().substring(2).trim();
      // 放宽判断条件，只过滤明显不是学习目标的内容
      if (text && !text.match(/^(注意|提示|备注|说明)[:：]/)) {
        objectives.push({
          text,
          completed: false
        });
      }
    }
  }
  
  return objectives;
}

/**
 * 从markdown内容中提取核心知识点
 * @param lines - markdown文档的行数组
 * @returns 核心知识点数组
 */
function extractKeyTopics(lines: string[]): KeyTopic[] {
  const keyTopics: KeyTopic[] = [];
  let inCoreSection = false;
  let currentTopic: KeyTopic | null = null;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // 检测是否进入核心知识点解析部分（跳过今日学习目标部分）
    if (line.includes('## 核心知识点解析') || 
        (line.startsWith('### ') && !line.includes('今日学习目标') && !inCoreSection)) {
      inCoreSection = true;
      // 如果是三级标题，直接处理
      if (line.startsWith('### ')) {
        const title = line.substring(4).trim();
        const cleanTitle = title.replace(/^\d+\.\s*/, '');
        
        currentTopic = {
          title: cleanTitle,
          subtopics: [],
          completed: false
        };
      }
      continue;
    }
    
    // 检测是否离开核心知识点解析部分（遇到其他二级标题）
    if (inCoreSection && line.startsWith('## ') && 
        !line.includes('核心知识点解析') && 
        !line.includes('今日学习目标')) {
      break;
    }
    
    if (inCoreSection) {
      // 检测三级标题（### 开头）作为主要知识点
      if (line.startsWith('### ')) {
        // 保存前一个topic
        if (currentTopic) {
          keyTopics.push(currentTopic);
        }
        
        // 创建新的topic
        const title = line.substring(4).trim();
        // 移除数字前缀（如 "1. "）
        const cleanTitle = title.replace(/^\d+\.\s*/, '');
        
        currentTopic = {
          title: cleanTitle,
          subtopics: [],
          completed: false
        };
      }
      
      // 检测四级标题（#### 开头）作为子主题
      else if (line.startsWith('#### ') && currentTopic) {
        const subtopic = line.substring(5).trim();
        // 过滤掉一些非知识点的标题
        if (!subtopic.includes('案例') && !subtopic.includes('示例') && !subtopic.includes('注意') && !subtopic.includes('提醒')) {
          currentTopic.subtopics.push(subtopic);
        }
      }
    }
  }
  
  // 保存最后一个topic
  if (currentTopic) {
    keyTopics.push(currentTopic);
  }
  
  return keyTopics;
}

/**
 * 从文件路径加载并解析markdown文档
 * @param filePath - markdown文件的路径
 * @param dayNumber - 学习天数
 * @returns Promise<DayLearningData> 解析后的学习数据
 */
export async function loadAndParseMarkdown(filePath: string, dayNumber: number): Promise<DayLearningData> {
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Failed to load markdown file: ${response.statusText}`);
    }
    
    const content = await response.text();
    return parseMarkdownContent(content, dayNumber);
  } catch (error) {
    console.error(`Error loading markdown file ${filePath}:`, error);
    
    // 返回默认数据结构
    return {
      title: `第${dayNumber}天学习内容`,
      estimatedTime: '60-90分钟',
      objectives: [],
      keyTopics: [],
      importantTips: [],
      caseStudies: [],
      exercises: [],
      exerciseAnswers: [],
      };
  }
}

/**
 * 根据天数获取对应的markdown文件路径
 * @param dayNumber - 学习天数
 * @returns markdown文件的路径
 */
export function getMarkdownFilePath(dayNumber: number): string {
  return `/markdown_details/第${dayNumber}天学习内容-${getFileNameByDay(dayNumber)}.md`;
}

/**
 * 从markdown内容中提取指定知识点的详细内容
 * @param markdownContent - markdown文档的完整内容
 * @param topicTitle - 知识点标题
 * @returns 知识点的详细内容（不包含标题）
 */
export function extractTopicContent(markdownContent: string, topicTitle: string): string {
  const lines = markdownContent.split('\n');
  let inTargetSection = false;
  const contentLines: string[] = [];
  let targetLevel = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // 检测是否找到目标标题
    if (line.startsWith('### ') && line.includes(topicTitle)) {
      inTargetSection = true;
      targetLevel = 3; // 三级标题
      // 不包含标题本身，只提取正文内容
      continue;
    }
    
    // 如果已经在目标章节中
    if (inTargetSection) {
      // 检测是否遇到同级或更高级的标题（结束当前章节）
      if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ')) {
        const currentLevel = line.startsWith('# ') ? 1 : line.startsWith('## ') ? 2 : 3;
        if (currentLevel <= targetLevel) {
          break; // 遇到同级或更高级标题，结束提取
        }
      }
      
      // 添加内容行
      contentLines.push(line);
    }
  }
  
  return contentLines.join('\n').trim();
}

/**
 * 从文件路径加载markdown并提取指定知识点内容
 * @param filePath - markdown文件的路径
 * @param topicTitle - 知识点标题
 * @returns Promise<string> 知识点的详细内容
 */
export async function loadTopicContent(filePath: string, topicTitle: string): Promise<string> {
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`Failed to load markdown file: ${response.statusText}`);
    }
    
    const content = await response.text();
    return extractTopicContent(content, topicTitle);
  } catch (error) {
    console.error(`Error loading topic content from ${filePath}:`, error);
    return `# ${topicTitle}\n\n内容加载失败，请稍后重试。`;
  }
}

/**
 * 根据天数获取对应的文件名后缀
 * @param dayNumber - 学习天数
 * @returns 文件名后缀
 */
function getFileNameByDay(dayNumber: number): string {
  const fileNameMap: Record<number, string> = {
    1: '券商选择攻略',
    2: '开户流程详解',
    3: '交易费用全解析',
    4: '银证转账与资金管理',
    5: '交易软件安装与设置',
    6: '本周总结与实践',
    7: 'A股交易时间与制度',
    8: '涨跌停板制度详解',
    9: '委托方式与成交规则',
    10: '不同板块交易规则',
    11: '股票代码与分类',
    12: '模拟交易实践',
    13: '股票基本属性',
    14: '价格相关概念',
    15: '成交量相关指标',
    16: '市场情绪指标',
    17: '分红除权除息',
    18: '综合练习',
    19: '软件界面详解',
    20: '分时图解读',
    21: '盘口信息解读',
    22: 'K线图入门',
    23: '基础技术指标',
    24: '第一阶段总结',
    25: '单根K线形态',
    26: '两根K线组合',
    27: '三根K线组合',
    28: 'K线形态实战',
    29: '趋势线基础',
    30: '支撑位与阻力位',
    31: '均线系统详解',
    32: 'MACD指标深入',
    33: 'RSI指标应用',
    34: 'KDJ指标详解',
    35: '成交量分析技巧',
    36: '技术指标综合应用',
    37: '市盈率PE详解',
    38: '市净率PB应用',
    39: '净资产收益率ROE',
    40: '营收和利润指标',
    41: '财务报表快速阅读',
    42: '基本面选股初步',
    43: '价值投资选股法',
    44: '成长投资选股法',
    45: '技术分析选股法',
    46: '行业和主题选股',
    47: '选股实战练习',
    48: '第二阶段总结',
    49: '资金分配原则',
    50: '分批建仓策略',
    51: '加仓减仓技巧',
    52: '现金管理',
    53: '组合管理',
    54: '仓位管理实践',
    55: '止损策略详解',
    56: '止盈策略应用',
    57: '心理建设',
    58: '风险控制案例',
    59: '建立交易系统',
    60: '开始实盘投资'
  };
  
  return fileNameMap[dayNumber] || `第${dayNumber}天内容`;
}

/**
 * 从markdown内容中提取重点难点提示
 * @param lines - markdown文档的行数组
 * @returns 重点难点提示数组
 */
function extractImportantTips(lines: string[]): ImportantTips[] {
  const tips: ImportantTips[] = [];
  let inTipsSection = false;
  let currentTip: ImportantTips | null = null;
  
  for (const line of lines) {
    // 检测是否进入重点难点提示部分
    if (line.trim() === '## 重点难点提示') {
      inTipsSection = true;
      continue;
    }
    
    // 检测是否离开重点难点提示部分
    if (inTipsSection && line.startsWith('## ') && !line.includes('重点难点提示')) {
      if (currentTip) {
        tips.push(currentTip);
        currentTip = null; // 避免重复添加
      }
      break;
    }
    
    if (inTipsSection) {
      // 检测三级标题作为提示分类
      if (line.startsWith('### ')) {
        if (currentTip) {
          tips.push(currentTip);
        }
        currentTip = {
          title: line.substring(4).trim(),
          content: [],
          completed: false
        };
      }
      // 收集内容（排除空行和分隔线）
      else if (currentTip && line.trim() && !line.startsWith('#') && !line.startsWith('---')) {
        // 处理列表项和普通文本
        const cleanLine = line.trim();
        if (cleanLine.startsWith('- ') || cleanLine.startsWith('* ') || cleanLine.match(/^\d+\./)) {
          currentTip.content.push(cleanLine);
        } else if (cleanLine.startsWith('**') || !cleanLine.startsWith('-')) {
          currentTip.content.push(cleanLine);
        }
      }
    }
  }
  
  if (currentTip) {
    tips.push(currentTip);
  }
  
  return tips;
}

/**
 * 从markdown内容中提取实战案例分析
 * @param lines - markdown文档的行数组
 * @returns 实战案例分析数组
 */
function extractCaseStudies(lines: string[]): CaseStudy[] {
  const cases: CaseStudy[] = [];
  let inCaseSection = false;
  let currentCase: CaseStudy | null = null;
  
  for (const line of lines) {
    // 检测是否进入实战案例分析部分
    const trimmed = line.trim();
    if (/^##\s*(实战案例分析|实战演练)/.test(trimmed)) {
      inCaseSection = true;
      continue;
    }
    
    // 检测是否离开实战案例分析部分
    if (inCaseSection && line.startsWith('## ') && !line.includes('实战案例分析') && !line.includes('实战演练')) {
      if (currentCase) {
        cases.push(currentCase);
        currentCase = null; // 避免重复添加
      }
      break;
    }
    
    if (inCaseSection) {
      // 检测三级标题作为案例标题
      if (line.startsWith('### ')) {
        if (currentCase) {
          cases.push(currentCase);
        }
        currentCase = {
          title: line.substring(4).trim(),
          content: [],
          completed: false
        };
      }
      // 收集内容（排除空行和分隔线）
      else if (currentCase && line.trim() && !line.startsWith('#') && !line.startsWith('---')) {
        const cleanLine = line.trim();
        if (cleanLine.startsWith('- ') || cleanLine.startsWith('* ') || cleanLine.match(/^\d+\./)) {
          currentCase.content.push(cleanLine);
        } else if (cleanLine.startsWith('**') || cleanLine.includes('：') || !cleanLine.startsWith('-')) {
          currentCase.content.push(cleanLine);
        }
      }
    }
  }
  
  if (currentCase) {
    cases.push(currentCase);
  }
  
  return cases;
}

/**
 * 从markdown内容中提取课后练习
 * @param lines - markdown文档的行数组
 * @returns 课后练习数组
 */
function extractExercises(lines: string[]): Exercise[] {
  const exercises: Exercise[] = [];
  let inExerciseSection = false;
  let currentExercise: Exercise | null = null;
  
  for (const line of lines) {
    // 检测是否进入课后练习部分
    if (line.trim() === '## 课后练习') {
      inExerciseSection = true;
      continue;
    }
    
    // 检测是否离开课后练习部分
    if (inExerciseSection && line.startsWith('## ') && !line.includes('课后练习')) {
      if (currentExercise) {
        exercises.push(currentExercise);
        currentExercise = null; // 避免重复添加
      }
      break;
    }
    
    if (inExerciseSection) {
      // 检测三级标题作为练习标题
      if (line.startsWith('### ')) {
        if (currentExercise) {
          exercises.push(currentExercise);
        }
        currentExercise = {
          title: line.substring(4).trim(),
          content: [],
          completed: false
        };
      }
      // 收集内容（排除空行和分隔线）
      else if (currentExercise && line.trim() && !line.startsWith('#') && !line.startsWith('---')) {
        const cleanLine = line.trim();
        if (cleanLine.startsWith('- ') || cleanLine.startsWith('* ') || cleanLine.match(/^\d+\./)) {
          currentExercise.content.push(cleanLine);
        } else if (cleanLine.startsWith('**') || cleanLine.includes('：') || !cleanLine.startsWith('-')) {
          currentExercise.content.push(cleanLine);
        }
      }
    }
  }
  
  if (currentExercise) {
    exercises.push(currentExercise);
  }
  
  return exercises;
}

/**
 * 从markdown内容中提取练习答案解析
 * @param lines - markdown文档的行数组
 * @returns 练习答案解析数组
 */
function extractExerciseAnswers(lines: string[]): ExerciseAnswer[] {
  const answers: ExerciseAnswer[] = [];
  let inAnswerSection = false;
  let currentAnswer: ExerciseAnswer | null = null;
  
  for (const line of lines) {
    // 检测是否进入练习答案解析部分
    if (line.trim() === '## 练习答案解析') {
      inAnswerSection = true;
      continue;
    }
    
    // 检测是否离开练习答案解析部分
    if (inAnswerSection && line.startsWith('## ') && !line.includes('练习答案解析')) {
      if (currentAnswer) {
        answers.push(currentAnswer);
        currentAnswer = null; // 避免重复添加
      }
      break;
    }
    
    if (inAnswerSection) {
      // 检测三级标题作为答案标题
      if (line.startsWith('### ')) {
        if (currentAnswer) {
          answers.push(currentAnswer);
        }
        currentAnswer = {
          title: line.substring(4).trim(),
          content: [],
          completed: false
        };
      }
      // 收集内容（排除空行和分隔线）
      else if (currentAnswer && line.trim() && !line.startsWith('#') && !line.startsWith('---')) {
        const cleanLine = line.trim();
        if (cleanLine.startsWith('- ') || cleanLine.startsWith('* ') || cleanLine.match(/^\d+\./)) {
          currentAnswer.content.push(cleanLine);
        } else if (cleanLine.startsWith('**') || cleanLine.includes('：') || !cleanLine.startsWith('-')) {
          currentAnswer.content.push(cleanLine);
        }
      }
    }
  }
  
  if (currentAnswer) {
    answers.push(currentAnswer);
  }
  
  return answers;
}

/**
 * 匹配练习题与对应的答案
 * @param exercises - 练习题数组
 * @param exerciseAnswers - 答案数组
 * @returns 包含答案信息的练习题数组
 */
function matchExercisesWithAnswers(exercises: Exercise[], exerciseAnswers: ExerciseAnswer[]): Exercise[] {
  return exercises.map(exercise => {
    // 尝试通过标题匹配找到对应的答案
    const matchingAnswer = findMatchingAnswer(exercise, exerciseAnswers);
    
    return {
      ...exercise,
      answer: matchingAnswer,
      showAnswer: true // 默认显示答案
    };
  });
}

/**
 * 为练习题查找匹配的答案
 * @param exercise - 练习题
 * @param exerciseAnswers - 答案数组
 * @returns 匹配的答案或undefined
 */
function findMatchingAnswer(exercise: Exercise, exerciseAnswers: ExerciseAnswer[]): ExerciseAnswer | undefined {
  // 提取练习题的编号（如"练习1"、"练习2"等）
  const exerciseNumber = extractExerciseNumber(exercise.title);
  
  if (exerciseNumber) {
    // 查找包含相同编号的答案
    return exerciseAnswers.find(answer => {
      const answerNumber = extractExerciseNumber(answer.title);
      return answerNumber === exerciseNumber;
    });
  }
  
  // 如果无法通过编号匹配，尝试通过标题相似度匹配
  return exerciseAnswers.find(answer => {
    const exerciseTitle = exercise.title.toLowerCase().replace(/[^\w\u4e00-\u9fa5]/g, '');
    const answerTitle = answer.title.toLowerCase().replace(/[^\w\u4e00-\u9fa5]/g, '');
    
    // 检查答案标题是否包含练习标题的关键词
    return answerTitle.includes(exerciseTitle) || exerciseTitle.includes(answerTitle);
  });
}

/**
 * 从标题中提取练习编号
 * @param title - 标题文本
 * @returns 练习编号或null
 */
function extractExerciseNumber(title: string): string | null {
  // 匹配"练习1"、"练习2"、"练习1答案"等格式
  const match = title.match(/练习(\d+)/);
  return match ? match[1] : null;
}

/**
 * 提取描述信息
 * 从markdown内容中提取页面描述，通常是标题后的第一段文字
 * @param lines - markdown文档的行数组
 * @returns 提取的描述文本
 */
function extractDescription(lines: string[]): string {
  let foundTitle = false;
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // 跳过标题行
    if (trimmedLine.startsWith('#')) {
      foundTitle = true;
      continue;
    }
    
    // 找到标题后的第一个非空行作为描述
    if (foundTitle && trimmedLine && !trimmedLine.startsWith('##')) {
      // 清理markdown格式
      return trimmedLine
        .replace(/\*\*/g, '') // 移除加粗标记
        .replace(/\*/g, '')   // 移除斜体标记
        .replace(/`/g, '')    // 移除代码标记
        .trim();
    }
  }
  
  return '';
}

/**
 * 根据天数和内容确定图标
 * 基于学习内容的主题智能选择合适的图标
 * @param dayNumber - 学习天数
 * @param content - markdown内容
 * @returns Lucide图标名称
 */
function determineIconByDay(dayNumber: number, content: string): string {
  const lowerContent = content.toLowerCase();
  
  // 根据内容关键词确定图标
  if (lowerContent.includes('券商') || lowerContent.includes('开户')) {
    return 'Building2';
  } else if (lowerContent.includes('费用') || lowerContent.includes('佣金') || lowerContent.includes('计算')) {
    return 'Calculator';
  } else if (lowerContent.includes('交易') || lowerContent.includes('买卖')) {
    return 'TrendingUp';
  } else if (lowerContent.includes('涨停') || lowerContent.includes('跌停') || lowerContent.includes('价格')) {
    return 'BarChart3';
  } else if (lowerContent.includes('软件') || lowerContent.includes('app') || lowerContent.includes('设置')) {
    return 'Smartphone';
  } else if (lowerContent.includes('资金') || lowerContent.includes('银行') || lowerContent.includes('转账')) {
    return 'CreditCard';
  } else if (lowerContent.includes('时间') || lowerContent.includes('制度') || lowerContent.includes('规则')) {
    return 'Clock';
  } else if (lowerContent.includes('股票') || lowerContent.includes('代码') || lowerContent.includes('分类')) {
    return 'Hash';
  } else if (lowerContent.includes('模拟') || lowerContent.includes('实践') || lowerContent.includes('练习')) {
    return 'Play';
  } else if (lowerContent.includes('属性') || lowerContent.includes('基本') || lowerContent.includes('概念')) {
    return 'Info';
  } else if (lowerContent.includes('成交量') || lowerContent.includes('指标')) {
    return 'BarChart';
  } else if (lowerContent.includes('情绪') || lowerContent.includes('市场')) {
    return 'Activity';
  } else if (lowerContent.includes('分红') || lowerContent.includes('除权') || lowerContent.includes('除息')) {
    return 'Gift';
  } else if (lowerContent.includes('综合') || lowerContent.includes('总结') || lowerContent.includes('复习')) {
    return 'BookOpen';
  }
  
  // 默认图标
  return 'TrendingUp';
}
