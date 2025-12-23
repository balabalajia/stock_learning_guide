import { useEffect, useState } from 'react';
import { parseLearningOutline } from '@/utils/outlineParser';
import { LearningOutline } from '@/types/learning';
import { ProgressHeader, InteractiveTools } from '@/components/home';
import { PhaseCard, ExpectationsCard } from '@/components/home/cards';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * 首页 Index 页面
 * 展示学习阶段、预期成果与互动工具；通过 currentWeek 控制阶段高亮，
 * 并在用户展开某一周时更新 currentWeek，使阶段蓝色边框随选择动态变更。
 *
 * 返回：JSX.Element 页面内容
 */
const Index = () => {
  const [outline, setOutline] = useState<LearningOutline | null>(null);
  const [currentWeek, setCurrentWeek] = useState<number>(1);

  useEffect(() => {
    // In a real app, you'd fetch this from an API or file
    // For now, we'll simulate the markdown content
    const fetchOutline = async () => {
      try {
        const response = await fetch('/learning-outline.md');
        const markdown = await response.text();
        const parsed = parseLearningOutline(markdown);
        setOutline(parsed);
      } catch (error) {
        console.error('Failed to load learning outline:', error);
        // No fallback - will show loading state
      }
    };

    fetchOutline();
  }, []);

  if (!outline) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">加载学习大纲中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <ScrollArea className="h-screen">
        <div className="container mx-auto px-4 py-8 space-y-8">
          {/* Header Section */}
          <ProgressHeader outline={outline} currentWeek={currentWeek} />
          
          {/* Main Content */}
          <Tabs defaultValue="phases" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="phases" className="text-sm font-medium">
                学习阶段
              </TabsTrigger>
              <TabsTrigger value="expectations" className="text-sm font-medium">
                预期成果
              </TabsTrigger>
              <TabsTrigger value="tools" className="text-sm font-medium">
                互动工具
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="phases" className="space-y-8">
              {outline.phases.map((phase, index) => (
                <PhaseCard
                  key={phase.phase}
                  phase={phase}
                  isActive={currentWeek >= phase.weeks[0] && currentWeek <= phase.weeks[phase.weeks.length - 1]}
                  onWeekExpand={(weekNumber) => setCurrentWeek(weekNumber)}
                />
              ))}
            </TabsContent>
            
            <TabsContent value="expectations">
              <ExpectationsCard outline={outline} />
            </TabsContent>
            
            <TabsContent value="tools">
              <InteractiveTools />
            </TabsContent>
          </Tabs>
        </div>
      </ScrollArea>
    </div>
  );
};

export default Index;
