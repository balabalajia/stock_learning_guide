/**
 * 通用组件导出
 * 统一管理分天材料中通用的组件
 */

// 详细页面组件
export { LearningOverview } from './details/LearningOverview';

export { DetailPageFooter } from './details/DetailPageFooter';

// 布局组件
export { DetailPageLayout } from './layouts/DetailPageLayout';
export { LearningContentCard } from './layouts/LearningContentCard';
export { LearningObjectives } from './layouts/LearningObjectives';

// 学习相关组件
export { default as LearningProgress } from './learning/LearningProgress';
export { LearningGoals } from './learning/LearningGoals';
export { LearningHeader } from './learning/LearningHeader';

// 目录导航组件
export { TableOfContents } from './TableOfContents';
export { FloatingTOC } from './FloatingTOC';
export { DayContentTOC } from './DayContentTOC';
export { LeftSidebar } from './LeftSidebar';