/**
 * 笔记编辑器模态窗口组件
 * 
 * 提供完整的笔记编辑界面，包括：
 * - 标题栏：显示"我的笔记"标题和操作按钮
 * - 编辑区：多行文本输入区域，支持自动调整高度
 * - 状态栏：显示保存状态、时间和错误信息
 * - 响应式设计：适配桌面端和移动端
 */

import React, { useEffect, useRef } from 'react';
import { X, Save, FolderOpen, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { SaveStatus } from '../../types/notebook';
import { formatTime } from '../../utils/notebookUtils';

/**
 * 笔记编辑器组件的属性接口
 */
interface NotebookEditorProps {
  /** 是否显示编辑器 */
  isVisible: boolean;
  /** 笔记内容 */
  content: string;
  /** 保存状态 */
  saveStatus: SaveStatus;
  /** 最后修改时间 */
  lastModified: Date;
  /** 错误信息 */
  errorMessage?: string;
  /** 是否支持文件系统API */
  isFileSystemSupported: boolean;
  /** 内容变化回调 */
  onContentChange: (content: string) => void;
  /** 保存笔记回调 */
  onSave: () => void;
  /** 加载笔记回调 */
  onLoad: () => void;
  /** 关闭编辑器回调 */
  onClose: () => void;
  /** 清除错误回调 */
  onClearError: () => void;
}

/**
 * 笔记编辑器模态窗口组件
 * 
 * @param props - 组件属性
 * @returns React组件
 */
export const NotebookEditor: React.FC<NotebookEditorProps> = ({
  isVisible,
  content,
  saveStatus,
  lastModified,
  errorMessage,
  isFileSystemSupported,
  onContentChange,
  onSave,
  onLoad,
  onClose,
  onClearError
}) => {
  // 文本区域引用，用于自动获取焦点
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /**
   * 处理文本区域内容变化
   */
  const handleContentChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    onContentChange(event.target.value);
  };

  /**
   * 处理模态窗口背景点击（点击外部关闭）
   */
  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  /**
   * 处理保存按钮点击
   */
  const handleSave = () => {
    if (saveStatus !== SaveStatus.SAVING) {
      onSave();
    }
  };

  /**
   * 处理加载按钮点击
   */
  const handleLoad = () => {
    if (saveStatus !== SaveStatus.SAVING) {
      onLoad();
    }
  };

  /**
   * 获取保存状态的显示信息
   */
  const getSaveStatusInfo = () => {
    switch (saveStatus) {
      case SaveStatus.SAVING:
        return {
          icon: <Loader2 className="h-4 w-4 animate-spin" />,
          text: '保存中...',
          className: 'text-blue-600'
        };
      case SaveStatus.SAVED:
        return {
          icon: <CheckCircle className="h-4 w-4" />,
          text: '已保存',
          className: 'text-green-600'
        };
      case SaveStatus.ERROR:
        return {
          icon: <AlertCircle className="h-4 w-4" />,
          text: '保存失败',
          className: 'text-red-600'
        };
      default:
        return {
          icon: null,
          text: '未保存',
          className: 'text-gray-500'
        };
    }
  };

  /**
   * 编辑器显示时自动获取焦点
   */
  useEffect(() => {
    if (isVisible && textareaRef.current) {
      // 延迟获取焦点，确保模态窗口完全显示
      setTimeout(() => {
        textareaRef.current?.focus();
        // 将光标移到内容末尾
        const length = textareaRef.current?.value.length || 0;
        textareaRef.current?.setSelectionRange(length, length);
      }, 100);
    }
  }, [isVisible]);

  /**
   * 错误信息自动清除
   */
  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => {
        onClearError();
      }, 5000); // 5秒后自动清除错误信息

      return () => clearTimeout(timer);
    }
  }, [errorMessage, onClearError]);

  // 如果不可见，不渲染组件
  if (!isVisible) {
    return null;
  }

  const statusInfo = getSaveStatusInfo();

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notebook-title"
    >
      <div
        className={cn(
          'relative flex flex-col bg-white rounded-lg shadow-2xl',
          'w-full max-w-2xl mx-4 max-h-[90vh]',
          'md:w-[600px] md:mx-0',
          'transform transition-all duration-300 ease-out',
          'animate-in fade-in-0 zoom-in-95'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 
            id="notebook-title"
            className="text-lg font-semibold text-gray-900"
          >
            我的笔记
          </h2>
          
          <div className="flex items-center gap-2">
            {/* 加载文件按钮 */}
            {isFileSystemSupported && (
              <button
                type="button"
                onClick={handleLoad}
                disabled={saveStatus === SaveStatus.SAVING}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 text-sm',
                  'bg-gray-100 hover:bg-gray-200 rounded-md',
                  'transition-colors duration-200',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
                title="加载笔记文件"
              >
                <FolderOpen className="h-4 w-4" />
                <span className="hidden sm:inline">加载</span>
              </button>
            )}
            
            {/* 保存按钮 */}
            <button
              type="button"
              onClick={handleSave}
              disabled={saveStatus === SaveStatus.SAVING || !isFileSystemSupported}
              className={cn(
                'flex items-center gap-2 px-3 py-1.5 text-sm',
                'bg-primary text-primary-foreground rounded-md',
                'hover:bg-primary/90 transition-colors duration-200',
                'disabled:opacity-50 disabled:cursor-not-allowed'
              )}
              title={isFileSystemSupported ? '保存笔记' : '您的浏览器不支持文件保存功能'}
            >
              {saveStatus === SaveStatus.SAVING ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">保存</span>
            </button>
            
            {/* 关闭按钮 */}
            <button
              type="button"
              onClick={onClose}
              className={cn(
                'p-1.5 text-gray-500 hover:text-gray-700',
                'hover:bg-gray-100 rounded-md transition-colors duration-200'
              )}
              title="关闭编辑器"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* 编辑区域 */}
        <div className="flex-1 p-4">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleContentChange}
            placeholder="在这里记录您的想法和笔记..."
            className={cn(
              'w-full h-64 md:h-80 p-3 text-sm',
              'border border-gray-300 rounded-md',
              'focus:border-primary focus:ring-1 focus:ring-primary',
              'resize-none outline-none transition-colors duration-200',
              'placeholder:text-gray-400'
            )}
            spellCheck={false}
            autoComplete="off"
          />
        </div>

        {/* 状态栏 */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-gray-50">
          {/* 保存状态 */}
          <div className={cn('flex items-center gap-2 text-sm', statusInfo.className)}>
            {statusInfo.icon}
            <span>{statusInfo.text}</span>
            {saveStatus === SaveStatus.SAVED && (
              <span className="text-gray-500">
                · {formatTime(lastModified)}
              </span>
            )}
          </div>

          {/* 字符计数 */}
          <div className="text-sm text-gray-500">
            {content.length.toLocaleString()} 字符
          </div>
        </div>

        {/* 错误信息提示 */}
        {errorMessage && (
          <div className="absolute bottom-full left-4 right-4 mb-2">
            <div className={cn(
              'flex items-center gap-2 p-3 text-sm',
              'bg-red-50 border border-red-200 text-red-700 rounded-md',
              'animate-in slide-in-from-bottom-2'
            )}>
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span className="flex-1">{errorMessage}</span>
              <button
                type="button"
                onClick={onClearError}
                className="text-red-500 hover:text-red-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* 浏览器不支持提示 */}
        {!isFileSystemSupported && (
          <div className="p-4 bg-yellow-50 border-t border-yellow-200">
            <div className="flex items-center gap-2 text-sm text-yellow-700">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>
                您的浏览器不支持文件保存功能，建议使用 Chrome、Edge 等现代浏览器。
                内容将自动保存到本地存储。
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 默认导出
 */
export default NotebookEditor;