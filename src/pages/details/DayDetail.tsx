import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import * as LucideIcons from 'lucide-react';
import { DetailPageLayout } from '@/components/common/layouts/DetailPageLayout';
import { LearningOverview } from '@/components/common/details/LearningOverview';
import { DetailPageFooter } from '@/components/common/details/DetailPageFooter';
import { LearningTitleCard } from '@/components/common/details/LearningTitleCard';
import { LearningProgress } from '@/components/common';
import { parsePageMetadata, loadAndParseMarkdown, getMarkdownFilePath } from '@/utils/markdownParser';
import { getDayConfig, hasSpecialComponents } from '@/config/dayConfigs';
import type { PageMetadata } from '@/utils/markdownParser';
import type { DayLearningData } from '@/types/learning';

import {
  Day1Handler,
  Day2Handler,
  Day3Handler,
  Day4Handler,
  Day7Handler,
  Day8Handler,
  Day9Handler,
  Day10Handler,
  Day13Handler,
  Day14Handler,
  Day15Handler,
  Day16Handler,
  Day17Handler,
  Day20Handler,
  Day21Handler,
  Day22Handler,
  Day25Handler,
  Day26Handler,
  Day27Handler,
  Day31Handler,
  Day32Handler,
  Day33Handler,
  Day34Handler,
  Day35Handler,
  Day36Handler,
  Day37Handler,
  Day38Handler,
  Day39Handler,
  Day40Handler,
  Day41Handler,
  Day43Handler,
  Day44Handler,
  Day46Handler,
  Day48Handler,
  Day50Handler,
  Day51Handler,
  Day52Handler,
  Day54Handler,
  Day60Handler,
  Day72Handler,
} from './handlers';


type IconCmp = React.ComponentType<{ className?: string }>;
const getLucideIcon = (name?: string): IconCmp => {
  if (!name) return LucideIcons.TrendingUp as IconCmp;
  const icons = LucideIcons as unknown as Record<string, IconCmp>;
  return icons[name] || (LucideIcons.TrendingUp as IconCmp);
};

/**
 * 通用的每日学习详细页面组件
 * 根据天数动态加载对应的内容和特殊组件
 * 
 * @returns {JSX.Element} 通用的每日学习详细页面
 */
export const DayDetail = (): JSX.Element => {
  const { dayNumber: dayParam } = useParams<{ dayNumber: string }>();
  const [searchParams] = useSearchParams();
  const dayNumber = parseInt(dayParam || '1', 10);
  
  const [pageMetadata, setPageMetadata] = useState<PageMetadata | null>(null);
  const [learningData, setLearningData] = useState<DayLearningData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 从URL参数获取要激活的tab
  const activeTabFromUrl = searchParams.get('tab');

  // 获取配置
  const dayConfig = getDayConfig(dayNumber);
  const hasSpecial = hasSpecialComponents(dayNumber);

  // 动态获取图标组件
  const IconComponent = useMemo(() => {
    if (!pageMetadata?.iconName) return LucideIcons.TrendingUp;
    return (LucideIcons as any)[pageMetadata.iconName] || LucideIcons.TrendingUp;
  }, [pageMetadata?.iconName]);

  // 加载页面数据
  useEffect(() => {
    const loadPageData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 获取markdown文件路径
        const filePath = getMarkdownFilePath(dayNumber);
        
        // 加载并解析markdown内容
        const data = await loadAndParseMarkdown(filePath, dayNumber);
        setLearningData(data);

        // 解析页面元数据
        const response = await fetch(filePath);
        const markdownContent = await response.text();
        const metadata = parsePageMetadata(markdownContent, dayNumber);
        
        // 应用配置覆盖
        const finalMetadata = {
          ...metadata,
          ...dayConfig.metadataOverride
        };
        
        setPageMetadata(finalMetadata);
      } catch (err) {
        console.error('加载页面数据失败:', err);
        setError('加载页面数据失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    loadPageData();
  }, [dayNumber, dayConfig.metadataOverride]);

  const dayRenderers: Record<number, (tab: string) => React.ReactNode> = {
    1: (tab) => Day1Handler.renderComponent(tab),
    2: (tab) => {
      const map = { 'account-steps': 'OnlineAccountSteps', 'security': 'AccountSecurity' } as const;
      const name = map[tab as keyof typeof map];
      return name ? Day2Handler.renderComponent(name) : null;
    },
    3: (tab) => Day3Handler.renderComponent(tab),
    4: (tab) => Day4Handler.renderComponent(tab),
    7: (tab) => Day7Handler.renderComponent(tab),
    8: (tab) => Day8Handler.renderComponent(tab),
    9: (tab) => Day9Handler.renderComponent(tab),
    10: (tab) => {
      const map = { 'board-details': 'board-details-main', 'ipo-rules': 'ipo-rules' } as const;
      const name = map[tab as keyof typeof map] || tab;
      return Day10Handler.renderComponent(name);
    },
    13: (tab) => Day13Handler.renderComponent(tab),
    14: (tab) => Day14Handler.renderComponent(tab),
    15: (tab) => Day15Handler.renderComponent(tab),
    16: (tab) => Day16Handler.renderComponent(tab),
    17: (tab) => Day17Handler.renderComponent(tab),
    20: (tab) => Day20Handler.renderComponent(tab),
    21: (tab) => Day21Handler.renderComponent(tab),
    22: (tab) => Day22Handler.renderComponent(tab),
    25: (tab) => <Day25Handler componentName={tab} />,
    26: (tab) => Day26Handler(tab),
    27: (tab) => Day27Handler(tab),
    31: (tab) => {
      const map = {
        'ma-calculator': 'MovingAverageCalculator',
        'arrangement-analyzer': 'MAArrangementAnalyzer',
        'cross-signal': 'MACrossSignalDetector',
        'support-resistance': 'MASupportResistanceAnalyzer',
      } as const;
      const name = map[tab as keyof typeof map];
      return name ? <Day31Handler componentName={name} /> : null;
    },
    32: (tab) => {
      const map = {
        'macd-calculator': 'MACDCalculator',
        'signal-detector': 'MACDSignalDetector',
        'divergence-analyzer': 'MACDDivergenceAnalyzer',
        'practice-quiz': 'MACDPracticeQuiz',
      } as const;
      const name = map[tab as keyof typeof map];
      return name ? <Day32Handler componentName={name} /> : null;
    },
    33: (tab) => {
      const map = {
        'rsi-calculator': 'RSICalculator',
        'signal-detector': 'RSISignalDetector',
        'divergence-analyzer': 'RSIDivergenceAnalyzer',
        'practice-quiz': 'RSIPracticeQuiz',
      } as const;
      const name = map[tab as keyof typeof map];
      return name ? <Day33Handler componentName={name} /> : null;
    },
    34: (tab) => {
      const map = {
        'kdj-calculator': 'KDJCalculator',
        'signal-detector': 'KDJSignalDetector',
        'divergence-analyzer': 'KDJDivergenceAnalyzer',
        'practice-quiz': 'KDJPracticeQuiz',
      } as const;
      const name = map[tab as keyof typeof map];
      return name ? <Day34Handler componentName={name} /> : null;
    },
    35: (tab) => {
      const map = {
        'volume-price-analyzer': 'VolumePriceAnalyzer',
        'obv-calculator': 'OBVCalculator',
        'pattern-recognizer': 'VolumePatternRecognizer',
        'practice-quiz': 'VolumePracticeQuiz',
      } as const;
      const name = map[tab as keyof typeof map];
      return name ? <Day35Handler componentName={name} /> : null;
    },
    36: (tab) => Day36Handler.renderComponent(tab),
    37: (tab) => {
      const map = {
        'pe-calculator': 'PECalculator',
        'industry-analyzer': 'IndustryPEAnalyzer',
        'peg-analyzer': 'PEGAnalyzer',
        'practice-quiz': 'PEPracticeQuiz',
      } as const;
      const name = map[tab as keyof typeof map];
      return name ? <Day37Handler componentName={name} /> : null;
    },
    38: (tab) => {
      const map = {
        'pb-calculator': 'PBCalculator',
        'industry-analyzer': 'IndustryPBAnalyzer',
        'pb-roe-analyzer': 'PBROEAnalyzer',
        'practice-quiz': 'PBPracticeQuiz',
      } as const;
      const name = map[tab as keyof typeof map];
      return name ? <Day38Handler componentName={name} /> : null;
    },
    39: (tab) => {
      const map = {
        'roe-calculator': 'ROECalculator',
        'dupont-analyzer': 'DuPontAnalyzer',
        'roe-quality': 'ROEQualityEvaluator',
        'practice-quiz': 'ROEPracticeQuiz',
      } as const;
      const name = map[tab as keyof typeof map];
      return name ? <Day39Handler componentName={name} /> : null;
    },
    40: (tab) => Day40Handler(tab),
    41: (tab) => Day41Handler.renderComponent(tab),
    43: (tab) => Day43Handler.renderComponent(tab),
    44: (tab) => Day44Handler(tab),
    46: (tab) => Day46Handler.renderComponent(tab),
    48: (tab) => Day48Handler(tab),
    50: (tab) => {
      const map = { planner: 'planner', comparison: 'comparison', environment: 'environment', summary: 'summary' } as const;
      const name = map[tab as keyof typeof map] || tab;
      return Day50Handler.renderComponent(name);
    },
    51: (tab) => {
      const map = { planner: 'planner', comparison: 'comparison', 'risk-checklist': 'risk-checklist', simulation: 'simulation' } as const;
      const name = map[tab as keyof typeof map] || tab;
      return Day51Handler(name);
    },
    52: (tab) => Day52Handler(tab),
    54: (tab) => Day54Handler(tab),
    59: (tab) => Day60Handler(tab),
    60: (tab) => {
      const map = {
        'go-live-dashboard': 'GoLiveDashboard',
        'strategy-comparison': 'GoLiveStrategyComparison',
        'risk-checklist': 'GoLiveChecklist',
      } as const;
      const name = map[tab as keyof typeof map];
      return name ? Day72Handler.renderComponent(name) : null;
    },
  };

  const renderSpecialComponent = (tabValue: string) => {
    const renderer = dayRenderers[dayNumber];
    return renderer ? renderer(tabValue) : null;
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <LucideIcons.Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  if (error || !pageMetadata) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <LucideIcons.AlertCircle className="w-8 h-8 text-destructive mx-auto mb-4" />
          <p className="text-destructive">{error || '页面数据加载失败'}</p>
        </div>
      </div>
    );
  }

  return (
    <DetailPageLayout
      title={pageMetadata.title}
      description={pageMetadata.description}
      icon={<IconComponent className="w-5 h-5 text-primary" />}
      estimatedTime={pageMetadata.estimatedTime}
      footer={
        <DetailPageFooter 
          currentDay={dayNumber} 
          completionText={pageMetadata.completionText}
        />
      }
    >
      {/* 醒目的学习标题卡片 */}
      <LearningTitleCard
        title={pageMetadata.title}
        dayNumber={dayNumber}
        iconName={pageMetadata.iconName}
        estimatedTime={pageMetadata.estimatedTime}
        description={pageMetadata.description}
      />

      {/* 主要学习内容 */}
      {hasSpecial && dayConfig.tabs && (
        <Tabs 
          defaultValue={
            activeTabFromUrl && dayConfig.tabs.some(tab => tab.value === activeTabFromUrl)
              ? activeTabFromUrl 
              : dayConfig.tabs[0]?.value || 'content'
          } 
          className="w-full"
        >
          <TabsList className={`grid w-full ${dayConfig.tabs.length === 2 ? 'grid-cols-2' : dayConfig.tabs.length === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
            {dayConfig.tabs.map((tab) => {
              const TabIcon = (LucideIcons as any)[tab.iconName] || LucideIcons.Circle;
              return (
                <TabsTrigger key={tab.value} value={tab.value} className="flex items-center gap-2">
                  <TabIcon className="w-4 h-4" />
                  {tab.title}
                </TabsTrigger>
              );
            })}
          </TabsList>

          {dayConfig.tabs.map((tab) => (
            <TabsContent key={tab.value} value={tab.value} className="mt-6">
              <Card className="shadow-elegant">
                <CardHeader>
                  <CardTitle> </CardTitle>
     
                </CardHeader>
                <CardContent>
                  {renderSpecialComponent(tab.value)}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      )}
      {/* 学习进度概览 */}
      <LearningOverview 
        progressComponent={<LearningProgress currentDay={dayNumber} />}
      />
    </DetailPageLayout>
  );
};
