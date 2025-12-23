import { LearningOutline, PhaseContent, WeekContent, DayContent } from '@/types/learning';

export function parseLearningOutline(markdown: string): LearningOutline {
  const lines = markdown.split('\n');
  
  // Extract basic info
  const title = lines.find(line => line.startsWith('# '))?.replace('# ', '') || '';
  const subtitle = lines.find(line => line.startsWith('## 🎯'))?.replace('## 🎯 ', '') || '';
  const description = lines.find(line => line.includes('本课程旨'))?.trim() || '';
  
  // Extract schedule
  const scheduleSection = extractSection(lines, '## ⏰ 学习时间安排');
  const schedule = {
    totalWeeks: 10,
    dailyTime: '30分钟-1小时',
    frequency: '每周6天',
    goal: '第10周开始小额实盘操作'
  };
  
  // Extract phases
  const phases: PhaseContent[] = [];
  
  // Phase 1
  const phase1Section = extractSection(lines, '## 📚 第一阶段：实战基础准备（第1-4周）');
  if (phase1Section.length > 0) {
    phases.push({
      phase: 1,
      title: '实战基础准备',
      weeks: [1, 2, 3, 4],
      content: extractWeeks(phase1Section, 1, 4)
    });
  }
  
  // Phase 2
  const phase2Section = extractSection(lines, '## 📊 第二阶段：技术分析基础（第5-8周）');
  if (phase2Section.length > 0) {
    phases.push({
      phase: 2,
      title: '技术分析基础',
      weeks: [5, 6, 7, 8],
      content: extractWeeks(phase2Section, 5, 8)
    });
  }
  
  // Phase 3
  const phase3Section = extractSection(lines, '## 🛡️ 第三阶段：风险管理与实战（第9-10周）');
  if (phase3Section.length > 0) {
    phases.push({
      phase: 3,
      title: '风险管理与实战',
      weeks: [9, 10],
      content: extractWeeks(phase3Section, 9, 10)
    });
  }
  
  return {
    title,
    subtitle,
    description,
    schedule,
    phases,
    assessments: {
      weekly: ['每周末进行知识点测试', '及时发现和补强薄弱环节', '调整下周学习重点'],
      milestones: ['第4周：基础知识掌握评估', '第8周：技术分析能力评估', '第10周：综合投资能力评估'],
      practical: ['模拟交易成果统计', '选股成功率分析', '风险控制效果评估']
    },
    expectations: {
      week4: ['完成开户并熟练使用交易软件', '掌握A股基本交易规则', '具备基本的看盘能力'],
      week8: ['能够进行基本的技术分析', '理解主要财务指标', '具备初步的选股能力'],
      week12: ['建立完整的投资体系', '具备风险控制能力', '可以开始小额实盘操作']
    },
    reminders: [
      '严格按照进度学习，不要急于求成',
      '前10周只进行模拟交易，不投入真实资金',
      '保持学习记录，定期回顾和总结',
      '遇到问题及时咨询，不要盲目操作'
    ]
  };
}

function extractSection(lines: string[], startMarker: string): string[] {
  const startIndex = lines.findIndex(line => line.includes(startMarker));
  if (startIndex === -1) return [];
  
  let endIndex = lines.length;
  for (let i = startIndex + 1; i < lines.length; i++) {
    if (lines[i].startsWith('## ')) {
      endIndex = i;
      break;
    }
  }
  
  return lines.slice(startIndex + 1, endIndex);
}

function extractWeeks(lines: string[], startWeek: number, endWeek: number): WeekContent[] {
  const weeks: WeekContent[] = [];
  
  for (let weekNum = startWeek; weekNum <= endWeek; weekNum++) {
    const weekSection = extractWeekSection(lines, weekNum);
    if (weekSection.length > 0) {
      weeks.push(parseWeekContent(weekSection, weekNum));
    }
  }
  
  return weeks;
}

function extractWeekSection(lines: string[], weekNum: number): string[] {
  const weekMarker = `### 第${weekNum}周：`;
  const startIndex = lines.findIndex(line => line.includes(weekMarker));
  if (startIndex === -1) return [];
  
  let endIndex = lines.length;
  for (let i = startIndex + 1; i < lines.length; i++) {
    if (lines[i].startsWith('### 第') && lines[i].includes('周：')) {
      endIndex = i;
      break;
    }
  }
  
  return lines.slice(startIndex, endIndex);
}

function parseWeekContent(lines: string[], weekNum: number): WeekContent {
  const title = lines[0]?.replace(`### 第${weekNum}周：`, '').trim() || '';
  const goal = lines.find(line => line.includes('**学习目标**'))?.replace('**学习目标**：', '').trim() || '';
  
  const days: DayContent[] = [];
  let currentDay: DayContent | null = null;
  
  for (const line of lines) {
    if (line.startsWith('#### 第') && line.includes('天：')) {
      if (currentDay) {
        days.push(currentDay);
      }
      
      const dayMatch = line.match(/第(\d+)天：(.+)/);
      if (dayMatch) {
        currentDay = {
          day: parseInt(dayMatch[1]),
          title: dayMatch[2],
          content: []
        };
      }
    } else if (currentDay && line.startsWith('- ')) {
      currentDay.content.push(line.replace('- ', ''));
    } else if (currentDay && line.includes('**重点**：')) {
      currentDay.highlight = line.replace('**重点**：', '');
    }
  }
  
  if (currentDay) {
    days.push(currentDay);
  }
  
  return {
    week: weekNum,
    title,
    goal,
    days
  };
}