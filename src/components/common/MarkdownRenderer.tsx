/**
 * Markdown内容渲染组件
 * 复用KnowledgePointModal的markdown渲染逻辑，用于在卡片展开时显示格式化内容
 */

import React from 'react';

/**
 * Markdown渲染器组件的属性接口
 */
interface MarkdownRendererProps {
  /** 要渲染的markdown文本内容 */
  content: string;
  /** 自定义CSS类名 */
  className?: string;
}

/**
 * Markdown内容渲染组件
 * @param props - 组件属性
 * @returns React组件
 */
export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = ''
}) => {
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
   * 检测列表项的缩进级别
   * @param line - 文本行
   * @returns 缩进级别（0表示顶级，1表示一级嵌套，以此类推）
   */
  const getListIndentLevel = (line: string): number => {
    const match = line.match(/^(\s*)/);
    if (!match) return 0;
    
    const spaces = match[1].length;
    // 处理常见的缩进模式：
    // - 3个空格算一级缩进（常见的Markdown格式）
    // - 2个空格算一级缩进（备选格式）
    // - 4个空格算一级缩进（标准格式）
    if (spaces >= 3) {
      return Math.floor(spaces / 3);
    } else if (spaces >= 2) {
      return Math.floor(spaces / 2);
    }
    return 0;
  };

  /**
   * 检测是否为列表项
   * @param line - 文本行
   * @returns 列表项信息或null
   */
  const parseListItem = (line: string): { content: string; level: number; type: 'unordered' | 'ordered' } | null => {
    const trimmedLine = line.trim();
    
    // 无序列表
    const unorderedMatch = trimmedLine.match(/^[-*+]\s+(.*)$/);
    if (unorderedMatch) {
      return {
        content: unorderedMatch[1],
        level: getListIndentLevel(line),
        type: 'unordered'
      };
    }
    
    // 有序列表
    const orderedMatch = trimmedLine.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      return {
        content: orderedMatch[1],
        level: getListIndentLevel(line),
        type: 'ordered'
      };
    }
    
    return null;
  };

  /**
   * 构建嵌套列表结构
   * @param listData - 列表项数据数组
   * @returns 嵌套的JSX结构
   */
  const buildNestedList = (
    listData: Array<{ content: string; level: number; type: 'unordered' | 'ordered'; index: number }>
  ): React.ReactNode => {
    if (listData.length === 0) return null;

    const renderListItems = (items: Array<{ content: string; level: number; type: 'unordered' | 'ordered'; index: number }>, currentLevel: number): React.ReactNode[] => {
      const result: React.ReactNode[] = [];
      let i = 0;

      while (i < items.length) {
        const item = items[i];
        
        // 如果当前项的级别小于期望级别，停止处理
        if (item.level < currentLevel) {
          break;
        }
        
        // 如果当前项的级别大于期望级别，跳过（应该在递归中处理）
        if (item.level > currentLevel) {
          i++;
          continue;
        }

        // 收集子项
        const childItems: Array<{ content: string; level: number; type: 'unordered' | 'ordered'; index: number }> = [];
        let j = i + 1;
        
        while (j < items.length && items[j].level > currentLevel) {
          childItems.push(items[j]);
          j++;
        }

        // 渲染当前项
        const listItem = (
          <li key={`item-${currentLevel}-${item.index}`} className="text-sm leading-relaxed">
            {processInlineMarkdown(item.content)}
            {childItems.length > 0 && renderNestedChildren(childItems, currentLevel + 1)}
          </li>
        );

        result.push(listItem);
        i = j; // 跳过已处理的子项
      }

      return result;
    };

    const renderNestedChildren = (childItems: Array<{ content: string; level: number; type: 'unordered' | 'ordered'; index: number }>, level: number): React.ReactNode => {
      if (childItems.length === 0) return null;

      // 按类型和级别分组
      const groups: Array<{
        type: 'unordered' | 'ordered';
        level: number;
        items: Array<{ content: string; level: number; type: 'unordered' | 'ordered'; index: number }>;
      }> = [];

      let currentGroup: typeof groups[0] | null = null;

      for (const item of childItems) {
        if (item.level === level) {
          // 对于有序列表，只有当类型不同时才创建新组
          // 对于无序列表，保持原有逻辑
          if (!currentGroup || currentGroup.type !== item.type) {
            currentGroup = {
              type: item.type,
              level: item.level,
              items: [item]
            };
            groups.push(currentGroup);
          } else {
            // 如果是同类型的列表项，直接添加到当前组
            currentGroup.items.push(item);
          }
        } else if (currentGroup) {
          // 子级项目添加到当前组
          currentGroup.items.push(item);
        }
      }

      return groups.map((group, groupIndex) => {
         const ListTag = group.type === 'ordered' ? 'ol' : 'ul';
         const listStyleClass = group.type === 'ordered' ? 'list-decimal' : 'list-disc';
         // 根据嵌套级别递增缩进：level 1 = ml-4, level 2 = ml-6, level 3 = ml-8
         const marginClass = `ml-${Math.min(12, 4 + level * 2)}`;
         
         return (
           <ListTag 
             key={`nested-${level}-${groupIndex}`} 
             className={`${listStyleClass} ${marginClass} mt-2 mb-2 space-y-1`}
           >
             {renderListItems(group.items, level)}
           </ListTag>
         );
       });
    };

    // 处理顶级项目 - 改进分组逻辑以正确处理有序列表
    const topLevelGroups: Array<{
      type: 'unordered' | 'ordered';
      items: Array<{ content: string; level: number; type: 'unordered' | 'ordered'; index: number }>;
    }> = [];

    let currentGroup: typeof topLevelGroups[0] | null = null;
    const minLevel = Math.min(...listData.map(item => item.level));

    for (const item of listData) {
      if (item.level === minLevel) {
        // 对于有序列表，只有当类型不同时才创建新组
        // 对于无序列表，保持原有逻辑
        if (!currentGroup || currentGroup.type !== item.type) {
          currentGroup = {
            type: item.type,
            items: [item]
          };
          topLevelGroups.push(currentGroup);
        } else {
          // 如果是同类型的列表项，直接添加到当前组
          currentGroup.items.push(item);
        }
      } else if (currentGroup) {
        // 子级项目添加到当前组
        currentGroup.items.push(item);
      }
    }

    const result = topLevelGroups.map((group, groupIndex) => {
      const ListTag = group.type === 'ordered' ? 'ol' : 'ul';
      const listStyleClass = group.type === 'ordered' ? 'list-decimal' : 'list-disc';
      
      return (
        <ListTag 
          key={`top-${groupIndex}`} 
          className={`${listStyleClass} ml-6 mb-4 space-y-1`}
        >
          {renderListItems(group.items, minLevel)}
        </ListTag>
      );
    });

    return result.length === 1 ? result[0] : <div>{result}</div>;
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
    let listData: Array<{ content: string; level: number; type: 'unordered' | 'ordered'; index: number }> = [];
    let inList = false;
    let codeBlockLines: string[] = [];
    let inCodeBlock = false;
    let codeBlockLanguage = '';

    const flushList = () => {
      if (listData.length > 0) {
        const nestedList = buildNestedList(listData);
        if (nestedList) {
          elements.push(
            <div key={`list-container-${elements.length}`}>
              {nestedList}
            </div>
          );
        }
        listData = [];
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
          <pre key={`code-${elements.length}`} className="bg-muted p-4 rounded-lg mb-4 overflow-x-auto">
            <code className={`language-${codeBlockLanguage} text-sm`}>
              {codeBlockLines.join('\n')}
            </code>
          </pre>
        );
        codeBlockLines = [];
        codeBlockLanguage = '';
      }
    };
    
    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      
      // 处理代码块
      if (trimmedLine.startsWith('```')) {
        if (inCodeBlock) {
          // 结束代码块
          flushCodeBlock();
          inCodeBlock = false;
        } else {
          // 开始代码块
          flushList();
          flushTable();
          inList = false;
          inTable = false;
          inCodeBlock = true;
          codeBlockLanguage = trimmedLine.substring(3).trim();
        }
        return;
      }
      
      if (inCodeBlock) {
        codeBlockLines.push(line);
        return;
      }
      
      // 处理表格
      if (isTableRow(line)) {
        if (!inTable) {
          flushList();
          inList = false;
          inTable = true;
        }
        
        const cells = parseTableRow(line);
        if (cells.length > 0 && !cells.every(cell => /^[-\s]*$/.test(cell))) {
          tableRows.push(cells);
        }
        return;
      } else if (inTable) {
        flushTable();
        inTable = false;
      }
      
      // 处理列表项
      const listItem = parseListItem(line);
      if (listItem) {
        if (!inList) {
          flushTable();
          inTable = false;
          inList = true;
        }
        
        listData.push({
          ...listItem,
          index
        });
        return;
      } else if (inList && trimmedLine === '') {
        // 空行不结束列表
        return;
      } else if (inList) {
        flushList();
        inList = false;
      }
      
      // 处理分隔符
      if (isSeparatorLine(line)) {
        elements.push(
          <hr key={`separator-${index}`} className="my-6 border-border" />
        );
        return;
      }
      
      // 处理标题
      if (trimmedLine.startsWith('#')) {
        const level = trimmedLine.match(/^#+/)?.[0].length || 1;
        const title = trimmedLine.replace(/^#+\s*/, '');
        
        const HeadingTag = `h${Math.min(level, 6)}` as keyof JSX.IntrinsicElements;
        const headingClasses = {
          1: 'text-2xl font-bold mb-4 mt-6',
          2: 'text-xl font-semibold mb-3 mt-5',
          3: 'text-lg font-semibold mb-2 mt-4',
          4: 'text-base font-semibold mb-2 mt-3',
          5: 'text-sm font-semibold mb-1 mt-2',
          6: 'text-sm font-semibold mb-1 mt-2'
        };
        
        elements.push(
          <HeadingTag key={`heading-${index}`} className={headingClasses[level as keyof typeof headingClasses]}>
            {processInlineMarkdown(title)}
          </HeadingTag>
        );
        return;
      }
      
      // 处理普通段落
      if (trimmedLine) {
        elements.push(
          <p key={`paragraph-${index}`} className="mb-3 text-sm leading-relaxed text-muted-foreground">
            {processInlineMarkdown(line)}
          </p>
        );
      }
      // 空行不再单独渲染，段落间距由CSS类处理
    });
    
    // 清理剩余内容
    flushList();
    flushTable();
    flushCodeBlock();
    
    return elements;
  };

  return (
    <div className={`markdown-content ${className}`}>
      {renderMarkdownContent(content)}
    </div>
  );
};

export default MarkdownRenderer;