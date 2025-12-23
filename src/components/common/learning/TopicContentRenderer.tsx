import React, { useState, useEffect } from 'react';
import { MarkdownRenderer } from '../MarkdownRenderer';
import { loadTopicContent, getMarkdownFilePath } from '@/utils/markdownParser';

/**
 * 知识点内容渲染器组件属性接口
 */
interface TopicContentRendererProps {
  /** 知识点标题 */
  topicTitle: string;
  /** 天数 */
  dayNumber: number;
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 知识点内容渲染器组件
 * 用于异步加载并渲染知识点的详细内容
 * 
 * @param props - 组件属性
 * @returns 渲染的知识点内容组件
 */
export const TopicContentRenderer: React.FC<TopicContentRendererProps> = ({
  topicTitle,
  dayNumber,
  className = ''
}) => {
  // 内容状态管理
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * 加载知识点内容
   * 当topicTitle或dayNumber变化时重新加载
   */
  useEffect(() => {
    const loadContent = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // 调用数据加载函数获取知识点内容
        const filePath = getMarkdownFilePath(dayNumber);
        const topicContent = await loadTopicContent(filePath, topicTitle);
        setContent(topicContent || '暂无详细内容');
      } catch (err) {
        console.error('加载知识点内容失败:', err);
        setError('加载内容失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, [topicTitle, dayNumber]);

  // 加载状态显示
  if (loading) {
    return (
      <div className={`flex items-center justify-center py-4 ${className}`}>
        <div className="text-muted-foreground text-sm">加载中...</div>
      </div>
    );
  }

  // 错误状态显示
  if (error) {
    return (
      <div className={`text-destructive text-sm ${className}`}>
        {error}
      </div>
    );
  }

  // 内容渲染
  return (
    <div className={className}>
      <MarkdownRenderer content={content} />
    </div>
  );
};

export default TopicContentRenderer;