/**
 * 互动工具列表组件
 * 展示所有可用的互动工具，支持分类浏览和搜索功能
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import * as LucideIcons from 'lucide-react';
import { getToolsByCategory, searchTools, getPopularTools } from '@/utils/toolsCollector';
import type { InteractiveTool, ToolCategory } from '@/types/tools';

/**
 * 互动工具列表组件属性接口
 */
interface InteractiveToolsProps {
  /** 组件类名 */
  className?: string;
}

/**
 * 工具卡片组件
 * 展示单个工具的信息和操作按钮
 */
const ToolCard: React.FC<{
  tool: InteractiveTool;
  onNavigate: (tool: InteractiveTool) => void;
}> = ({ tool, onNavigate }) => {
  // 动态获取图标组件
  const IconComponent = (LucideIcons as any)[tool.iconName] || LucideIcons.Wrench;

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-border/50 hover:border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <IconComponent className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-base font-semibold group-hover:text-primary transition-colors">
                {tool.name}
              </CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  第{tool.dayNumber}天
                </Badge>
                {tool.isPopular && (
                  <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-700 border-orange-200">
                    <LucideIcons.Star className="w-3 h-3 mr-1" />
                    热门
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <CardDescription className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {tool.description}
        </CardDescription>
        
        {/* 标签 */}
        <div className="flex flex-wrap gap-1 mb-4">
          {tool.tags.slice(0, 3).map((tag, index) => (
            <Badge 
              key={index} 
              variant="outline" 
              className="text-xs px-2 py-0.5 bg-muted/50"
            >
              {tag}
            </Badge>
          ))}
        </div>

        {/* 操作按钮 */}
        <Button 
          onClick={() => onNavigate(tool)}
          className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
          variant="outline"
          size="sm"
        >
          <LucideIcons.ExternalLink className="w-4 h-4 mr-2" />
          使用工具
        </Button>
      </CardContent>
    </Card>
  );
};

/**
 * 分类工具列表组件
 */
const CategoryToolsList: React.FC<{
  categories: ToolCategory[];
  onNavigate: (tool: InteractiveTool) => void;
}> = ({ categories, onNavigate }) => {
  return (
    <div className="space-y-8">
      {categories.map((category) => {
        const CategoryIcon = (LucideIcons as any)[category.iconName] || LucideIcons.Folder;
        
        return (
          <div key={category.name} className="space-y-4">
            {/* 分类标题 */}
            <div className="flex items-center gap-3 pb-2 border-b border-border/50">
              <div className="p-2 rounded-lg bg-primary/10">
                <CategoryIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-lg font-semibold">{category.name}</h3>
                <p className="text-sm text-muted-foreground">{category.description}</p>
              </div>
              <Badge variant="outline" className="ml-auto">
                {category.tools.length} 个工具
              </Badge>
            </div>

            {/* 工具网格 */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {category.tools.map((tool) => (
                <ToolCard 
                  key={tool.id} 
                  tool={tool} 
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * 互动工具列表主组件
 */
export const InteractiveTools: React.FC<InteractiveToolsProps> = ({ 
  className = '' 
}) => {
  const navigate = useNavigate();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  // 获取工具数据
  const categories = useMemo(() => getToolsByCategory(), []);
  const popularTools = useMemo(() => getPopularTools(), []);
  
  // 搜索结果
  const searchResults = useMemo(() => {
    return searchTools(searchKeyword);
  }, [searchKeyword]);

  /**
   * 处理工具导航
   * 跳转到详情页并激活指定的工具tab
   */
  const handleToolNavigation = (tool: InteractiveTool) => {
    // 构建带有tab参数的URL
    const url = `/day/${tool.dayNumber}?tab=${tool.tabValue}`;
    navigate(url);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* 搜索栏 */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <LucideIcons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="搜索互动工具..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            className="pl-10"
          />
        </div>
        {searchKeyword && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSearchKeyword('')}
          >
            <LucideIcons.X className="w-4 h-4 mr-2" />
            清除
          </Button>
        )}
      </div>

      {/* 搜索结果 */}
      {searchKeyword && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <LucideIcons.Search className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold">
              搜索结果 ({searchResults.length})
            </h3>
          </div>
          
          {searchResults.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {searchResults.map((tool) => (
                <ToolCard 
                  key={tool.id} 
                  tool={tool} 
                  onNavigate={handleToolNavigation}
                />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <LucideIcons.SearchX className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                没有找到匹配的工具，请尝试其他关键词
              </p>
            </Card>
          )}
        </div>
      )}

      {/* 工具分类展示 */}
      {!searchKeyword && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="all" className="flex items-center gap-2">
              <LucideIcons.Grid3X3 className="w-4 h-4" />
              全部工具
            </TabsTrigger>
            <TabsTrigger value="popular" className="flex items-center gap-2">
              <LucideIcons.Star className="w-4 h-4" />
              热门工具
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <ScrollArea className="h-[600px] pr-4">
              <CategoryToolsList 
                categories={categories} 
                onNavigate={handleToolNavigation}
              />
            </ScrollArea>
          </TabsContent>

          <TabsContent value="popular" className="mt-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <LucideIcons.Star className="w-5 h-5 text-orange-500" />
                <h3 className="text-lg font-semibold">热门工具推荐</h3>
                <Badge variant="secondary" className="bg-orange-100 text-orange-700 border-orange-200">
                  {popularTools.length} 个
                </Badge>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {popularTools.map((tool) => (
                  <ToolCard 
                    key={tool.id} 
                    tool={tool} 
                    onNavigate={handleToolNavigation}
                  />
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};