# RAG 智能博客平台 - 前端

基于 Vue 3 + TypeScript + Vite 构建的现代化博客系统前端，配合 Spring AI 后端实现检索增强生成（RAG）功能。

## 功能特性

- 🚀 **RAG 检索**：基于向量数据库的智能检索，精准定位相关内容
- ✨ **AI 对话**：支持多轮对话， `Cmd/Ctrl + K` 唤起智能助手
- 📝 **Markdown 编辑**：流畅的 Markdown 编辑体验，实时预览
- 📄 **文档管理**：创建、编辑、查看博客文档
- 👥 **用户管理**：用户注册与登录，权限控制
- 🔢 **向量管理**：查看与管理向量数据库中的文档片段
- 💬 **对话历史**：查看历史 AI 对话记录

## 技术栈

| 分类 | 技术 |
|------|------|
| 框架 | [Vue 3](https://vuejs.org/) + [TypeScript](https://www.typescriptlang.org/) |
| 构建工具 | [Vite](https://vitejs.dev/) |
| 样式 | [Tailwind CSS](https://tailwindcss.com/) |
| 状态管理 | [Pinia](https://pinia.vuejs.org/) |
| 路由 | [Vue Router](https://router.vuejs.org/) |
| HTTP 请求 | [Axios](https://axios-http.com/) |
| SSE 流式请求 | [@microsoft/fetch-event-source](https://github.com/Azure/fetch-event-source) |
| Markdown 渲染 | [marked](https://marked.js.org/) |
| 图表渲染 | [Mermaid](https://mermaid.js.org/) |

## 快速开始

### 前置条件

- [Node.js](https://nodejs.org/) >= 18
- 运行中的 [Spring AI 后端](https://github.com/loadingfd/spring-ai-blog) 服务（默认地址：`http://localhost:8080`）

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

启动后访问 [http://localhost:5173](http://localhost:5173)。

开发服务器已配置代理，所有 `/api` 请求将被转发至 `http://localhost:8080`。

### 构建生产版本

```bash
npm run build
```

构建产物输出至 `dist/` 目录。

### 预览生产构建

```bash
npm run preview
```

## 项目结构

```
src/
├── api/            # Axios 请求封装
├── components/     # 可复用组件
│   ├── ai/         # AI 对话相关组件（CommandPalette 等）
│   ├── common/     # 通用组件（GlobalModal 等）
│   └── layout/     # 布局组件
├── composables/    # Vue 组合式函数
├── router/         # 路由配置
├── stores/         # Pinia 状态管理
├── styles/         # 全局样式
├── utils/          # 工具函数
├── views/          # 页面视图
│   ├── Home.vue
│   ├── Login.vue
│   ├── Register.vue
│   ├── DocList.vue
│   ├── DocDetail.vue
│   ├── DocEditor.vue
│   ├── UserList.vue
│   ├── VectorList.vue
│   └── ChatHistory.vue
├── App.vue
└── main.ts
```

## 相关项目

- [spring-ai-blog](https://github.com/loadingfd/spring-ai-blog)：配套的 Spring AI 后端服务
