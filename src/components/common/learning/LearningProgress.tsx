import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Circle, Clock, Target, BookOpen, Award, AlertTriangle, FileText, Edit, CheckSquare, Book, ChevronDown, ChevronUp } from 'lucide-react';
import { DayLearningData, LearningObjective, KeyTopic, ImportantTips, CaseStudy, Exercise } from '@/types/learning';
import { loadAndParseMarkdown, getMarkdownFilePath, extractBoldContent } from '@/utils/markdownParser';
import KnowledgePointModal from '@/components/common/KnowledgePointModal';
import MarkdownRenderer from '@/components/common/MarkdownRenderer';
import { TopicContentRenderer } from './TopicContentRenderer';
import { Button } from '@/components/ui/button';


/**
 * 学习进度组件的属性接口
 */
interface LearningProgressProps {
  className?: string;
  currentDay: number;
}

/**
 * 学习进度组件
 * 显示当前学习进度、学习目标和核心知识点
 * 
 * @param className - 可选的CSS类名
 * @param currentDay - 当前学习的天数
 * @returns {JSX.Element} 学习进度展示组件
 */
const LearningProgress = ({ className, currentDay }: LearningProgressProps) => {
  // 学习数据状态管理
  const [learningData, setLearningData] = useState<DayLearningData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // 使用状态管理学习目标和知识点的完成状态
  const [objectives, setObjectives] = useState<LearningObjective[]>([]);
  const [keyTopics, setKeyTopics] = useState<KeyTopic[]>([]);
  
  // 新增卡片的状态管理
  const [importantTips, setImportantTips] = useState<ImportantTips[]>([]);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  
  // 知识点弹窗状态管理
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  
  // 卡片展开状态管理
  const [allExpanded, setAllExpanded] = useState(true); // 默认全部展开
  const [expandedCards, setExpandedCards] = useState<{
    keyTopics: boolean[];
    importantTips: boolean[];
    caseStudies: boolean[];
    exercises: boolean[];
  }>({
    keyTopics: [],
    importantTips: [],
    caseStudies: [],
    exercises: [],
  });

  // 当currentDay变化时，加载对应的学习数据
  useEffect(() => {
    const loadLearningData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const filePath = getMarkdownFilePath(currentDay);
        const data = await loadAndParseMarkdown(filePath, currentDay);
        
        setLearningData(data);
        setObjectives(data.objectives);
        setKeyTopics(data.keyTopics);
        setImportantTips(data.importantTips);
        setCaseStudies(data.caseStudies);
        setExercises(data.exercises);
        
        // 初始化展开状态（默认全部展开）
        const initialExpandedCards = {
          keyTopics: new Array(data.keyTopics.length).fill(true),
          importantTips: new Array(data.importantTips.length).fill(true),
          caseStudies: new Array(data.caseStudies.length).fill(true),
          exercises: new Array(data.exercises.length).fill(true),

        };
        
        setExpandedCards(initialExpandedCards);
      } catch (err) {
        console.error('Failed to load learning data:', err);
        setError('加载学习内容失败，请稍后重试');
        
        // 设置默认数据
        const defaultData: DayLearningData = {
          title: `第${currentDay}天学习内容`,
          estimatedTime: '60-90分钟',
          objectives: [],
          keyTopics: [],
          importantTips: [],
          caseStudies: [],
          exercises: [],
          exerciseAnswers: []
        };
        setLearningData(defaultData);
        setObjectives([]);
        setKeyTopics([]);
        setImportantTips([]);
        setCaseStudies([]);
        setExercises([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadLearningData();
  }, [currentDay]);

  // 计算学习目标完成进度
  const completedObjectives = objectives.filter(obj => obj.completed).length;
  const progressPercentage = (completedObjectives / objectives.length) * 100;
  
  /**
   * 切换学习目标的完成状态
   * @param index - 学习目标的索引
   */
  const toggleObjective = (index: number) => {
    setObjectives(prev => prev.map((obj, idx) => 
      idx === index ? { ...obj, completed: !obj.completed } : obj
    ));
  };

  /**
   * 打开知识点详情弹窗
   * @param index - 知识点的索引
   */
  const openTopicModal = (index: number) => {
    const topic = keyTopics[index];
    if (topic) {
      setSelectedTopic(topic.title);
      setIsModalOpen(true);
    }
  };
  
  /**
   * 打开重点难点提示详情弹窗
   * @param index - 提示的索引
   */
  const openImportantTipModal = (index: number) => {
    const tip = importantTips[index];
    if (tip) {
      setSelectedTopic(tip.title);
      setIsModalOpen(true);
    }
  };
  
  /**
   * 打开实战案例分析详情弹窗
   * @param index - 案例的索引
   */
  const openCaseStudyModal = (index: number) => {
    const caseStudy = caseStudies[index];
    if (caseStudy) {
      setSelectedTopic(caseStudy.title);
      setIsModalOpen(true);
    }
  };
  
  /**
   * 打开课后练习详情弹窗
   * @param index - 练习的索引
   */
  const openExerciseModal = (index: number) => {
    const exercise = exercises[index];
    if (exercise) {
      setSelectedTopic(exercise.title);
      setIsModalOpen(true);
    }
  };
  
  /**
   * 关闭知识点详情弹窗
   */
  const closeTopicModal = () => {
    setIsModalOpen(false);
    setSelectedTopic('');
  };
  
  /**
   * 全部展开/收起切换
   */
  const toggleAllExpanded = () => {
    const newExpandedState = !allExpanded;
    setAllExpanded(newExpandedState);
    
    // 统一更新所有卡片类型的展开状态
    setExpandedCards({
      keyTopics: new Array(keyTopics.length).fill(newExpandedState),
      importantTips: new Array(importantTips.length).fill(newExpandedState),
      caseStudies: new Array(caseStudies.length).fill(newExpandedState),
      exercises: new Array(exercises.length).fill(newExpandedState),
    });
  };
  
  /**
   * 切换单个卡片的展开状态
   * @param cardType - 卡片类型
   * @param index - 卡片索引
   */
  const toggleCardExpanded = (cardType: keyof typeof expandedCards, index: number) => {
    setExpandedCards(prev => ({
      ...prev,
      [cardType]: prev[cardType].map((expanded, idx) => 
        idx === index ? !expanded : expanded
      )
    }));
  };

  /**
   * 切换练习答案的显示状态
   * @param index - 练习的索引
   */
  const toggleExerciseAnswer = (index: number) => {
    setExercises(prev => 
      prev.map((exercise, idx) => 
        idx === index ? { ...exercise, showAnswer: !exercise.showAnswer } : exercise
      )
    );
  };


  // 显示加载状态
  if (loading) {
    return (
      <div className="space-y-6">
        <Card className="shadow-elegant">
          <CardContent className="p-6">
            <div className="flex items-center justify-center">
              <div className="text-muted-foreground">正在加载学习内容...</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 显示错误状态
  if (error || !learningData) {
    return (
      <div className="space-y-6">
        <Card className="shadow-elegant">
          <CardContent className="p-6">
            <div className="flex items-center justify-center text-red-500">
              {error || '学习内容加载失败'}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 学习进度与目标栏目 */}
      <div className="space-y-6">

        {/* 学习目标卡片 */}
        <Card className="shadow-elegant" id="toc-objectives-0" data-section="toc-objectives-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Target className="w-5 h-5 text-primary" />
              今日学习目标
            </CardTitle>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <span>完成进度：{completedObjectives}/{objectives.length}</span>
              </div>
              <div className="flex-1">
                <Progress value={progressPercentage} className="h-2" />
              </div>
              <span className="text-xs">{Math.round(progressPercentage)}%</span>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-3">
              {objectives.map((objective, idx) => (
                <div 
                  key={idx} 
                  className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
                  onClick={() => toggleObjective(idx)}
                >
                  <div className="mt-0.5">
                    {objective.completed ? (
                      <CheckCircle className="w-5 h-5 text-success" />
                    ) : (
                      <Circle className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm ${objective.completed ? 'line-through text-muted-foreground' : ''}`}>
                      {objective.text}
                    </p>
                  </div>
                </div>
              ))}
              
              {objectives.length === 0 && (
                <div className="text-center text-muted-foreground py-4">
                  暂无学习目标
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 知识学习栏目 */}
      <div className="space-y-6">
        {/* 知识学习栏目标题 */}
        <div className="flex items-center justify-between pb-2 border-b">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-semibold leading-none tracking-tight">知识学习</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleAllExpanded}
              className="text-xs"
            >
              {allExpanded ? (
                <>
                  <ChevronUp className="w-4 h-4 mr-1" />
                  全部收起
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4 mr-1" />
                  全部展开
                </>
              )}
            </Button>
          </div>
        </div>

        {/* 核心知识点卡片 */}
        <Card className="shadow-elegant" id="toc-keyTopics-0" data-section="toc-keyTopics-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Award className="w-5 h-5 text-primary" />
            核心知识点
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {keyTopics.map((topic, idx) => (
              <div 
                key={idx} 
                id={`toc-keyTopic-${idx}`}
                data-section={`toc-keyTopic-${idx}`}
                className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium flex-1">
                    {topic.title}
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleCardExpanded('keyTopics', idx)}
                    className="ml-2 p-1 h-auto"
                  >
                    {expandedCards.keyTopics[idx] ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                
                {!expandedCards.keyTopics[idx] && (
                  <div className="flex flex-wrap gap-2">
                    {topic.subtopics.map((subtopic, subIdx) => (
                      <Badge 
                        key={subIdx} 
                        variant="outline" 
                        className="cursor-pointer"
                        onClick={() => openTopicModal(idx)}
                      >
                        {subtopic}
                      </Badge>
                    ))}
                  </div>
                )}
                
                {expandedCards.keyTopics[idx] && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {topic.subtopics.map((subtopic, subIdx) => (
                        <Badge 
                          key={subIdx} 
                          variant="outline" 
                          className="cursor-pointer"
                          onClick={() => openTopicModal(idx)}
                        >
                          {subtopic}
                        </Badge>
                      ))}
                    </div>
                    <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                       <TopicContentRenderer 
                         topicTitle={topic.title} 
                         dayNumber={currentDay} 
                         className="text-sm" 
                       />
                     </div>
                  </div>
                )}
              </div>
            ))}
            
            {keyTopics.length === 0 && (
              <div className="text-center text-muted-foreground py-4">
                暂无核心知识点
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
        {/* 重点难点提示卡片 */}
        <Card className="shadow-elegant" id="toc-importantTips-0" data-section="toc-importantTips-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            重点难点提示
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {importantTips.map((tip, idx) => (
              <div 
                key={idx} 
                id={`toc-importantTip-${idx}`}
                data-section={`toc-importantTip-${idx}`}
                className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium flex-1">
                    {tip.title}
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleCardExpanded('importantTips', idx)}
                    className="ml-2 p-1 h-auto"
                  >
                    {expandedCards.importantTips[idx] ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                
                {!expandedCards.importantTips[idx] && (
                  <div className="flex flex-wrap gap-2">
                    {(() => {
                      const boldTexts = extractBoldContent(tip.content);
                      return boldTexts.length > 0 ? boldTexts.map((boldText, contentIdx) => (
                        <Badge 
                          key={contentIdx} 
                          variant="outline" 
                          className="cursor-pointer"
                          onClick={() => openImportantTipModal(idx)}
                        >
                          {boldText.length > 30 ? boldText.substring(0, 30) + '...' : boldText}
                        </Badge>
                      )) : null;
                    })()} 
                  </div>
                )}
                
                {expandedCards.importantTips[idx] && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {(() => {
                        const boldTexts = extractBoldContent(tip.content);
                        return boldTexts.length > 0 ? boldTexts.map((boldText, contentIdx) => (
                          <Badge 
                            key={contentIdx} 
                            variant="outline" 
                            className="cursor-pointer"
                            onClick={() => openImportantTipModal(idx)}
                          >
                            {boldText.length > 30 ? boldText.substring(0, 30) + '...' : boldText}
                          </Badge>
                        )) : null;
                      })()} 
                    </div>
                    <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                      <MarkdownRenderer content={tip.content.join('\n')} className="text-sm" />
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {importantTips.length === 0 && (
              <div className="text-center text-muted-foreground py-4">
                暂无重点难点提示
              </div>
            )}
          </div>
        </CardContent>
      </Card>

        {/* 实战案例分析卡片 */}
        <Card className="shadow-elegant" id="toc-caseStudies-0" data-section="toc-caseStudies-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-purple-500" />
            实战案例分析
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {caseStudies.map((caseStudy, idx) => (
              <div 
                key={idx} 
                id={`toc-caseStudy-${idx}`}
                data-section={`toc-caseStudy-${idx}`}
                className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium flex-1">
                    {caseStudy.title}
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleCardExpanded('caseStudies', idx)}
                    className="ml-2 p-1 h-auto"
                  >
                    {expandedCards.caseStudies[idx] ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                
                {!expandedCards.caseStudies[idx] && (
                  <div className="flex flex-wrap gap-2">
                    {(() => {
                      const boldTexts = extractBoldContent(caseStudy.content);
                      return boldTexts.length > 0 ? boldTexts.map((boldText, contentIdx) => (
                        <Badge 
                          key={contentIdx} 
                          variant="outline" 
                          className="cursor-pointer"
                          onClick={() => openCaseStudyModal(idx)}
                        >
                          {boldText.length > 30 ? boldText.substring(0, 30) + '...' : boldText}
                        </Badge>
                      )) : null;
                    })()} 
                  </div>
                )}
                
                {expandedCards.caseStudies[idx] && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {(() => {
                        const boldTexts = extractBoldContent(caseStudy.content);
                        return boldTexts.length > 0 ? boldTexts.map((boldText, contentIdx) => (
                          <Badge 
                            key={contentIdx} 
                            variant="outline" 
                            className="cursor-pointer"
                            onClick={() => openCaseStudyModal(idx)}
                          >
                            {boldText.length > 30 ? boldText.substring(0, 30) + '...' : boldText}
                          </Badge>
                        )) : null;
                      })()} 
                    </div>
                    <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                      <MarkdownRenderer content={caseStudy.content.join('\n')} className="text-sm" />
                    </div>
                  </div>
                )}
              </div>
            ))}
            
            {caseStudies.length === 0 && (
              <div className="text-center text-muted-foreground py-4">
                暂无实战案例分析
              </div>
            )}
          </div>
        </CardContent>
      </Card>

        {/* 课后练习卡片 */}
        <Card className="shadow-elegant" id="toc-exercises-0" data-section="toc-exercises-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Edit className="w-5 h-5 text-green-500" />
            课后练习
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {exercises.map((exercise, idx) => (
              <div 
                key={idx} 
                id={`toc-exercise-${idx}`}
                data-section={`toc-exercise-${idx}`}
                className="border rounded-lg p-4 hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium flex-1">
                    {exercise.title}
                  </h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleCardExpanded('exercises', idx)}
                    className="ml-2 p-1 h-auto"
                  >
                    {expandedCards.exercises[idx] ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                
                {!expandedCards.exercises[idx] && (
                  <div className="flex flex-wrap gap-2">
                    {(() => {
                      const boldTexts = extractBoldContent(exercise.content);
                      return boldTexts.length > 0 ? boldTexts.map((boldText, contentIdx) => (
                        <Badge 
                          key={contentIdx} 
                          variant="outline" 
                          className="cursor-pointer"
                          onClick={() => openExerciseModal(idx)}
                        >
                          {boldText.length > 30 ? boldText.substring(0, 30) + '...' : boldText}
                        </Badge>
                      )) : null;
                    })()} 
                  </div>
                )}
                
                {expandedCards.exercises[idx] && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {(() => {
                        const boldTexts = extractBoldContent(exercise.content);
                        return boldTexts.length > 0 ? boldTexts.map((boldText, contentIdx) => (
                          <Badge 
                            key={contentIdx} 
                            variant="outline" 
                            className="cursor-pointer"
                            onClick={() => openExerciseModal(idx)}
                          >
                            {boldText.length > 30 ? boldText.substring(0, 30) + '...' : boldText}
                          </Badge>
                        )) : null;
                      })()} 
                    </div>
                    <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                      <MarkdownRenderer content={exercise.content.join('\n')} className="text-sm" />
                    </div>
                    
                    {/* 显示答案按钮和答案内容 */}
                    {exercise.answer && (
                      <div className="mt-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <Button
                            variant={exercise.showAnswer ? "secondary" : "outline"}
                            size="sm"
                            onClick={() => toggleExerciseAnswer(idx)}
                            className="flex items-center gap-2"
                          >
                            <CheckSquare className="w-4 h-4" />
                            {exercise.showAnswer ? '隐藏答案' : '显示答案'}
                          </Button>
                        </div>
                        
                        {exercise.showAnswer && (
                          <div className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <div className="flex items-center gap-2 mb-3">
                              <CheckSquare className="w-4 h-4 text-blue-600" />
                              <h5 className="font-medium text-blue-900 dark:text-blue-100">
                                {exercise.answer.title}
                              </h5>
                            </div>
                            <MarkdownRenderer 
                              content={exercise.answer.content.join('\n')} 
                              className="text-sm text-blue-800 dark:text-blue-200" 
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            
            {exercises.length === 0 && (
              <div className="text-center text-muted-foreground py-4">
                暂无课后练习
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      </div>
      
      {/* 知识点详情弹窗 */}
      <KnowledgePointModal
        open={isModalOpen}
        onClose={closeTopicModal}
        topicTitle={selectedTopic}
        dayNumber={currentDay}
      />
    </div>
  );
};

export default LearningProgress;