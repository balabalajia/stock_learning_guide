/**
 * 笔记本功能自定义Hook
 * 
 * 管理笔记本的所有状态和操作，包括：
 * - 笔记内容管理
 * - 文件保存和加载
 * - 自动保存功能
 * - 快捷键处理
 * - 状态提示管理
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  NotebookState,
  NoteContent,
  SaveStatus,
  DEFAULT_CONFIG,
  FileOperationResult
} from '../types/notebook';
import {
  saveNoteToFile,
  loadNoteFromFile,
  saveToLocalStorage,
  loadFromLocalStorage,
  isFileSystemSupported,
  isMacOS,
  debounce
} from '../utils/notebookUtils';

/**
 * 笔记本Hook的返回类型
 */
interface UseNotebookReturn {
  /** 笔记本状态 */
  state: NotebookState;
  /** 显示/隐藏编辑器 */
  toggleEditor: () => void;
  /** 更新笔记内容 */
  updateContent: (content: string) => void;
  /** 手动保存笔记 */
  saveNote: () => Promise<void>;
  /** 加载笔记文件 */
  loadNote: () => Promise<void>;
  /** 关闭编辑器 */
  closeEditor: () => void;
  /** 清除错误信息 */
  clearError: () => void;
}

/**
 * 笔记本功能Hook
 * 
 * @returns {UseNotebookReturn} Hook返回的状态和方法
 */
export const useNotebook = (): UseNotebookReturn => {
  // 笔记本状态
  const [state, setState] = useState<NotebookState>({
    isVisible: false,
    note: {
      content: '',
      lastModified: new Date()
    },
    saveStatus: SaveStatus.UNSAVED,
    isFileSystemSupported: isFileSystemSupported()
  });

  // 文件句柄引用，用于后续保存
  const fileHandleRef = useRef<FileSystemFileHandle | null>(null);
  
  // 自动保存定时器引用
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * 更新状态的辅助函数
   */
  const updateState = useCallback((updates: Partial<NotebookState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  /**
   * 设置错误信息
   */
  const setError = useCallback((error: string) => {
    updateState({
      saveStatus: SaveStatus.ERROR,
      errorMessage: error
    });
  }, [updateState]);

  /**
   * 清除错误信息
   */
  const clearError = useCallback(() => {
    updateState({
      saveStatus: SaveStatus.UNSAVED,
      errorMessage: undefined
    });
  }, [updateState]);

  /**
   * 显示/隐藏编辑器
   */
  const toggleEditor = useCallback(() => {
    setState(prev => ({
      ...prev,
      isVisible: !prev.isVisible
    }));
  }, []);

  /**
   * 关闭编辑器
   */
  const closeEditor = useCallback(() => {
    updateState({ isVisible: false });
  }, [updateState]);

  /**
   * 手动保存笔记
   */
  const saveNote = useCallback(async () => {
    if (state.saveStatus === SaveStatus.SAVING) {
      return; // 防止重复保存
    }

    updateState({ saveStatus: SaveStatus.SAVING });

    try {
      const result: FileOperationResult = await saveNoteToFile(
        state.note.content,
        fileHandleRef.current || undefined
      );

      if (result.success) {
        // 保存成功
        if (result.fileHandle) {
          fileHandleRef.current = result.fileHandle;
        }

        updateState({
          saveStatus: SaveStatus.SAVED,
          note: {
            ...state.note,
            lastModified: new Date()
          }
        });

        // 2秒后清除保存状态提示
        setTimeout(() => {
          setState(prev => ({
            ...prev,
            saveStatus: prev.saveStatus === SaveStatus.SAVED ? SaveStatus.UNSAVED : prev.saveStatus
          }));
        }, 2000);
      } else {
        // 保存失败
        setError(result.error || '保存失败');
      }
    } catch (error) {
      setError(`保存失败: ${(error as Error).message}`);
    }
  }, [state.note.content, state.saveStatus, updateState, setError]);

  /**
   * 加载笔记文件
   */
  const loadNote = useCallback(async () => {
    try {
      const result: FileOperationResult = await loadNoteFromFile();

      if (result.success && result.content !== undefined) {
        // 加载成功
        if (result.fileHandle) {
          fileHandleRef.current = result.fileHandle;
        }

        updateState({
          note: {
            content: result.content,
            lastModified: new Date()
          },
          saveStatus: SaveStatus.SAVED
        });
      } else if (result.error && !result.error.includes('取消')) {
        // 加载失败（排除用户取消的情况）
        setError(result.error);
      }
    } catch (error) {
      setError(`加载失败: ${(error as Error).message}`);
    }
  }, [updateState, setError]);

  /**
   * 自动保存功能
   */
  const autoSave = useCallback(
    debounce(async () => {
      // 只有在有文件句柄的情况下才自动保存
      if (fileHandleRef.current && state.note.content.trim()) {
        try {
          const result = await saveNoteToFile(state.note.content, fileHandleRef.current);
          if (result.success) {
            // 静默保存，不显示状态提示
            saveToLocalStorage(state.note.content);
          }
        } catch (error) {
          console.error('自动保存失败:', error);
        }
      } else {
        // 没有文件句柄时，只保存到本地存储
        saveToLocalStorage(state.note.content);
      }
    }, DEFAULT_CONFIG.autoSaveDelay),
    [state.note.content]
  );

  /**
   * 更新笔记内容
   */
  const updateContent = useCallback((content: string) => {
    // 检查内容长度限制
    if (content.length > DEFAULT_CONFIG.maxContentLength) {
      setError(`内容长度不能超过 ${DEFAULT_CONFIG.maxContentLength} 个字符`);
      return;
    }

    updateState({
      note: {
        content,
        lastModified: new Date()
      },
      saveStatus: SaveStatus.UNSAVED
    });

    // 清除之前的自动保存定时器
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    // 设置新的自动保存定时器
    autoSaveTimeoutRef.current = setTimeout(() => {
      autoSave();
    }, DEFAULT_CONFIG.autoSaveDelay);
  }, [updateState, setError, autoSave]);

  /**
   * 快捷键处理
   */
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (!state.isVisible) return;

    const isCtrlOrCmd = isMacOS() ? event.metaKey : event.ctrlKey;

    // Ctrl+S / Cmd+S 保存
    if (isCtrlOrCmd && event.key === 's') {
      event.preventDefault();
      saveNote();
    }

    // Esc 关闭编辑器
    if (event.key === 'Escape') {
      event.preventDefault();
      closeEditor();
    }
  }, [state.isVisible, saveNote, closeEditor]);

  /**
   * 组件初始化时加载本地存储的内容
   */
  useEffect(() => {
    const savedNote = loadFromLocalStorage();
    if (savedNote) {
      updateState({
        note: savedNote,
        saveStatus: SaveStatus.SAVED
      });
    }
  }, [updateState]);

  /**
   * 注册快捷键事件监听
   */
  useEffect(() => {
    if (DEFAULT_CONFIG.enableShortcuts) {
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [handleKeyDown]);

  /**
   * 清理定时器
   */
  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, []);

  return {
    state,
    toggleEditor,
    updateContent,
    saveNote,
    loadNote,
    closeEditor,
    clearError
  };
};