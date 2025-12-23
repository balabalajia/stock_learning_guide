/**
 * 本地笔记本工具函数
 * 
 * 提供笔记本功能所需的核心工具函数，包括：
 * - 文件系统API操作
 * - 本地存储管理
 * - 浏览器兼容性检测
 * - 错误处理等功能
 */

import { FileOperationResult, NoteContent, STORAGE_KEYS } from '../types/notebook';

/**
 * 检测浏览器是否支持文件系统API
 * 
 * @returns {boolean} 是否支持文件系统API
 */
export const isFileSystemSupported = (): boolean => {
  return 'showSaveFilePicker' in window && 'showOpenFilePicker' in window;
};

/**
 * 检测是否为Mac系统
 * 用于快捷键判断
 * 
 * @returns {boolean} 是否为Mac系统
 */
export const isMacOS = (): boolean => {
  return navigator.platform.toUpperCase().indexOf('MAC') >= 0;
};

/**
 * 保存笔记到本地文件
 * 使用文件系统API进行保存操作
 * 
 * @param content - 要保存的笔记内容
 * @param fileHandle - 可选的文件句柄，用于覆盖保存
 * @returns Promise<FileOperationResult> 保存操作结果
 */
export const saveNoteToFile = async (
  content: string,
  fileHandle?: FileSystemFileHandle
): Promise<FileOperationResult> => {
  try {
    // 检查浏览器支持
    if (!isFileSystemSupported()) {
      return {
        success: false,
        error: '您的浏览器不支持文件保存功能，请使用Chrome、Edge等现代浏览器'
      };
    }

    let handle = fileHandle;

    // 如果没有文件句柄，显示保存对话框
    if (!handle) {
      try {
        handle = await window.showSaveFilePicker({
          suggestedName: '网页笔记.txt',
          types: [
            {
              description: '文本文件',
              accept: {
                'text/plain': ['.txt']
              }
            }
          ]
        });
      } catch (error) {
        // 用户取消保存
        if ((error as Error).name === 'AbortError') {
          return {
            success: false,
            error: '保存已取消'
          };
        }
        throw error;
      }
    }

    // 创建可写流并写入内容
    const writable = await handle.createWritable();
    await writable.write(content);
    await writable.close();

    // 保存文件信息到本地存储
    saveToLocalStorage(content, handle.name);

    return {
      success: true,
      fileHandle: handle
    };
  } catch (error) {
    console.error('保存文件失败:', error);
    return {
      success: false,
      error: `保存失败: ${(error as Error).message}`
    };
  }
};

/**
 * 从本地文件加载笔记
 * 使用文件系统API读取文件内容
 * 
 * @returns Promise<FileOperationResult> 加载操作结果
 */
export const loadNoteFromFile = async (): Promise<FileOperationResult> => {
  try {
    // 检查浏览器支持
    if (!isFileSystemSupported()) {
      return {
        success: false,
        error: '您的浏览器不支持文件读取功能'
      };
    }

    // 显示文件选择对话框
    const [fileHandle] = await window.showOpenFilePicker({
      types: [
        {
          description: '文本文件',
          accept: {
            'text/plain': ['.txt']
          }
        }
      ]
    });

    // 读取文件内容
    const file = await fileHandle.getFile();
    const content = await file.text();

    // 保存到本地存储
    saveToLocalStorage(content, fileHandle.name);

    return {
      success: true,
      content,
      fileHandle
    };
  } catch (error) {
    // 用户取消选择
    if ((error as Error).name === 'AbortError') {
      return {
        success: false,
        error: '文件选择已取消'
      };
    }

    console.error('加载文件失败:', error);
    return {
      success: false,
      error: `加载失败: ${(error as Error).message}`
    };
  }
};

/**
 * 保存笔记内容到本地存储
 * 用于在浏览器会话间保持数据
 * 
 * @param content - 笔记内容
 * @param fileName - 文件名（可选）
 */
export const saveToLocalStorage = (content: string, fileName?: string): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.NOTE_CONTENT, content);
    localStorage.setItem(STORAGE_KEYS.LAST_SAVED, new Date().toISOString());
    
    if (fileName) {
      localStorage.setItem(STORAGE_KEYS.FILE_PATH, fileName);
    }
  } catch (error) {
    console.error('保存到本地存储失败:', error);
  }
};

/**
 * 从本地存储加载笔记内容
 * 
 * @returns {NoteContent | null} 笔记内容或null
 */
export const loadFromLocalStorage = (): NoteContent | null => {
  try {
    const content = localStorage.getItem(STORAGE_KEYS.NOTE_CONTENT);
    const lastSavedStr = localStorage.getItem(STORAGE_KEYS.LAST_SAVED);
    const filePath = localStorage.getItem(STORAGE_KEYS.FILE_PATH);

    if (!content) {
      return null;
    }

    return {
      content,
      lastModified: lastSavedStr ? new Date(lastSavedStr) : new Date(),
      filePath: filePath || undefined
    };
  } catch (error) {
    console.error('从本地存储加载失败:', error);
    return null;
  }
};

/**
 * 清除本地存储的笔记数据
 */
export const clearLocalStorage = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEYS.NOTE_CONTENT);
    localStorage.removeItem(STORAGE_KEYS.LAST_SAVED);
    localStorage.removeItem(STORAGE_KEYS.FILE_PATH);
  } catch (error) {
    console.error('清除本地存储失败:', error);
  }
};

/**
 * 格式化时间显示
 * 将日期对象格式化为用户友好的时间字符串
 * 
 * @param date - 要格式化的日期
 * @returns {string} 格式化后的时间字符串
 */
export const formatTime = (date: Date): string => {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) {
    return '刚刚';
  } else if (minutes < 60) {
    return `${minutes}分钟前`;
  } else if (hours < 24) {
    return `${hours}小时前`;
  } else if (days < 7) {
    return `${days}天前`;
  } else {
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
};

/**
 * 防抖函数
 * 用于自动保存功能，避免频繁保存
 * 
 * @param func - 要防抖的函数
 * @param delay - 延迟时间（毫秒）
 * @returns 防抖后的函数
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};