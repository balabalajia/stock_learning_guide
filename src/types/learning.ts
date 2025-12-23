export interface DayContent {
  day: number;
  title: string;
  content: string[];
  highlight?: string;
}

export interface WeekContent {
  week: number;
  title: string;
  goal: string;
  days: DayContent[];
}

export interface PhaseContent {
  phase: number;
  title: string;
  weeks: number[];
  content: WeekContent[];
}

export interface LearningOutline {
  title: string;
  subtitle: string;
  description: string;
  schedule: {
    totalWeeks: number;
    dailyTime: string;
    frequency: string;
    goal: string;
  };
  phases: PhaseContent[];
  assessments: {
    weekly: string[];
    milestones: string[];
    practical: string[];
  };
  expectations: {
    week4: string[];
    week8: string[];
    week12: string[];
  };
  reminders: string[];
}

/**
 * 学习目标接口
 */
export interface LearningObjective {
  text: string;
  completed: boolean;
}

/**
 * 核心知识点接口
 */
export interface KeyTopic {
  title: string;
  subtopics: string[];
  completed: boolean;
}

/**
 * 重点难点提示接口
 */
export interface ImportantTips {
  title: string;
  content: string[];
  completed: boolean;
}

/**
 * 实战案例分析接口
 */
export interface CaseStudy {
  title: string;
  content: string[];
  completed: boolean;
}

/**
 * 课后练习接口
 */
export interface Exercise {
  title: string;
  content: string[];
  completed: boolean;
  /** 对应的答案内容，如果有的话 */
  answer?: ExerciseAnswer;
  /** 是否显示答案 */
  showAnswer?: boolean;
}

/**
 * 练习答案解析接口
 */
export interface ExerciseAnswer {
  title: string;
  content: string[];
  completed: boolean;
}

/**
 * 每日学习数据接口
 */
export interface DayLearningData {
  title: string;
  estimatedTime: string;
  objectives: LearningObjective[];
  keyTopics: KeyTopic[];
  importantTips: ImportantTips[];
  caseStudies: CaseStudy[];
  exercises: Exercise[];
  exerciseAnswers: ExerciseAnswer[];
}