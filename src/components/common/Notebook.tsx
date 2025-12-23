/**
 * 笔记本主组件
 * 
 * 整合悬浮按钮和编辑器组件，提供完整的本地笔记本功能。
 * 这是笔记本功能的入口组件，负责：
 * - 管理整体状态
 * - 协调子组件交互
 * - 处理快捷键和文件操作
 * - 提供统一的API接口
 */

import React from 'react';
import { useNotebook } from '../../hooks/useNotebook';
import NotebookFloatingButton from './NotebookFloatingButton';
import NotebookEditor from './NotebookEditor';

/**
 * 笔记本组件的属性接口
 */
interface NotebookProps {
  /** 是否显示悬浮按钮 */
  showFloatingButton?: boolean;
  /** 自定义样式类名 */
  className?: string;
}

/**
 * 笔记本主组件
 * 
 * @param props - 组件属性
 * @returns React组件
 */
export const Notebook: React.FC<NotebookProps> = ({
  showFloatingButton = true,
  className
}) => {
  // 使用自定义Hook管理笔记本状态和操作
  const {
    state,
    toggleEditor,
    updateContent,
    saveNote,
    loadNote,
    closeEditor,
    clearError
  } = useNotebook();

  return (
    <div className={className}>
      {/* 悬浮入口按钮 */}
      {showFloatingButton && (
        <NotebookFloatingButton
          onClick={toggleEditor}
          visible={!state.isVisible} // 编辑器打开时隐藏按钮
        />
      )}

      {/* 笔记编辑器模态窗口 */}
      <NotebookEditor
        isVisible={state.isVisible}
        content={state.note.content}
        saveStatus={state.saveStatus}
        lastModified={state.note.lastModified}
        errorMessage={state.errorMessage}
        isFileSystemSupported={state.isFileSystemSupported}
        onContentChange={updateContent}
        onSave={saveNote}
        onLoad={loadNote}
        onClose={closeEditor}
        onClearError={clearError}
      />
    </div>
  );
};

/**
 * 默认导出
 */
export default Notebook;