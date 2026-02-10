# 数字关爱平台 - 乡村村委报名板块

这是一个基于React和Tailwind CSS构建的乡村村委报名管理系统。

## 功能特性

- **配置中心**: 配置活动地理范围、预算、字段等
- **审批管理台**: 管理村委报名申请的审核流程
- **响应式设计**: 适配PC端界面
- **现代化UI**: 使用Tailwind CSS构建美观的用户界面

## 技术栈

- React 18
- Tailwind CSS
- Lucide React (图标库)

## 安装和运行

1. 安装依赖：
```bash
npm install
```

2. 启动开发服务器：
```bash
npm start
```

3. 在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看应用

## 项目结构

```
src/
├── App.js          # 主应用组件
├── index.js        # 应用入口
└── index.css       # 全局样式和Tailwind配置
```

## 主要组件

- `App`: 主应用组件，包含导航和标签页切换
- `ConfigPanelPC`: 配置面板组件
- `DataManagementPanelPC`: 数据管理面板组件
- `StatusBadge`: 状态标签组件
- `SectionHeader`: 区块标题组件
- `DetailSection`: 详情区块组件

## 构建生产版本

```bash
npm run build
```

构建后的文件将在 `build` 目录中。