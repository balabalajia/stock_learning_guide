/**
 * 本地笔记本功能的类型定义
 * 
 * 定义了笔记本组件所需的所有接口和类型，
 * 包括笔记内容、保存状态、文件操作等相关类型
 */

/**
 * 笔记内容接口
 * 包含笔记的基本信息和内容
 */
export interface NoteContent {
  /** 笔记文本内容 */
  content: string;
  /** 最后修改时间 */
  lastModified: Date;
  /** 文件路径（如果已保存） */
  filePath?: string;
  /** 文件句柄（用于后续保存） */
  fileHandle?: FileSystemFileHandle;
}

/**
 * 保存状态枚举
 * 表示当前笔记的保存状态
 */
export enum SaveStatus {
  /** 未保存 */
  UNSAVED = 'unsaved',
  /** 保存中 */
  SAVING = 'saving',
  /** 已保存 */
  SAVED = 'saved',
  /** 保存失败 */
  ERROR = 'error'
}

/**
 * 笔记本状态接口
 * 管理笔记本的整体状态
 */
export interface NotebookState {
  /** 是否显示编辑器 */
  isVisible: boolean;
  /** 当前笔记内容 */
  note: NoteContent;
  /** 保存状态 */
  saveStatus: SaveStatus;
  /** 错误信息 */
  errorMessage?: string;
  /** 是否支持文件系统API */
  isFileSystemSupported: boolean;
}

/**
 * 文件操作结果接口
 * 表示文件操作的结果
 */
export interface FileOperationResult {
  /** 操作是否成功 */
  success: boolean;
  /** 错误信息（如果失败） */
  error?: string;
  /** 文件内容（如果是读取操作） */
  content?: string;
  /** 文件句柄（如果是保存操作） */
  fileHandle?: FileSystemFileHandle;
}

/**
 * 笔记本配置接口
 * 定义笔记本的配置选项
 */
export interface NotebookConfig {
  /** 自动保存延迟时间（毫秒） */
  autoSaveDelay: number;
  /** 默认文件名 */
  defaultFileName: string;
  /** 最大内容长度 */
  maxContentLength: number;
  /** 是否启用快捷键 */
  enableShortcuts: boolean;
}

/**
 * 本地存储键名常量
 * 用于localStorage的键名管理
 */
export const STORAGE_KEYS = {
  /** 笔记内容 */
  NOTE_CONTENT: 'notebook_content',
  /** 最后保存时间 */
  LAST_SAVED: 'notebook_last_saved',
  /** 文件路径 */
  FILE_PATH: 'notebook_file_path'
} as const;

/**
 * 默认配置常量
 * 笔记本功能的默认配置值
 */
export const DEFAULT_CONFIG: NotebookConfig = {
  autoSaveDelay: 1000, // 1秒
  defaultFileName: '网页笔记.txt',
  maxContentLength: 100000, // 10万字符
  enableShortcuts: true
} as const;