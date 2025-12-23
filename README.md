# 个性化股市学习大纲网站

最后更新：2025-12-22

## 项目概述
- 本项目是一个基于 React + Vite 的前端网站，用于系统化呈现股票投资的学习路径与互动练习工具。
- 内容按“天”组织，涵盖从开户到技术指标、风险控制、实盘准备等主题，并配套交互式组件与测验。
- 站点以静态资源为主，不依赖后端服务；学习内容通过 `public/learning-outline.md` 与 `public/markdown_details/*.md` 加载并解析。

## 主要功能特色
- 学习大纲与阶段进度展示：主页读取大纲并以周为单位展示阶段与目标（`src/pages/Index.tsx:16-93`）。
- 每日详情页：按天加载对应 Markdown 与特殊组件，支持 Tab 切换（`src/pages/details/DayDetail.tsx:68-366`）。
- 交互式工具：如密码强度检测、费用计算、技术指标练习等，提升学习体验（示例：`src/components/daily/day2/security/AccountSecurity.tsx:1-789`）。
- 全局笔记本：提供本地笔记记录与存取（`src/utils/notebookUtils.ts:1-269`，`src/components/common/Notebook.tsx`）。
- 统一路由与页面框架：`React Router` 管理路由，`DetailPageLayout` 统一详细页布局（`src/App.tsx:13-33`，`src/components/common/layouts/DetailPageLayout.tsx:11-27`）。

## 技术栈
- 前端框架：`React 18`
- 构建工具：`Vite 5`
- 语言：`TypeScript 5`
- UI 与样式：`Tailwind CSS 3`、`shadcn/ui`、`Radix UI`、`Lucide React`
- 状态与数据：`@tanstack/react-query`
- 路由：`react-router-dom`
- 可视化：`recharts`
- 代码质量：`eslint`（见 `eslint.config.js`）

## 目录结构
```
src/
  components/          # 业务与UI组件（含 daily/dayX 特殊组件）
  pages/               # 页面组件（首页、详情页、404）
  routes/              # 路由与路由配置
  utils/               # 工具方法（Markdown/Notebook 等）
  types/               # TypeScript 类型定义
public/
  learning-outline.md  # 学习大纲
  markdown_details/    # 每日学习 Markdown 内容
docs/                  # 设计与开发规范文档
```

更完整的结构说明参见 `docs/development-standards.md` 与 `docs/design-standards.md`。

## 快速开始
1. 环境准备：建议使用 `Node.js >= 18` 与 `npm`。
2. 安装依赖：
   - `npm install`
3. 本地开发：
   - `npm run dev` 访问本地开发服务
4. 构建生产包：
   - `npm run build`
5. 预览构建结果：
   - `npm run preview`
6. 代码检查：
   - `npm run lint`

## 路由与页面架构
- 应用入口与路由：`src/App.tsx:13-33` 使用 `BrowserRouter` 注册首页、详情页与全局 Notebook。
- 主页加载学习大纲：`src/pages/Index.tsx:20-36` 通过 `fetch('/learning-outline.md')` 拉取并解析大纲。
- 详情页加载每日内容：`src/pages/details/DayDetail.tsx:104-132` 计算 Markdown 路径并加载解析，结合每日 Handler 渲染特殊组件。

## 设计与代码规范
- 设计规范参见：`docs/design-standards.md`
- 开发规范与项目结构参见：`docs/development-standards.md`
- TypeScript 类型与组件约定在代码中广泛使用，示例见 `src/components/common/layouts/DetailPageLayout.tsx:11-27`。

## 数据来源与隐私
- 站点不调用外部接口，不存储或上传个人敏感信息。
- 学习内容来源于本地 Markdown 文件，浏览器端通过 `fetch` 加载并解析。
- 笔记功能基于浏览器本地存储与文件系统 API（`src/utils/notebookUtils.ts:1-269`）。