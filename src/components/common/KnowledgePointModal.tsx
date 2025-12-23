/**
 * 知识点详情弹窗组件
 * 用于展示核心知识点的详细内容，支持全屏显示和markdown渲染
 */

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BookOpen, Loader2 } from 'lucide-react';
import { loadTopicContent, getMarkdownFilePath } from '@/utils/markdownParser';

/**
 * 知识点弹窗组件的属性接口
 */
interface KnowledgePointModalProps {
  /** 是否显示弹窗 */
  open: boolean;
  /** 关闭弹窗的回调函数 */
  onClose: () => void;
  /** 知识点标题 */
  topicTitle: string;
  /** 学习天数 */
  dayNumber: number;
}

/**
 * 知识点详情弹窗组件
 * @param props - 组件属性
 * @returns React组件
 */
export const KnowledgePointModal: React.FC<KnowledgePointModalProps> = ({
  open,
  onClose,
  topicTitle,
  dayNumber
}) => {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  /**
   * 加载知识点详细内容
   */
  const loadContent = async () => {
    if (!topicTitle || !dayNumber) return;
    
    setLoading(true);
    setError('');
    
    try {
      const filePath = getMarkdownFilePath(dayNumber);
      const topicContent = await loadTopicContent(filePath, topicTitle);
      setContent(topicContent);
    } catch (err) {
      console.error('Failed to load topic content:', err);
      setError('内容加载失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 当弹窗打开且有标题时加载内容
   */
  useEffect(() => {
    if (open && topicTitle) {
      loadContent();
    }
  }, [open, topicTitle, dayNumber]);

  /**
   * 检测是否为分隔符行（如 ---, ===, *** 等）
   * @param line - 文本行
   * @returns 是否为分隔符行
   */
  const isSeparatorLine = (line: string): boolean => {
    const trimmed = line.trim();
    return /^[-=*_]{3,}$/.test(trimmed);
  };

  /**
   * 处理行内markdown格式（加粗、斜体、链接等）
   * @param text - 原始文本
   * @returns 处理后的JSX元素
   */
  const processInlineMarkdown = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let currentIndex = 0;
    
    // 处理加粗文本 **text**
    const boldRegex = /\*\*(.*?)\*\*/g;
    let match;
    
    while ((match = boldRegex.exec(text)) !== null) {
      // 添加加粗前的普通文本
      if (match.index > currentIndex) {
        parts.push(text.substring(currentIndex, match.index));
      }
      
      // 添加加粗文本
      parts.push(
        <strong key={`bold-${match.index}`} className="font-semibold text-foreground">
          {match[1]}
        </strong>
      );
      
      currentIndex = match.index + match[0].length;
    }
    
    // 添加剩余的普通文本
    if (currentIndex < text.length) {
      parts.push(text.substring(currentIndex));
    }
    
    return parts.length > 0 ? parts : [text];
  };
  
  /**
   * 检查是否为表格行
   * @param line - 文本行
   * @returns 是否为表格行
   */
  const isTableRow = (line: string): boolean => {
    return line.includes('|') && line.trim().startsWith('|') && line.trim().endsWith('|');
  };
  
  /**
   * 解析表格行
   * @param line - 表格行文本
   * @returns 表格单元格数组
   */
  const parseTableRow = (line: string): string[] => {
    return line.split('|').slice(1, -1).map(cell => cell.trim());
  };
  
  /**
   * 渲染markdown内容为HTML
   * @param markdownText - markdown文本
   * @returns 渲染后的JSX
   */
  const renderMarkdownContent = (markdownText: string) => {
    // 先去除前后的空行
    const trimmedContent = markdownText.trim();
    const lines = trimmedContent.split('\n');
    const elements: React.ReactNode[] = [];
    let tableRows: string[][] = [];
    let inTable = false;
    let listItems: React.ReactNode[] = [];
    let inList = false;
    let codeBlockLines: string[] = [];
    let inCodeBlock = false;
    let codeBlockLanguage = '';
    
    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`list-${elements.length}`} className="list-disc ml-6 mb-4 space-y-1">
            {listItems}
          </ul>
        );
        listItems = [];
      }
    };
    
    const flushTable = () => {
      if (tableRows.length > 0) {
        const [headerRow, ...dataRows] = tableRows;
        elements.push(
          <div key={`table-${elements.length}`} className="overflow-x-auto mb-4">
            <table className="min-w-full border-collapse border border-border">
              <thead>
                <tr className="bg-muted/50">
                  {headerRow.map((header, idx) => (
                    <th key={idx} className="border border-border px-4 py-2 text-left font-semibold">
                      {processInlineMarkdown(header)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dataRows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-muted/30">
                    {row.map((cell, cellIdx) => (
                      <td key={cellIdx} className="border border-border px-4 py-2">
                        {processInlineMarkdown(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
      }
    };
    
    const flushCodeBlock = () => {
      if (codeBlockLines.length > 0) {
        elements.push(
          <div key={`code-${elements.length}`} className="bg-muted p-4 rounded-md my-4 border">
            <pre className="font-mono text-sm overflow-x-auto">
              <code className="text-foreground">
                {codeBlockLines.join('\n')}
              </code>
            </pre>
          </div>
        );
        codeBlockLines = [];
        codeBlockLanguage = '';
      }
    };
    
    lines.forEach((line, index) => {
      // 检查是否为代码块开始或结束
      if (line.startsWith('```')) {
        if (!inCodeBlock) {
          // 开始代码块
          flushList();
          flushTable();
          inList = false;
          inTable = false;
          inCodeBlock = true;
          codeBlockLanguage = line.substring(3).trim();
        } else {
          // 结束代码块
          flushCodeBlock();
          inCodeBlock = false;
        }
        return;
      }
      
      // 如果在代码块内，直接添加到代码行
      if (inCodeBlock) {
        codeBlockLines.push(line);
        return;
      }
      
      // 检查是否为表格行
      if (isTableRow(line)) {
        if (!inTable) {
          flushList();
          inList = false;
          inTable = true;
        }
        
        // 跳过表格分隔行（如 |---|---|）
        if (!line.includes('---')) {
          tableRows.push(parseTableRow(line));
        }
        return;
      } else if (inTable) {
        flushTable();
        inTable = false;
      }
      
      // 处理标题
      if (line.startsWith('#### ')) {
        flushList();
        inList = false;
        elements.push(
          <h4 key={index} className="text-lg font-semibold mt-6 mb-3 text-primary">
            {processInlineMarkdown(line.substring(5))}
          </h4>
        );
      } else if (line.startsWith('### ')) {
        flushList();
        inList = false;
        elements.push(
          <h3 key={index} className="text-xl font-bold mt-8 mb-4 text-foreground">
            {processInlineMarkdown(line.substring(4))}
          </h3>
        );
      } else if (line.startsWith('## ')) {
        flushList();
        inList = false;
        elements.push(
          <h2 key={index} className="text-2xl font-bold mt-10 mb-6 text-foreground">
            {processInlineMarkdown(line.substring(3))}
          </h2>
        );
      }
      // 处理列表项
      else if (line.startsWith('- ') || line.startsWith('* ')) {
        if (!inList) {
          inList = true;
        }
        listItems.push(
          <li key={index} className="text-muted-foreground">
            {processInlineMarkdown(line.substring(2))}
          </li>
        );
      }
      // 处理数字列表
      else if (/^\d+\. /.test(line)) {
        if (!inList) {
          inList = true;
        }
        listItems.push(
          <li key={index} className="text-muted-foreground">
            {processInlineMarkdown(line.replace(/^\d+\. /, ''))}
          </li>
        );
      }
      // 处理引用
      else if (line.startsWith('> ')) {
        flushList();
        inList = false;
        elements.push(
          <blockquote key={index} className="border-l-4 border-primary pl-4 my-3 italic text-muted-foreground">
            {processInlineMarkdown(line.substring(2))}
          </blockquote>
        );
      }
      // 处理普通段落
      else if (line.trim() && !isSeparatorLine(line)) {
        if (inList) {
          flushList();
          inList = false;
        }
        elements.push(
          <p key={index} className="mb-3 text-muted-foreground leading-relaxed">
            {processInlineMarkdown(line)}
          </p>
        );
      }
      // 空行不再单独渲染，段落间距由CSS类处理
      else {
        if (inList) {
          flushList();
          inList = false;
        }
      }
    });
    
    // 处理剩余的列表、表格和代码块
    flushList();
    flushTable();
    flushCodeBlock();
    
    return elements;
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-[95vw] h-[90vh] p-0 gap-0">
        {/* 弹窗头部 */}
        <DialogHeader className="p-6 pb-4 border-b">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-primary" />
            <DialogTitle className="text-xl font-bold">
              {topicTitle || '知识点详情'}
            </DialogTitle>
          </div>
        </DialogHeader>

        {/* 弹窗内容区域 */}
        <ScrollArea className="flex-1 p-6">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <span className="ml-2 text-muted-foreground">加载中...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <p className="text-destructive mb-4">{error}</p>
                <Button onClick={loadContent} variant="outline">
                  重新加载
                </Button>
              </div>
            </div>
          )}

          {!loading && !error && content && (
            <div className="prose prose-slate max-w-none">
              {renderMarkdownContent(content)}
            </div>
          )}

          {!loading && !error && !content && (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">暂无内容</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default KnowledgePointModal;