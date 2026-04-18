# Note AI Tool - 智能笔记工具

一个功能丰富的智能笔记应用，集成了AI对话、多级笔记管理、格式刷、导出等功能。

## 🌟 功能特性

### 📝 笔记管理
- **多级结构**：笔记本 → 章节 → 页面 三级管理
- **实时编辑**：基于 Monaco Editor 的代码编辑器
- **格式刷**：一键复制文本格式（字体、颜色、大小、粗细等）
- **右键菜单**：快速重命名、删除、新建

### 🤖 AI 智能助手
- **多模型支持**：OpenAI GPT 和本地 Ollama 模型
- **上下文感知**：可选择特定笔记作为对话上下文
- **智能对话**：支持代码生成、内容优化、问题解答
- **节流保护**：自动处理 API 频率限制

### 🔐 用户系统
- **多用户支持**：注册登录功能
- **数据隔离**：每个用户独立的数据存储
- **本地存储**：数据持久化到浏览器本地存储

### 📊 导出功能
- **Word 导出**：支持 .docx 格式
- **PDF 导出**：支持 .pdf 格式
- **批量导出**：可选择导出特定笔记本/章节/页面

## 🚀 快速开始

### GitHub 仓库
🔗 **项目地址**：https://github.com/JassicaLee666/note-ai-tool

### 环境要求
- Node.js 16+ 
- npm 或 yarn

### 安装步骤

1. **克隆项目**
```bash
git clone <项目地址>
cd note-ai-tool
```

2. **安装依赖**
```bash
npm install
# 或使用 yarn
yarn install
```

3. **启动开发服务器**
```bash
npm run dev
# 或使用 yarn
yarn dev
```

4. **访问应用**
打开浏览器访问 `http://localhost:5173`

### 生产构建
```bash
# 构建项目
npm run build

# 预览构建结果
npm run preview
```

## ⚙️ 配置说明

### AI 模型配置

#### 使用 OpenAI GPT
1. 点击 AI 对话面板的设置按钮
2. 选择 "OpenAI" 模型类型
3. 输入你的 OpenAI API Key
4. 保存设置即可使用

#### 使用本地 Ollama
1. 确保已安装并运行 Ollama
2. 在设置中选择 "Ollama" 模型类型
3. 配置 Ollama 服务器地址（默认：http://localhost:11434）
4. 选择模型名称（如：deepseek-r1:8b）
5. 保存设置即可使用

### 数据源选择
在 AI 对话面板中，可以选择特定的笔记作为对话上下文：
- 勾选笔记本：包含该笔记本下所有内容
- 勾选章节：包含该章节下所有页面
- 勾选页面：仅包含该页面内容

## 📁 项目结构

```
src/
├── components/          # React 组件
│   ├── NotebookList.tsx # 笔记本列表
│   ├── ChapterList.tsx  # 章节列表
│   ├── PageList.tsx     # 页面列表
│   ├── PageEditor.tsx   # 页面编辑器
│   ├── ChatPanel.tsx    # AI 对话面板
│   ├── Login.tsx         # 登录组件
│   └── Register.tsx     # 注册组件
├── types/               # TypeScript 类型定义
│   ├── index.ts         # 主要类型
│   └── user.ts          # 用户相关类型
├── utils/               # 工具函数
│   ├── storage.ts       # 本地存储服务
│   ├── auth.ts          # 认证服务
│   ├── export.ts        # 导出功能
│   └── id.ts            # ID 生成器
├── App.tsx              # 主应用组件
├── App.css              # 主样式文件
└── main.tsx             # 应用入口
```

## 🛠️ 技术栈

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite
- **代码编辑器**：Monaco Editor
- **样式**：CSS3 + Flexbox
- **导出库**：html-docx-js-typescript + jspdf
- **HTTP 客户端**：axios

## 🔧 开发指南

### 添加新功能
1. 在 `src/types/` 中添加相关类型定义
2. 在 `src/components/` 中创建新组件
3. 在 `src/utils/` 中添加相关工具函数
4. 在主应用 `App.tsx` 中集成新功能

### 样式规范
- 使用 CSS 模块化思想
- 遵循 BEM 命名规范
- 响应式设计优先

### 代码质量
- 使用 TypeScript 严格模式
- 遵循 ESLint 规范
- 组件函数化，逻辑清晰分离

## 🐛 常见问题

### Q: AI 对话无法使用
A: 请检查：
1. API Key 是否正确配置
2. 网络连接是否正常
3. 模型服务是否正常运行

### Q: 导出功能报错
A: 请检查：
1. 浏览器是否支持相关 API
2. 导出内容是否过大

### Q: 数据丢失
A: 数据存储在浏览器本地存储中，清除浏览器数据会导致数据丢失。

## 📄 许可证

本项目仅供学习和演示使用。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进项目！

---